export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  priceLkr: number;
  stock: number;
  imageUrl: string | null;
};

export type PaymentMethod = "bank_transfer" | "cod";
