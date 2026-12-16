
import type { Env } from "./types"

const API_BASE = "https://api.fintar.id/v1"

export async function fintarRequest(
  env: Env,
  path: string,
  init: RequestInit
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${env.FINTAR_API_KEY}`)
  headers.set("Accept", "application/json")

  return fetch(`${API_BASE}${path}`, { ...init, headers })
}

export function isFintarCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false

  try {
    const url = new URL(value)
    const allowedHosts = ["api.fintar.id", "app.fintar.id"]

    return (
      url.protocol === "https:" &&
      allowedHosts.includes(url.hostname) &&
      url.port === "" &&
      url.username === "" &&
      url.password === "" &&
      url.pathname.startsWith("/p/")
    )
  } catch {
    return false
  }
}
