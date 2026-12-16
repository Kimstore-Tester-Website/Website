import { readToken } from "../../_lib/crypto"
import { error, json } from "../../_lib/http"
import { fintarRequest } from "../../_lib/fintar"
import { requireSession } from "../../_lib/session"
import type { Handler } from "../../_lib/types"

type Claims = { iss: string; aud: string; sub: string; sid: string; amount: number; currency: string; livemode: boolean; iat: number; exp: number }
const handler: Handler = async (context) => {
  if (context.request.method !== "GET") return error("Method not allowed", 405)
  if (!context.env.FINTAR_API_KEY?.startsWith("ft_test_")) return error("Fintar Sandbox key is not configured.", 503)
  const session = requireSession(context)
  if (!session) return error("Session missing", 401)
  const auth = context.request.headers.get("Authorization") || ""
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : ""
  const claims = await readToken<Claims>(context.env.STATUS_TOKEN_SECRET, token)
  const now = Math.floor(Date.now() / 1000)
  if (!claims || claims.iss !== "kim-store-demo" || claims.aud !== "demo-payment-status" || claims.exp < now || claims.sid !== session.sid || claims.livemode !== false || claims.currency !== "IDR") return error("Invalid or expired status token", 401)
  const url = new URL(context.request.url)
  const id = url.searchParams.get("id")
  if (!id || id !== claims.sub || !/^payreq_[A-Za-z0-9_-]+$/.test(id)) return error("Invalid transaction reference")
  let upstream: Response
  try { upstream = await fintarRequest(context.env, `/transactions/${encodeURIComponent(id)}`, { method: "GET" }) }
  catch { return error("Unable to contact Fintar.", 502) }
  const text = await upstream.text()
  let data: Record<string, unknown>
  try { data = JSON.parse(text) as Record<string, unknown> } catch { return error("Unreadable Fintar response.", 502) }
  if (!upstream.ok) return json({ error: "Fintar status lookup failed." }, upstream.status >= 500 ? 502 : upstream.status)
  if (data.id !== claims.sub || data.amount !== claims.amount || data.currency !== claims.currency || data.livemode !== false) return error("Transaction details did not match the signed status token.", 502)
  return json({ transaction_id: data.id, status: data.status, amount: data.amount, currency: data.currency, livemode: data.livemode, paid_at: data.paid_at ?? null })
}
export const onRequestGet = handler
