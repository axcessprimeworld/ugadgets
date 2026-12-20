import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import { ProductImage } from "@/components/ProductCard";
import { getProduct } from "@/lib/products";
import { formatLkr } from "@/lib/format";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  return { title: p?.name ?? "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <div className="wrap page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / <Link href={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link> / {product.name}
      </nav>
      <section className="pdp">
        <div>
          <ProductImage product={product} />
        </div>
        <div>
          <span className="eyebrow accent">{product.category}</span>
          <h1 style={{ fontSize: 40 }}>{product.name}</h1>
          <div className="price">{formatLkr(product.priceLkr)}</div>
          <p className="desc">{product.description}</p>
          <p className="small muted">{product.stock > 0 ? "In stock" : "Currently sold out"}</p>
          <AddToCart product={product} withQty />
          <div className="note-box">
            <strong>Payment:</strong> bank transfer or cash on delivery. You choose at checkout.
          </div>
        </div>
      </section>
    </div>
  );
}
