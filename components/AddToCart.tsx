"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

export default function AddToCart({ product, withQty = false }: { product: Product; withQty?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;

  function onAdd() {
    add({ slug: product.slug, name: product.name, price: product.priceLkr, imageUrl: product.imageUrl }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="add-row">
      {withQty && (
        <div className="qty">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            &minus;
          </button>
          <span aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(10, q + 1))}>
            +
          </button>
        </div>
      )}
      <button type="button" className={withQty ? "btn btn-primary grow" : "btn btn-outline grow"} onClick={onAdd} disabled={soldOut}>
        {soldOut ? "Sold out" : added ? "Added" : "Add to cart"}
      </button>
    </div>
  );
}
