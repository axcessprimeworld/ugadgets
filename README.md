# ugadgets.lk store

A small online store for ugadgets.lk built with Next.js and Supabase.

**What it does:** product pages, cart, checkout, and orders saved to a database. Customers pay by **bank transfer** or **cash on delivery**. There is no payment gateway.

**Admin:** a password-protected page at `/admin` to add and edit products (with photo upload), see orders, and update order and payment status. Stock is taken off when you confirm an order and put back if you cancel it.

**What it does not do yet:** order emails, customer accounts, delivery-fee rules by city.

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase set up, the site shows sample products and checkout says ordering is not set up. This is only a preview.

## Set up the database (Supabase)

1. Create a free project at supabase.com.
2. Open the SQL editor and run `supabase/schema.sql`, then `supabase/seed.sql` (sample products with placeholder prices).
3. Copy `.env.example` to `.env.local` and fill it in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project settings, API.
   - `SUPABASE_SERVICE_ROLE_KEY` from the same page. Keep it secret. It must never go in a public place.
   - Your bank details, WhatsApp number and delivery fee.
4. Restart `npm run dev` and place a test order.

## Admin page

Add these two settings in Vercel (or `.env.local`), then redeploy:

- `ADMIN_PASSWORD`: the password you will type at `/admin/login`. Choose a long one.
- `ADMIN_SESSION_SECRET`: a random string of at least 32 characters, used to sign the login cookie.

Then open `/admin`. Photos are stored in the public Supabase Storage bucket `products` (created by the setup).

Login sessions last 12 hours. Change `ADMIN_SESSION_SECRET` to log everyone out.

## Managing data directly in Supabase

You can also use Supabase, Table editor.

- **Products:** edit `name`, `price_lkr`, `stock`, `image_url` and `active`. Set `active` to false to hide a product. Prices are whole rupees.
- **Orders:** every order appears in the `orders` table with its items in `order_items`. Change `status` (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`) and `payment_status` (`unpaid`, `paid`) yourself.
- **Bank transfers:** mark `payment_status` as `paid` only after you see the money in your bank account.
- **Stock is not reduced automatically.** Lower `stock` by hand when you confirm an order.

Product photos: upload images to Supabase Storage (public bucket) and paste each image URL into `image_url`.

## Put it online (Vercel)

1. Push this folder to GitHub.
2. Import the repository at vercel.com and add the same environment variables from `.env.local`.
3. Deploy, then open the site on the Vercel address and place a test order.
4. In Vercel, Settings, Domains, add `ugadgets.lk` and `www.ugadgets.lk`. Vercel shows the exact DNS records to add at your domain provider. Use what Vercel shows. Changes can take up to 48 hours.

## Before real customers

- Replace the sample products and prices with your real ones.
- Fill in the bank details and WhatsApp number.
- Add pages for delivery, returns, warranty and privacy.
- Place test orders for both payment methods.

## How it is protected

- Prices and stock are checked on the server from the database. The browser cannot set its own prices.
- Customers cannot read or write orders directly. Only the server, using the service role key, can. Row Level Security is on for every table.
- A hidden form field blocks simple spam bots. For heavier spam, add rate limiting or a CAPTCHA.
