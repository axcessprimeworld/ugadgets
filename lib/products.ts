import { getPublicClient } from "./supabase";
import { SAMPLE_PRODUCTS } from "./sample-products";
import type { Product } from "./types";

type Row = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price_lkr: number;
  stock: number;
  image_url: string | null;
};

export function rowToProduct(r: Row): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    description: r.description,
    priceLkr: r.price_lkr,
    stock: r.stock,
    imageUrl: r.image_url,
  };
}

export async function getProducts(): Promise<Product[]> {
  const sb = getPublicClient();
  if (!sb) return SAMPLE_PRODUCTS;
  const { data, error } = await sb
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Could not load products:", error.message);
    return [];
  }
  return (data as Row[]).map(rowToProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}
