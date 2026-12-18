import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { siteUrl } from "./site";
const cookieName = "cuevita_session";
function signature(value: string) {
  return createHmac("sha256", process.env.SESSION_SECRET || "")
    .update(process.env.DATABASE_URL ? "admin:" : "demo:")
    .update(value)
    .digest("hex");
}
export function safeEqual(a: string, b: string) {
  const one = Buffer.from(a);
  const two = Buffer.from(b);
  return one.length === two.length && timingSafeEqual(one, two);
}
export function authConfigured() {
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(siteUrl).hostname);
  return (
    (!!process.env.DATABASE_URL || local || process.env.ADMIN_DEMO_ENABLED === "true") &&
    !!process.env.ADMIN_PASSWORD &&
    process.env.ADMIN_PASSWORD.length >= 16 &&
    !!process.env.SESSION_SECRET &&
    process.env.SESSION_SECRET.length >= 32
  );
}
export async function isAdmin() {
  if (!authConfigured()) return false;
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return false;
  const [expires, mac, extra] = value.split(".");
  return (
    !extra &&
    !!mac &&
    Number(expires) > Date.now() &&
    safeEqual(mac, signature(expires))
  );
}
export async function login() {
  const expires = String(Date.now() + 8 * 3600_000);
  (await cookies()).set(cookieName, `${expires}.${signature(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 8 * 3600,
  });
}
export async function logout() {
  (await cookies()).delete(cookieName);
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const configured = new URL(siteUrl);
    if (origin === configured.origin) return true;
    const incoming = new URL(origin);
    const target = new URL(request.url);
    const loopback = (hostname: string) =>
      ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
    // Permitir otro puerto local solo si la petición viene de su propio origen.
    return loopback(configured.hostname) && loopback(incoming.hostname)
      && incoming.origin === target.origin
      && ["http:", "https:"].includes(incoming.protocol);
  } catch {
    return false;
  }
}
