// Turns a Sri Lankan number like 077 123 4567 into a wa.me link.
export function whatsappLink(phone: string, text?: string): string | null {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = "94" + d.slice(1);
  if (d.length < 10) return null;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
