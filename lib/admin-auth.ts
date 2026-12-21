import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "ug_admin";
const TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function adminConfigured(): boolean {
  const s = process.env.ADMIN_SESSION_SECRET;
  return Boolean(process.env.ADMIN_PASSWORD && s && s.length >= 32);
}

function sign(value: string): string {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET as string).update(value).digest("base64url");
}

export function checkPassword(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  // Compare hashes so the length of the password is not leaked.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function createSession(): Promise<void> {
  const expires = String(Math.floor(Date.now() / 1000) + TTL_SECONDS);
  const jar = await cookies();
  jar.set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: TTL_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig) return false;
  const good = Buffer.from(sign(expires));
  const given = Buffer.from(sig);
  if (good.length !== given.length || !timingSafeEqual(good, given)) return false;
  return Number(expires) > Date.now() / 1000;
}

// Call at the top of every admin page and every admin action.
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
