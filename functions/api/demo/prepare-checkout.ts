import { CATALOG_VERSION, catalog } from "../../_lib/catalog"
import { issueToken, randomId, sha256 } from "../../_lib/crypto"
import { error, json, readJson, validOrigin } from "../../_lib/http"
import { deriveIdempotencyKey } from "../../_lib/idempotency"
import { createSession, requireSession } from "../../_lib/session"
import type { Handler } from "../../_lib/types"

type Input = { attempt_id?: unknown; product_id?: unknown; quantity?: unknown; customer?: { name?: unknown; email?: unknown } }
type Snapshot = { iss: string; aud: string; attempt_id: string; sid: string; raw_body: string; body_hash: string; idempotency_key: string; catalog_version: string; iat: number; exp: number }

const handler: Handler = async (context) => {
  if (context.request.method !== "POST") return error("Method not allowed", 405)
  if (!context.env.FINTAR_API_KEY?.startsWith("ft_test_")) return error("Fintar Sandbox key is not configured.", 503)
  if (!validOrigin(context)) return error("Invalid origin", 403)
  const input = await readJson(context.request) as Input | null
  if (!input || typeof input !== "object") return error("Invalid request body")
  const attemptId = typeof input.attempt_id === "string" ? input.attempt_id : ""
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return error("Invalid attempt ID")
  const productId = typeof input.product_id === "string" ? input.product_id : ""
  const product = catalog[productId]
  if (!product) return error("Product is not available", 400)
  const quantity = Number(input.quantity)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) return error("Quantity must be between 1 and 5")
  const name = typeof input.customer?.name === "string" ? input.customer.name.trim() : ""
  const email = typeof input.customer?.email === "string" ? input.customer.email.trim().toLowerCase() : ""
  if (name.length < 2 || name.length > 120) return error("Enter a valid customer name")
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error("Enter a valid email address")
  const total = product.price * quantity
  if (!Number.isSafeInteger(total)) return error("Invalid total")

  let session = requireSession(context)
  let setCookie: string | undefined
  if (!session) {
    const created = createSession()
    session = { sid: created.sid }
    setCookie = created.cookie
  }

  const externalId = `KIMDEMO-${attemptId}`
  const returnUrl = new URL("/", context.env.PUBLIC_SITE_URL)
  // Keep every Fintar request value inside this immutable serialized body.
  const requestBody = {
    description: `Kim Store demo - ${product.name}`,
    external_id: externalId,
    customer: { name, email },
    order_items: [{ name: product.name, price: product.price, quantity, sku: product.sku }],
    return_url: returnUrl.toString(),
    checkout: { steps: ["payment_method", "payment"], is_name_required: false, is_email_required: false, is_phone_required: false },
    expires_in_minutes: 60,
  }
  const rawBody = JSON.stringify(requestBody)
  const now = Math.floor(Date.now() / 1000)
  const snapshot: Snapshot = {
    iss: "kim-store-demo",
    aud: "demo-checkout-create",
    attempt_id: attemptId,
    sid: session.sid,
    raw_body: rawBody,
    body_hash: await sha256(rawBody),
    idempotency_key: await deriveIdempotencyKey(context.env.IDEMPOTENCY_SECRET, session.sid, attemptId),
    catalog_version: CATALOG_VERSION,
    iat: now,
    exp: now + 30 * 60,
  }
  const token = await issueToken(context.env.CHECKOUT_SNAPSHOT_SECRET, snapshot)
  return json({ snapshot: token }, 200, setCookie ? { "Set-Cookie": setCookie } : {})
}

export const onRequestPost = handler
