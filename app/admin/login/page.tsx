import { redirect } from "next/navigation";
import { loginAction } from "../actions";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const ready = adminConfigured();

  return (
    <div className="login-wrap">
      <form className="stack login-card" action={loginAction}>
        <div className="logo">ugadgets<span className="accent">.lk</span> <span className="muted small">admin</span></div>
        {!ready && (
          <div className="error" role="alert">
            Admin is not set up yet. Add the settings ADMIN_PASSWORD and ADMIN_SESSION_SECRET in Vercel, then redeploy.
          </div>
        )}
        {error && <div className="error" role="alert">{error}</div>}
        <label className="field">
          Password
          <input name="password" type="password" required autoComplete="current-password" autoFocus />
        </label>
        <button type="submit" className="btn btn-primary" disabled={!ready}>Log in</button>
      </form>
    </div>
  );
}
