import Link from "next/link";
import { getAdminClient } from "@/lib/supabase";
import { formatLkr } from "@/lib/format";

export const metadata = { title: "Products" };

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const sb = getAdminClient();
  if (!sb) return <div className="error">The database is not connected.</div>;
  const { data } = await sb
    .from("products")
    .select("id, name, category, price_lkr, stock, active, image_url")
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="admin-head">
        <h1 className="admin-h1" style={{ margin: 0 }}>Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary">Add product</Link>
      </div>
      {saved && <div className="ok" role="status">Saved. The shop updates within a minute.</div>}
      <table className="atable">
        <thead>
          <tr><th>Product</th><th>Category</th><th className="r">Price</th><th className="r">Stock</th><th>Shown</th><th></th></tr>
        </thead>
        <tbody>
          {(data ?? []).map((p) => (
            <tr key={p.id}>
              <td>
                <div className="prow">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt="" className="thumb" />
                  ) : (
                    <div className="thumb placeholder" />
                  )}
                  <span>{p.name}</span>
                </div>
              </td>
              <td>{p.category}</td>
              <td className="r">{formatLkr(p.price_lkr)}</td>
              <td className="r">{p.stock}</td>
              <td>{p.active ? "Yes" : "Hidden"}</td>
              <td className="r"><Link href={`/admin/products/${p.id}`}>Edit</Link></td>
            </tr>
          ))}
          {(data ?? []).length === 0 && <tr><td colSpan={6} className="muted">No products yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
