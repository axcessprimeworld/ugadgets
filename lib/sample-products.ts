import type { Product } from "./types";

// SAMPLE DATA used only when Supabase is not configured (local preview).
// Prices are placeholders, not real prices.
const s = (slug: string, name: string, category: string, priceLkr: number): Product => ({
  id: slug,
  slug,
  name,
  category,
  description: "Sample description. Replace with your own in the products table.",
  priceLkr,
  stock: 10,
  imageUrl: null,
});

export const SAMPLE_PRODUCTS: Product[] = [
  s("wireless-earbuds", "Wireless earbuds", "Audio", 9900),
  s("power-bank-20000", "20,000 mAh power bank", "Power", 8900),
  s("smart-watch", "Smart watch", "Wearables", 14900),
  s("gan-charger-65w", "65W GaN charger", "Power", 6900),
  s("bluetooth-speaker", "Bluetooth speaker", "Audio", 11900),
  s("mechanical-keyboard", "Mechanical keyboard", "Accessories", 15900),
  s("wifi-smart-plug", "Wi-Fi smart plug", "Smart home", 3900),
  s("usb-c-hub-7in1", "USB-C 7-in-1 hub", "Accessories", 7900),
];
