import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
const secret = () => process.env.AUTH_SECRET ?? process.env.MONGODB_URI ?? "dev-secret";
export function hacherMotDePasse(mdp: string) {
  const sel = randomBytes(16).toString("hex");
  return `${sel}:${scryptSync(mdp, sel, 64).toString("hex")}`;
}
export function verifierMotDePasse(mdp: string, stocke: string) {
  const [sel, hash] = stocke.split(":");
  if (!sel || !hash) return false;
  const calcule = scryptSync(mdp, sel, 64);
  return timingSafeEqual(calcule, Buffer.from(hash, "hex"));
}
function signer(email: string) {
  const charge = Buffer.from(JSON.stringify({ email, exp: Date.now() + 30*24*3600*1000 })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(charge).digest("base64url");
  return `${charge}.${sig}`;
}
export async function ouvrirSession(email: string) {
  (await cookies()).set("cc-session", signer(email), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30*24*3600, secure: process.env.NODE_ENV === "production" });
}
export async function fermerSession() { (await cookies()).delete("cc-session"); }
export async function emailSession(): Promise<string | null> {
  const jeton = (await cookies()).get("cc-session")?.value;
  if (!jeton) return null;
  const [charge, sig] = jeton.split(".");
  if (!charge || !sig) return null;
  const attendue = createHmac("sha256", secret()).update(charge).digest("base64url");
  if (sig.length !== attendue.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(attendue))) return null;
  try {
    const { email, exp } = JSON.parse(Buffer.from(charge, "base64url").toString());
    return exp > Date.now() ? email : null;
  } catch { return null; }
}
