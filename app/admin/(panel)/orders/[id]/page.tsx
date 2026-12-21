import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminClient } from "@/lib/supabase";
import { formatLkr } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";
import { formatDate, label, StatusChip } from "@/components/admin/bits";
import { updateOrderAction } from "../../../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "Order" };

export default async function OrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!UUID.test(id)) notFound();
  const sb = getAdminClient();
  if (!sb) return <div className="error">The database is not connected.</div>;

  const { data: o } = await sb
    .from("orders")
    .select("*, order_items(name, unit_price_lkr, qty)")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();

  const ref = `UG-${o.order_number}`;
  const wa = whatsappLink(o.phone, `Hi ${o.customer_name}, this is ugadgets.lk about your order ${ref}.`);
  const items = o.order_items as { name: string; unit_price_lkr: number; qty: number }[];

  return (
    <>
      <p className="crumbs"><Link href="/admin/orders">&larr; All orders</Link></p>
      <h1 className="admin-h1">Order {ref} <StatusChip status={o.status} /></h1>
      {saved && <div className="ok" role="status">Saved.</div>}
      {error && <div className="error" role="alert">{error}</div>}

      <div className="two-col">
        <section className="panel">
          <h2 className="admin-h2">Customer</h2>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            <strong>{o.customer_name}</strong><br />
            {o.phone}{o.email ? <><br />{o.email}</> : null}<br />
            {o.address}<br />{o.city}
          </p>
          {o.note && <p className="note-box" style={{ marginTop: 12 }}><strong>Note:</strong> {o.note}</p>}
          <p style={{ marginBottom: 0 }}>
            {wa && <a className="btn" href={wa} target="_blank" rel="noreferrer">Message on WhatsApp</a>}
          </p>
        </section>

        <section className="panel">
          <h2 className="admin-h2">Update order</h2>
          <form action={updateOrderAction} className="stack-plain">
            <input type="hidden" name="id" value={o.id} />
            <label className="field">
              Order status
              <select name="status" defaultValue={o.status}>
                {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
                  <option key={s} value={s}>{label(s)}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Payment ({label(o.payment_method)})
              <select name="payment_status" defaultValue={o.payment_status}>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
              </select>
            </label>
            <p className="small muted" style={{ margin: 0 }}>
              Stock is taken off automatically when you set an order to Confirmed, Shipped or Delivered, and put back if you cancel it.
              Mark a bank transfer as Paid only after the money is in your account.
            </p>
            <button type="submit" className="btn btn-primary">Save</button>
          </form>
        </section>
      </div>

      <h2 className="admin-h2">Items</h2>
      <table className="atable">
        <thead><tr><th>Product</th><th className="r">Price</th><th className="r">Qty</th><th className="r">Total</th></tr></thead>
        <tbody>
          {items.map((i, n) => (
            <tr key={n}>
              <td>{i.name}</td>
              <td className="r">{formatLkr(i.unit_price_lkr)}</td>
              <td className="r">{i.qty}</td>
              <td className="r">{formatLkr(i.unit_price_lkr * i.qty)}</td>
            </tr>
          ))}
          <tr><td colSpan={3} className="r">Subtotal</td><td className="r">{formatLkr(o.subtotal_lkr)}</td></tr>
          <tr><td colSpan={3} className="r">Delivery</td><td className="r">{o.delivery_fee_lkr ? formatLkr(o.delivery_fee_lkr) : "Free"}</td></tr>
          <tr><td colSpan={3} className="r"><strong>Total</strong></td><td className="r"><strong>{formatLkr(o.total_lkr)}</strong></td></tr>
        </tbody>
      </table>
      <p className="muted small">Placed {formatDate(o.created_at)}</p>
    </>
  );
}
