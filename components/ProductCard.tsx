import Link from "next/link";
import AddToCart from "./AddToCart";
import { formatLkr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductImage({ product }: { product: Product }) {
  if (product.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="pimg" src={product.imageUrl} alt={product.name} />;
  }
  return <div className="pimg placeholder">Product photo</div>;
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="card">
      <Link href={`/products/${product.slug}`} className="card-link">
        <ProductImage product={product} />
        <span className="eyebrow muted">{product.category}</span>
        <span className="card-title">{product.name}</span>
        <span>{formatLkr(product.priceLkr)}</span>
      </Link>
      <AddToCart product={product} />
    </div>
  );
}
