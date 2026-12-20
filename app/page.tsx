import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/products";

export const revalidate = 60;

const CATEGORIES = ["Phones & tablets", "Audio", "Smart home", "Wearables", "Chargers & power", "Accessories"];

export default async function Home() {
  const products = (await getProducts()).slice(0, 8);
  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <span className="eyebrow accent">New arrivals</span>
          <h1>Gadgets that earn their place on your desk.</h1>
          <p>Phones, audio, smart home and everyday accessories, delivered to your door. Pay by bank transfer or cash on delivery.</p>
          <div className="btns">
            <Link href="/products" className="btn btn-primary">Shop new arrivals</Link>
            <Link href="/products" className="btn">Browse all products</Link>
          </div>
        </div>
        <div>
          <div className="hero-img">Hero product photo</div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <h2>Shop by category</h2>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/products?category=${encodeURIComponent(c)}`} className="cat">
              {c}
              <span aria-hidden="true" className="accent">&rarr;</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="sec-head">
          <h2>Best sellers</h2>
          <Link href="/products">View all</Link>
        </div>
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
