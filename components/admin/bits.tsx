export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-LK", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" });
}

const LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  paid: "Paid",
  unpaid: "Unpaid",
  bank_transfer: "Bank transfer",
  cod: "Cash on delivery",
};

export function label(v: string): string {
  return LABELS[v] ?? v;
}

export function StatusChip({ status }: { status: string }) {
  return <span className={`chip chip-${status}`}>{label(status)}</span>;
}
