import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { deliveryFee } from "@/lib/format";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

const str = (v: unknown, min: number, max: number) => {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
};

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof b.website === "string" && b.website.trim() !== "") return fail("Invalid request.");

  const name = str(b.name, 2, 100);
  const phone = str(b.phone, 9, 20);
  const address = str(b.address, 5, 300);
  const city = str(b.city, 2, 100);
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 500) : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";

  if (!name || !phone || !address || !city) return fail("Please fill in your name, phone, address and city.");
  if (!/^[+0-9][0-9 +()-]{8,19}$/.test(phone)) return fail("Please enter a valid phone number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");
  if (b.paymentMethod !== "bank_transfer" && b.paymentMethod !== "cod") return fail("Please choose a payment method.");

  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 20) return fail("Your cart is empty.");
  const wanted = new Map<string, number>();
  for (const it of b.items as Array<Record<string, unknown>>) {
    const slug = typeof it?.slug === "string" ? it.slug : "";
    const qty = Number(it?.qty);
    if (!slug || !Number.isInteger(qty) || qty < 1 || qty > 10) return fail("Invalid cart.");
    wanted.set(slug, Math.min(10, (wanted.get(slug) ?? 0) + qty));
  }

  const sb = getAdminClient();
  if (!sb) return fail("Online ordering is not set up yet. Please contact us on WhatsApp.", 503);

  // Prices always come from the database, never from the browser.
  const { data: products, error: pErr } = await sb
    .from("products")
    .select("id, slug, name, price_lkr, stock, active")
    .in("slug", [...wanted.keys()]);
  if (pErr) return fail("Could not check products. Please try again.", 500);

  const lines: { product_id: string; name: string; unit_price_lkr: number; qty: number }[] = [];
  for (const [slug, qty] of wanted) {
    const p = products?.find((x) => x.slug === slug);
    if (!p || !p.active) return fail("An item in your cart is no longer available. Please review your cart.");
    if (p.stock < qty) return fail(`Sorry, only ${p.stock} of "${p.name}" left in stock.`);
    lines.push({ product_id: p.id, name: p.name, unit_price_lkr: p.price_lkr, qty });
  }

  const subtotal = lines.reduce((n, l) => n + l.unit_price_lkr * l.qty, 0);
  const fee = deliveryFee();

  const { data: order, error: oErr } = await sb
    .from("orders")
    .insert({
      customer_name: name,
      phone,
      email: email || null,
      address,
      city,
      note: note || null,
      payment_method: b.paymentMethod,
      subtotal_lkr: subtotal,
      delivery_fee_lkr: fee,
      total_lkr: subtotal + fee,
    })
    .select("id")
    .single();
  if (oErr || !order) return fail("Could not place your order. Please try again.", 500);

  const { error: iErr } = await sb.from("order_items").insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (iErr) {
    await sb.from("orders").delete().eq("id", order.id);
    return fail("Could not place your order. Please try again.", 500);
  }

  return NextResponse.json({ id: order.id });
}
