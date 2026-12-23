/** WireGuard keys are X25519 keys in base64. Uses the browser's own crypto, so no library is needed. */
export interface Keypair {
  privateKey: string;
  publicKey: string;
}

/** JWK values are base64url without padding; WireGuard writes standard base64 with it. */
export function toStandardBase64(value: string): string {
  const s = value.replace(/-/g, "+").replace(/_/g, "/");
  return s + "=".repeat((4 - (s.length % 4)) % 4);
}

export async function generateKeypair(): Promise<Keypair> {
  const pair = (await crypto.subtle.generateKey({ name: "X25519" }, true, ["deriveBits"])) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  if (!jwk.d || !jwk.x) throw new Error("The browser returned an incomplete key");
  return { privateKey: toStandardBase64(jwk.d), publicKey: toStandardBase64(jwk.x) };
}
