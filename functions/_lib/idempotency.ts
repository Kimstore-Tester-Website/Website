import { signHmac } from "./crypto"

export async function deriveIdempotencyKey(secret: string, sid: string, attemptId: string): Promise<string> {
  return `kimdemo_${(await signHmac(secret, `${sid}:${attemptId}`)).slice(0, 48)}`
}
