import Link from "next/link";
import { saveProductAction } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/categories";
import ImageInput from "./ImageInput";

export type FormProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price_lkr: number;
  stock: number;
  active: boolean;
  image_url: string | null;
};

export default function ProductForm({ product, error }: { product?: FormProduct; error?: string }) {
  return (
    <form className="stack" action={saveProductAction} style={{ maxWidth: 680 }}>
      {product && <input type="hidden" name="id" value={product.id} />}
      {error && <div className="error" role="alert">{error}</div>}

      <label className="field">
        Product name
        <input name="name" required maxLength={120} defaultValue={product?.name} />
      </label>

      <div className="row2">
        <label className="field">
          Category
          <select name="category" defaultValue={product?.category ?? ""} required>
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Web address (optional)
          <input name="slug" maxLength={80} defaultValue={product?.slug} placeholder="made from the name if empty" />
        </label>
      </div>

      <label className="field">
        Description
        <textarea name="description" maxLength={2000} defaultValue={product?.description} />
      </label>

      <div className="row2">
        <label className="field">
          Price (Rs., whole number)
          <input name="price_lkr" type="number" min={0} step={1} required defaultValue={product?.price_lkr} inputMode="numeric" />
        </label>
        <label className="field">
          Stock
          <input name="stock" type="number" min={0} step={1} required defaultValue={product?.stock ?? 0} inputMode="numeric" />
        </label>
      </div>

      <ImageInput current={product?.image_url} />

      <label className="check">
        <input type="checkbox" name="active" defaultChecked={product ? product.active : true} />
        Show this product in the shop
      </label>

      <div className="add-row">
        <button type="submit" className="btn btn-primary">{product ? "Save changes" : "Add product"}</button>
        <Link href="/admin/products" className="btn">Cancel</Link>
      </div>
    </form>
  );
}
