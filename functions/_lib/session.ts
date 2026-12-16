import { randomId } from "./crypto"
import { getCookie, sessionCookie } from "./http"
import type { PagesContext } from "./types"

export function requireSession(context: PagesContext): { sid: string; cookie?: string } | null {
  const sid = getCookie(context.request, "__Host-kim_demo_sid")
  if (sid && /^[0-9a-f-]{36}$/i.test(sid)) return { sid }
  // A new anonymous session is allowed only at the prepare stage.
  return null
}

export function createSession(): { sid: string; cookie: string } {
  const sid = randomId()
  return { sid, cookie: sessionCookie(sid) }
}
