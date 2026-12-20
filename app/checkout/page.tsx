"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatLkr } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const { items, subtotal, ready, clear } = useCart();
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("bank_transfer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          phone: f.get("phone"),
          email: f.get("email"),
          address: f.get("address"),
          city: f.get("city"),
          note: f.get("note"),
          website: f.get("website"),
          paymentMethod: method,
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      clear();
      router.push(`/order/${data.id}`);
    } catch {
      setError("Network problem. Please check your connection and try again.");
      setBusy(false);
    }
  }

  if (!ready) return <div className="wrap page" />;
  if (items.length === 0) {
    return (
      <div className="wrap page">
        <h1 style={{ fontSize: 40 }}>Checkout</h1>
        <p className="muted">Your cart is empty.</p>
        <Link href="/products" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Browse products</Link>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <h1 style={{ fontSize: 40 }}>Checkout</h1>
      <div className="layout2">
        <form className="stack main" onSubmit={onSubmit}>
          <h2 style={{ fontSize: 20 }}>Delivery details</h2>
          <div className="row2">
            <label className="field">Full name<input name="name" required maxLength={100} autoComplete="name" /></label>
            <label className="field">Phone (for delivery)<input name="phone" required type="tel" maxLength={20} autoComplete="tel" /></label>
          </div>
          <label className="field">Email (optional)<input name="email" type="email" maxLength={120} autoComplete="email" /></label>
          <label className="field">Address<input name="address" required maxLength={300} autoComplete="street-address" /></label>
          <label className="field">City<input name="city" required maxLength={100} autoComplete="address-level2" /></label>
          <label className="field">Order note (optional)<textarea name="note" maxLength={500} /></label>
          <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

          <h2 style={{ fontSize: 20 }}>Payment</h2>
          <label className={"pay" + (method === "bank_transfer" ? " on" : "")}>
            <input type="radio" name="pm" checked={method === "bank_transfer"} onChange={() => setMethod("bank_transfer")} />
            <span>Bank transfer<small>You will see our bank details after placing the order. Send us the payment slip and we ship once the money arrives.</small></span>
          </label>
          <label className={"pay" + (method === "cod" ? " on" : "")}>
            <input type="radio" name="pm" checked={method === "cod"} onChange={() => setMethod("cod")} />
            <span>Cash on delivery<small>Pay in cash when your order arrives. We may call you to confirm the order first.</small></span>
          </label>

          {error && <div className="error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Placing order..." : "Place order"}</button>
        </form>

        <aside>
          <h2 style={{ fontSize: 20 }}>Order summary</h2>
          {items.map((i) => (
            <div className="sum" key={i.slug}><span>{i.name} &times; {i.qty}</span><span>{formatLkr(i.price * i.qty)}</span></div>
          ))}
          <div className="sum total"><span>Subtotal</span><span>{formatLkr(subtotal)}</span></div>
          <p className="small muted" style={{ margin: 0 }}>The delivery fee, if any, and the final total are shown on your order confirmation.</p>
        </aside>
      </div>
    </div>
  );
}
