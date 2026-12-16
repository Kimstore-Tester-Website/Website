import type { Env } from "../functions/_lib/types"
import { onRequestPost as prepareCheckout } from "../functions/api/demo/prepare-checkout"
import { onRequestPost as createCheckout } from "../functions/api/demo/checkout"
import { onRequestPost as receiveWebhook } from "../functions/api/demo/webhook"
import { onRequestGet as paymentStatus } from "../functions/api/demo/payment-status"

type WorkerEnv = Env & { ASSETS: { fetch(request: Request): Promise<Response> } }
type WorkerExecutionContext = { waitUntil(promise: Promise<unknown>): void }
type PagesHandler = (context: { request: Request; env: Env; params: Record<string, string>; waitUntil(promise: Promise<unknown>): void; next(): Promise<Response>; data: Record<string, unknown> }) => Promise<Response>

const routes: Record<string, PagesHandler> = {
  "POST /api/demo/prepare-checkout": prepareCheckout,
  "POST /api/demo/checkout": createCheckout,
  "POST /api/demo/webhook": receiveWebhook,
  "GET /api/demo/payment-status": paymentStatus,
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: WorkerExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.startsWith("/api/")) {
      const handler = routes[`${request.method.toUpperCase()} ${url.pathname}`]
      if (!handler) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } })
      return handler({ request, env, params: {}, waitUntil: (promise) => ctx.waitUntil(promise), next: async () => new Response(null, { status: 404 }), data: {} })
    }
    return env.ASSETS.fetch(request)
  },
}
