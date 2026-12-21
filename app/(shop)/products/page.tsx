import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/products";

export const revalidate = 60;
export const metadata = { title: "All products" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const all = await getProducts();
  const norm = (s: string) => s.toLowerCase().replace(/&/g, "and");
  const list = category ? all.filter((p) => norm(p.category) === norm(category)) : all;

  return (
    <div className="wrap page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / Products{category ? ` / ${category}` : ""}
      </nav>
      <h1 style={{ fontSize: 40 }}>{category ?? "All products"}</h1>
      {list.length === 0 ? (
        <p className="muted">No products here yet. <Link href="/products" style={{ textDecoration: "underline" }}>See all products</Link>.</p>
      ) : (
        <div className="grid" style={{ marginTop: 0 }}>
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
