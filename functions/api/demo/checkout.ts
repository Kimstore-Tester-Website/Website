
import { readToken, sha256, issueToken } from "../../_lib/crypto"
import { deriveIdempotencyKey } from "../../_lib/idempotency"
import { error, json, readJson, validOrigin } from "../../_lib/http"
import { fintarRequest, isFintarCheckoutUrl } from "../../_lib/fintar"
import { requireSession } from "../../_lib/session"
import type { Handler } from "../../_lib/types"

type Snapshot = {
  iss: string
  aud: string
  attempt_id: string
  sid: string
  raw_body: string
  body_hash: string
  idempotency_key: string
  catalog_version: string
  iat: number
  exp: number
}

const handler: Handler = async (context) => {
  if (context.request.method !== "POST") {
    return error("Method not allowed", 405)
  }

  if (!validOrigin(context)) {
    return error("Invalid origin", 403)
  }

  const session = requireSession(context)
  if (!session) {
    return error("Checkout session missing. Start a new checkout.", 401)
  }

  if (!context.env.FINTAR_API_KEY?.startsWith("ft_test_")) {
    return error("Fintar Sandbox key is not configured.", 503)
  }

  const body = await readJson(context.request, 60_000) as { snapshot?: unknown } | null

  if (!body) {
    return error("Invalid or oversized request body", 413)
  }

  if (typeof body.snapshot !== "string") {
    return error("Missing checkout snapshot")
  }

  const snapshot = await readToken<Snapshot>(
    context.env.CHECKOUT_SNAPSHOT_SECRET,
    body.snapshot
  )

  const now = Math.floor(Date.now() / 1000)

  if (
    !snapshot ||
    snapshot.iss !== "kim-store-demo" ||
    snapshot.aud !== "demo-checkout-create" ||
    snapshot.exp < now ||
    snapshot.iat > now + 60 ||
    snapshot.exp <= snapshot.iat ||
    snapshot.exp - snapshot.iat > 30 * 60 ||
    !/^[0-9a-f-]{36}$/i.test(snapshot.attempt_id)
  ) {
    return error("Checkout snapshot is invalid or expired", 401)
  }

  if (snapshot.sid !== session.sid) {
    return error("Checkout session mismatch", 403)
  }

  if (
    typeof snapshot.raw_body !== "string" ||
    snapshot.raw_body.length > 20_000 ||
    await sha256(snapshot.raw_body) !== snapshot.body_hash
  ) {
    return error("Checkout snapshot integrity check failed", 400)
  }

  const expectedKey = await deriveIdempotencyKey(
    context.env.IDEMPOTENCY_SECRET,
    session.sid,
    snapshot.attempt_id
  )

  if (expectedKey !== snapshot.idempotency_key) {
    return error("Checkout idempotency check failed", 400)
  }

  let upstream: Response

  try {
    upstream = await fintarRequest(context.env, "/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": snapshot.idempotency_key,
      },
      body: snapshot.raw_body,
    })
  } catch {
    return error(
      "Fintar could not be reached. Retry with the same checkout snapshot.",
      502
    )
  }

  const upstreamText = await upstream.text()
  let data: Record<string, unknown>

  try {
    data = JSON.parse(upstreamText) as Record<string, unknown>
  } catch {
    return error("Fintar returned an unreadable response.", 502)
  }

  if (!upstream.ok) {
    const status = upstream.status >= 500 ? 502 : upstream.status

    return json({
      error: "Fintar rejected the checkout request.",
      provider_status: upstream.status,
      details: data,
    }, status)
  }

  if (
    typeof data.id !== "string" ||
    !isFintarCheckoutUrl(data.checkout_url) ||
    data.livemode !== false ||
    typeof data.amount !== "number" ||
    data.currency !== "IDR"
  ) {
    return error(
      "Fintar response did not match the expected Sandbox checkout contract.",
      502
    )
  }

  const nowSeconds = Math.floor(Date.now() / 1000)

  const statusToken = await issueToken(
    context.env.STATUS_TOKEN_SECRET,
    {
      iss: "kim-store-demo",
      aud: "demo-payment-status",
      sub: data.id,
      sid: session.sid,
      amount: data.amount,
      currency: data.currency,
      livemode: data.livemode,
      iat: nowSeconds,
      exp: nowSeconds + 24 * 60 * 60,
    }
  )

  return json({
    transaction_id: data.id,
    checkout_url: data.checkout_url,
    status_token: statusToken,
    amount: data.amount,
    currency: data.currency,
    status: data.status,
  })
}

export const onRequestPost = handler
