"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSession, destroySession, requireAdmin, adminConfigured } from "@/lib/admin-auth";
import { getAdminClient } from "@/lib/supabase";
import { CATEGORIES } from "@/lib/categories";

const msg = (s: string) => encodeURIComponent(s);

export async function loginAction(formData: FormData) {
  if (!adminConfigured()) redirect("/admin/login?error=" + msg("Admin is not set up yet."));
  const password = String(formData.get("password") ?? "");
  // Slow down guessing.
  await new Promise((r) => setTimeout(r, 1000));
  if (!checkPassword(password)) redirect("/admin/login?error=" + msg("Wrong password."));
  await createSession();
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const COMMITTED = new Set(["confirmed", "shipped", "delivered"]);

// Stock is taken off when an order becomes confirmed (or shipped/delivered)
// and put back if a confirmed order is cancelled.
export async function updateOrderAction(formData: FormData) {
  await requireAdmin();
  const sb = getAdminClient();
  if (!sb) redirect("/admin?error=" + msg("Database is not connected."));

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const paymentStatus = String(formData.get("payment_status") ?? "");
  const back = `/admin/orders/${id}`;
  if (!STATUSES.includes(status) || !["unpaid", "paid"].includes(paymentStatus)) {
    redirect(back + "?error=" + msg("Invalid values."));
  }

  const { data: order } = await sb
    .from("orders")
    .select("status, order_items(product_id, qty)")
    .eq("id", id)
    .maybeSingle();
  if (!order) redirect("/admin/orders?error=" + msg("Order not found."));

  const was = COMMITTED.has(order.status);
  const now = COMMITTED.has(status);
  if (was !== now) {
    const sign = now ? -1 : 1;
    for (const it of order.order_items as { product_id: string | null; qty: number }[]) {
      if (!it.product_id) continue;
      const { data: p } = await sb.from("products").select("stock").eq("id", it.product_id).maybeSingle();
      if (!p) continue;
      await sb.from("products").update({ stock: Math.max(0, p.stock + sign * it.qty) }).eq("id", it.product_id);
    }
  }

  const { error } = await sb.from("orders").update({ status, payment_status: paymentStatus }).eq("id", id);
  if (error) redirect(back + "?error=" + msg("Could not save. Please try again."));

  revalidatePath("/", "layout");
  redirect(back + "?saved=1");
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function saveProductAction(formData: FormData) {
  await requireAdmin();
  const sb = getAdminClient();
  if (!sb) redirect("/admin?error=" + msg("Database is not connected."));

  const id = String(formData.get("id") ?? "");
  const back = id ? `/admin/products/${id}` : "/admin/products/new";
  const fail = (m: string) => redirect(back + "?error=" + msg(m));

  const name = String(formData.get("name") ?? "").trim();
  let slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const category = String(formData.get("category") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price_lkr"));
  const stock = Number(formData.get("stock"));
  const active = formData.get("active") === "on";

  if (name.length < 2 || name.length > 120) fail("Please enter a product name.");
  if (!slug) slug = slugify(name);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail("Web address can only use lowercase letters, numbers and dashes.");
  if (!(CATEGORIES as readonly string[]).includes(category)) fail("Please choose a category.");
  if (description.length > 2000) fail("Description is too long.");
  if (!Number.isInteger(price) || price < 0 || price > 10_000_000) fail("Price must be a whole number of rupees.");
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) fail("Stock must be a whole number.");

  const row: Record<string, unknown> = { name, slug, category, description, price_lkr: price, stock, active };

  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) fail("Photo must be a JPG, PNG or WebP image.");
    if (file.size > 4 * 1024 * 1024) fail("Photo is too large. Please use one under 4 MB.");
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${randomUUID()}.${ext}`;
    const { error: upErr } = await sb.storage
      .from("products")
      .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
    if (upErr) fail("Could not upload the photo. Please try again.");
    row.image_url = sb.storage.from("products").getPublicUrl(path).data.publicUrl;
  }

  const result = id
    ? await sb.from("products").update(row).eq("id", id)
    : await sb.from("products").insert(row);
  if (result.error) {
    fail(result.error.code === "23505" ? "That web address is already used by another product." : "Could not save. Please try again.");
  }

  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}
