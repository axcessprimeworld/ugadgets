import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Add product" };

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <>
      <h1 className="admin-h1">Add product</h1>
      <ProductForm error={error} />
    </>
  );
}
