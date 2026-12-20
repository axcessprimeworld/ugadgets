export function formatLkr(n: number): string {
  return "Rs. " + n.toLocaleString("en-LK");
}

export function deliveryFee(): number {
  const n = Number(process.env.DELIVERY_FEE_LKR ?? "0");
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}
