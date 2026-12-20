import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminClient } from "@/lib/supabase";
import { formatLkr } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order received", robots: { index: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sb = getAdminClient();
  if (!sb) notFound();

  const { data: order } = await sb
    .from("orders")
    .select("order_number, customer_name, payment_method, subtotal_lkr, delivery_fee_lkr, total_lkr, order_items(name, unit_price_lkr, qty)")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const bank = {
    name: process.env.BANK_NAME,
    branch: process.env.BANK_BRANCH,
    holder: process.env.BANK_ACCOUNT_NAME,
    number: process.env.BANK_ACCOUNT_NUMBER,
  };
  const ref = `UG-${order.order_number}`;
  const items = order.order_items as { name: string; unit_price_lkr: number; qty: number }[];

  return (
    <div className="wrap page" style={{ maxWidth: 760 }}>
      <div className="ok">
        <strong>Thank you, {order.customer_name}.</strong> Your order <strong>{ref}</strong> has been received.
      </div>

      {order.payment_method === "bank_transfer" ? (
        <div className="note-box">
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Pay by bank transfer</h2>
          <p style={{ marginTop: 0 }}>
            Please transfer <strong>{formatLkr(order.total_lkr)}</strong> and use <strong>{ref}</strong> as the payment reference. We will ship your order once the payment arrives.
          </p>
          <table className="table">
            <tbody>
              <tr><th>Bank</th><td>{bank.name || "[not set]"}</td></tr>
              <tr><th>Branch</th><td>{bank.branch || "[not set]"}</td></tr>
              <tr><th>Account name</th><td>{bank.holder || "[not set]"}</td></tr>
              <tr><th>Account number</th><td>{bank.number || "[not set]"}</td></tr>
            </tbody>
          </table>
          <p style={{ marginBottom: 0 }}>
            Then send the payment slip with your order number
            {wa ? (<> on <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi, payment slip for order ${ref}`)}`}>WhatsApp</a></>) : null}.
          </p>
        </div>
      ) : (
        <div className="note-box">
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Cash on delivery</h2>
          <p style={{ margin: 0 }}>
            Please keep <strong>{formatLkr(order.total_lkr)}</strong> ready in cash when your order arrives. We may call you to confirm the order before sending it.
          </p>
        </div>
      )}

      <div>
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>Order summary</h2>
        <table className="table">
          <tbody>
            {items.map((i, n) => (
              <tr key={n}><td>{i.name} &times; {i.qty}</td><td>{formatLkr(i.unit_price_lkr * i.qty)}</td></tr>
            ))}
            <tr><td>Delivery</td><td>{order.delivery_fee_lkr ? formatLkr(order.delivery_fee_lkr) : "Free"}</td></tr>
            <tr><th>Total</th><th>{formatLkr(order.total_lkr)}</th></tr>
          </tbody>
        </table>
      </div>
      <Link href="/" className="btn" style={{ alignSelf: "flex-start" }}>Back to the shop</Link>
    </div>
  );
}
