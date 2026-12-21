import Link from "next/link";
import { getAdminClient } from "@/lib/supabase";
import { formatLkr } from "@/lib/format";
import { formatDate, label, StatusChip } from "@/components/admin/bits";

export const metadata = { title: "Orders" };

const FILTERS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; error?: string }> }) {
  const { status, error } = await searchParams;
  const sb = getAdminClient();
  if (!sb) return <div className="error">The database is not connected.</div>;

  const active = status && FILTERS.includes(status) ? status : "all";
  let q = sb
    .from("orders")
    .select("id, order_number, created_at, customer_name, phone, payment_method, payment_status, status, total_lkr")
    .order("created_at", { ascending: false })
    .limit(200);
  if (active !== "all") q = q.eq("status", active);
  const { data } = await q;

  return (
    <>
      <h1 className="admin-h1">Orders</h1>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="tabs">
        {FILTERS.map((f) => (
          <Link key={f} href={f === "all" ? "/admin/orders" : `/admin/orders?status=${f}`} className={"tab" + (f === active ? " on" : "")}>
            {f === "all" ? "All" : label(f)}
          </Link>
        ))}
      </div>
      <table className="atable">
        <thead>
          <tr><th>Order</th><th>Date</th><th>Customer</th><th>Payment</th><th>Status</th><th className="r">Total</th></tr>
        </thead>
        <tbody>
          {(data ?? []).map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`}>UG-{o.order_number}</Link></td>
              <td>{formatDate(o.created_at)}</td>
              <td>{o.customer_name}<div className="muted small">{o.phone}</div></td>
              <td>{label(o.payment_method)}<div><StatusChip status={o.payment_status} /></div></td>
              <td><StatusChip status={o.status} /></td>
              <td className="r">{formatLkr(o.total_lkr)}</td>
            </tr>
          ))}
          {(data ?? []).length === 0 && <tr><td colSpan={6} className="muted">No orders here.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
