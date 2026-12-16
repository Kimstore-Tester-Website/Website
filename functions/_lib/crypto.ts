const encoder = new TextEncoder()
const decoder = new TextDecoder()

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

export function base64UrlDecode(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid base64url")
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
}

export async function signHmac(secret: string, value: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(value))
  return base64UrlEncode(new Uint8Array(signature))
}

export async function verifyHmac(secret: string, value: string, signature: string): Promise<boolean> {
  try {
    return await crypto.subtle.verify("HMAC", await hmacKey(secret), base64UrlDecode(signature), encoder.encode(value))
  } catch {
    return false
  }
}

export async function issueToken<T extends Record<string, unknown>>(secret: string, claims: T): Promise<string> {
  const payload = base64UrlEncode(encoder.encode(JSON.stringify(claims)))
  return `${payload}.${await signHmac(secret, payload)}`
}

export async function readToken<T>(secret: string, token: string): Promise<T | null> {
  if (token.length > 48_000) return null
  const parts = token.split(".")
  if (parts.length !== 2 || !(await verifyHmac(secret, parts[0], parts[1]))) return null
  try {
    return JSON.parse(decoder.decode(base64UrlDecode(parts[0]))) as T
  } catch {
    return null
  }
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value))
  return base64UrlEncode(new Uint8Array(digest))
}

export function randomId(): string {
  return crypto.randomUUID()
}
