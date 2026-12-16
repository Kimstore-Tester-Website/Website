import { error, json } from "../../_lib/http"
import type { Handler } from "../../_lib/types"

function hex(bytes: Uint8Array): string {
  return [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("")
}
async function hmacHex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))))
}
function constantEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
const handler: Handler = async (context) => {
  if (context.request.method !== "POST") return error("Method not allowed", 405)
  if (!context.env.FINTAR_WEBHOOK_SECRET) return error("Webhook secret is not configured.", 503)
  const rawBody = await context.request.text()
  if (new TextEncoder().encode(rawBody).byteLength > 64_000) return error("Payload too large", 413)
  const header = context.request.headers.get("Fintar-Signature-V1") || ""
  const eventHeader = context.request.headers.get("Fintar-Event-Id") || ""
  const timestamp = header.match(/(?:^|,)t=(\d+)/)?.[1]
  const signatures = [...header.matchAll(/(?:^|,)v1=([a-f0-9]{64})/g)].map((match) => match[1])
  if (!timestamp || !signatures.length || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return error("Invalid webhook signature timestamp", 400)
  const expected = await hmacHex(context.env.FINTAR_WEBHOOK_SECRET, `${timestamp}.${rawBody}`)
  if (!signatures.some((signature) => constantEqual(signature, expected))) return error("Invalid webhook signature", 401)
  let event: Record<string, unknown>
  try { event = JSON.parse(rawBody) as Record<string, unknown> } catch { return error("Invalid webhook JSON", 400) }
  if (typeof event.id !== "string" || event.id !== eventHeader) return error("Webhook event ID mismatch", 400)
  if (event.type !== "payment.paid" || event.livemode !== false) return error("Unexpected webhook event", 400)
  const data = event.data as Record<string, unknown> | undefined
  if (!data || typeof data.payment_request_id !== "string" || !/^payreq_[A-Za-z0-9_-]+$/.test(data.payment_request_id) || data.status !== "succeeded" || data.currency !== "IDR" || typeof data.amount !== "number" || !Number.isSafeInteger(data.amount) || data.amount < 1 || typeof data.external_id !== "string" || !/^KIMDEMO-[0-9a-f-]{36}$/i.test(data.external_id)) return error("Invalid payment event payload", 400)
  // Demo-only: acknowledge valid events; no order fulfillment or financial side effects.
  return json({ received: true })
}
export const onRequestPost = handler
