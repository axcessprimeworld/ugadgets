import Link from "next/link";
import { getAdminClient } from "@/lib/supabase";
import { formatLkr } from "@/lib/format";
import { formatDate, StatusChip } from "@/components/admin/bits";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const sb = getAdminClient();
  if (!sb) return <div className="error">The database is not connected. Check the Supabase settings in Vercel.</div>;

  const [pending, awaiting, low, recent] = await Promise.all([
    sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    sb.from("orders").select("id", { count: "exact", head: true }).eq("payment_method", "bank_transfer").eq("payment_status", "unpaid").neq("status", "cancelled"),
    sb.from("products").select("id, name, stock").eq("active", true).lte("stock", 3).order("stock", { ascending: true }).limit(10),
    sb.from("orders").select("id, order_number, created_at, customer_name, status, total_lkr").order("created_at", { ascending: false }).limit(8),
  ]);

  return (
    <>
      <h1 className="admin-h1">Dashboard</h1>
      <div className="stat-grid">
        <Link href="/admin/orders?status=pending" className="stat">
          <span className="muted small">New orders to confirm</span>
          <strong>{pending.count ?? 0}</strong>
        </Link>
        <Link href="/admin/orders" className="stat">
          <span className="muted small">Bank transfers not yet paid</span>
          <strong>{awaiting.count ?? 0}</strong>
        </Link>
        <Link href="/admin/products" className="stat">
          <span className="muted small">Products low on stock</span>
          <strong>{low.data?.length ?? 0}</strong>
        </Link>
      </div>

      <h2 className="admin-h2">Recent orders</h2>
      <table className="atable">
        <thead>
          <tr><th>Order</th><th>Date</th><th>Customer</th><th>Status</th><th className="r">Total</th></tr>
        </thead>
        <tbody>
          {(recent.data ?? []).map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`}>UG-{o.order_number}</Link></td>
              <td>{formatDate(o.created_at)}</td>
              <td>{o.customer_name}</td>
              <td><StatusChip status={o.status} /></td>
              <td className="r">{formatLkr(o.total_lkr)}</td>
            </tr>
          ))}
          {(recent.data ?? []).length === 0 && <tr><td colSpan={5} className="muted">No orders yet.</td></tr>}
        </tbody>
      </table>

      <h2 className="admin-h2">Low stock</h2>
      <table className="atable">
        <thead><tr><th>Product</th><th className="r">In stock</th></tr></thead>
        <tbody>
          {(low.data ?? []).map((p) => (
            <tr key={p.id}>
              <td><Link href={`/admin/products/${p.id}`}>{p.name}</Link></td>
              <td className="r">{p.stock}</td>
            </tr>
          ))}
          {(low.data ?? []).length === 0 && <tr><td colSpan={2} className="muted">Nothing is running low.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
