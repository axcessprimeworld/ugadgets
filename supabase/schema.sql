-- Run this once in the Supabase SQL editor.

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  description text not null default '',
  price_lkr integer not null check (price_lkr >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  note text,
  payment_method text not null check (payment_method in ('bank_transfer', 'cod')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  subtotal_lkr integer not null,
  delivery_fee_lkr integer not null default 0,
  total_lkr integer not null,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  name text not null,
  unit_price_lkr integer not null,
  qty integer not null check (qty > 0)
);

alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Visitors can read active products. Orders are written and read only by the
-- server using the service role key, so orders and order_items get no policies.
drop policy if exists "Public can read active products" on products;
create policy "Public can read active products" on products for select using (active = true);
