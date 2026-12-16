export interface Env {
  FINTAR_API_KEY: string
  FINTAR_WEBHOOK_SECRET: string
  CHECKOUT_SNAPSHOT_SECRET: string
  STATUS_TOKEN_SECRET: string
  IDEMPOTENCY_SECRET: string
  PUBLIC_SITE_URL: string
}
export interface PagesContext {
  request: Request
  env: Env
  params: Record<string, string>
  waitUntil(promise: Promise<unknown>): void
  next(): Promise<Response>
  data: Record<string, unknown>
}
export type Handler = (context: PagesContext) => Promise<Response>
