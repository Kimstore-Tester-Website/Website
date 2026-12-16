import type { PagesContext } from "./types"

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers)
  responseHeaders.set("Content-Type", "application/json; charset=utf-8")
  responseHeaders.set("Cache-Control", "no-store")
  responseHeaders.set("X-Content-Type-Options", "nosniff")
  return new Response(JSON.stringify(data), { status, headers: responseHeaders })
}

export function error(message: string, status = 400): Response {
  return json({ error: message }, status)
}

export function validOrigin(context: PagesContext): boolean {
  const origin = context.request.headers.get("Origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(context.env.PUBLIC_SITE_URL).origin
  } catch {
    return false
  }
}

export async function readJson(request: Request, maxBytes = 12_000): Promise<unknown | null> {
  const length = Number(request.headers.get("Content-Length") || "0")
  if (length > maxBytes) return null
  const raw = await request.text()
  if (new TextEncoder().encode(raw).byteLength > maxBytes) return null
  try { return JSON.parse(raw) } catch { return null }
}

export function getCookie(request: Request, name: string): string | null {
  const cookie = request.headers.get("Cookie") || ""
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

export function sessionCookie(sid: string): string {
  return `__Host-kim_demo_sid=${encodeURIComponent(sid)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400`
}
