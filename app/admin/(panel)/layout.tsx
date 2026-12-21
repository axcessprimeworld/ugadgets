import Link from "next/link";
import { logoutAction } from "../actions";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="logo">ugadgets<span className="accent">.lk</span></Link>
        <nav aria-label="Admin" className="admin-nav">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/products">Products</Link>
        </nav>
        <div className="admin-side-foot">
          <Link href="/" target="_blank">View shop</Link>
          <form action={logoutAction}>
            <button type="submit" className="link-btn">Log out</button>
          </form>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
