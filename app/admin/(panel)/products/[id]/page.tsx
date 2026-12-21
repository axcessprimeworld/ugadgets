import { notFound } from "next/navigation";
import { getAdminClient } from "@/lib/supabase";
import ProductForm, { type FormProduct } from "@/components/admin/ProductForm";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "Edit product" };

export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  if (!UUID.test(id)) notFound();
  const sb = getAdminClient();
  if (!sb) return <div className="error">The database is not connected.</div>;
  const { data } = await sb.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <>
      <h1 className="admin-h1">Edit product</h1>
      <ProductForm product={data as FormProduct} error={error} />
    </>
  );
}
