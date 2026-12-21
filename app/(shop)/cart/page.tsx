"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatLkr } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, ready, setQty, remove } = useCart();

  return (
    <div className="wrap page">
      <h1 style={{ fontSize: 40 }}>Your cart</h1>
      {!ready ? null : items.length === 0 ? (
        <div>
          <p className="muted">Your cart is empty.</p>
          <Link href="/products" className="btn btn-primary">Browse products</Link>
        </div>
      ) : (
        <div className="layout2">
          <div className="main">
            {items.map((i) => (
              <div className="line" key={i.slug}>
                {i.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pimg" src={i.imageUrl} alt="" />
                ) : (
                  <div className="pimg placeholder" />
                )}
                <div className="info">
                  <Link href={`/products/${i.slug}`} style={{ fontWeight: 600, textDecoration: "none" }}>{i.name}</Link>
                  <span className="muted small">{formatLkr(i.price)}</span>
                  <button type="button" className="link-btn" onClick={() => remove(i.slug)}>Remove</button>
                </div>
                <div className="qty">
                  <button type="button" aria-label={`Decrease ${i.name}`} onClick={() => setQty(i.slug, i.qty - 1)}>&minus;</button>
                  <span>{i.qty}</span>
                  <button type="button" aria-label={`Increase ${i.name}`} onClick={() => setQty(i.slug, i.qty + 1)}>+</button>
                </div>
                <strong style={{ minWidth: 96, textAlign: "right" }}>{formatLkr(i.price * i.qty)}</strong>
              </div>
            ))}
          </div>
          <aside>
            <div className="sum"><span>Subtotal</span><span>{formatLkr(subtotal)}</span></div>
            <p className="small muted" style={{ margin: 0 }}>Delivery fee is added at checkout.</p>
            <Link href="/checkout" className="btn btn-primary">Checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
