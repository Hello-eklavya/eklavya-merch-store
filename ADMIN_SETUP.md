# Eklavya Merch Store — Backend & Admin Setup Guide

Your store now includes:
- **`/api/orders`** — Saves real checkout orders securely to Postgres (re-calculates price, promo discount & shipping on the server).
- **`/api/admin/orders`** — Auth-protected endpoint to view, search, and update order status, payment status, courier, tracking ID, and notes.
- **`/admin`** (`admin.html`) — Password-protected admin dashboard showing product photos, SKU/IDs, prices, discounts, split PIN-code addresses, printable shipping labels, WhatsApp buyer button, and CSV export.

---

## 5-Minute Setup (Free Tier)

### 1. Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) → **New Project**.
2. Open **SQL Editor** → paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) → click **Run**.
   - Creates `orders`, `order_items`, `coupons` (`FIRSTGEN10`, `EKLAVYA20`), and `admin_users` (seeded with `hello@eklavyaindia.org`), with Row Level Security locked down.

### 2. Create Your Admin Login
1. In Supabase → **Authentication → Users → Add User → Create new user**.
2. Enter `hello@eklavyaindia.org` and a strong password (check **Auto Confirm User**).
3. To allow additional teammates to log in, add them in **Authentication → Users** *and* insert their email into `public.admin_users`:
   ```sql
   insert into public.admin_users (email, name) values ('teammate@eklavyaindia.org', 'Name');
   ```

### 3. Add Environment Variables in Vercel
Go to **Vercel → Project Settings → Environment Variables** and add:
- `SUPABASE_URL` — from Supabase **Project Settings → API**
- `SUPABASE_ANON_KEY` — from Supabase **Project Settings → API** (`anon` / `public` key)
- `SUPABASE_SERVICE_ROLE_KEY` — from Supabase **Project Settings → API** (`service_role` key — keep secret, server-only)
- `ADMIN_EMAILS` *(optional)* — e.g. `hello@eklavyaindia.org`

### 4. Deploy to Vercel
```bash
vercel --prod
```
- Storefront: `https://eklavyamerchstore.vercel.app/`
- Admin Page: `https://eklavyamerchstore.vercel.app/admin`

### 5. Local Preview
```bash
python server.py
# Storefront: http://127.0.0.1:5050/
# Admin UI:   http://127.0.0.1:5050/admin  (click "Preview Admin UI with Sample Orders")
```

## Adding Razorpay Later
Because `orders` already records `payment_status` (`pending` / `paid` / `cod` / `refunded`), `upi_ref`, and authoritative `total_inr`, you can later add `/api/razorpay/create-order` + `/api/razorpay/webhook` to flip `payment_status` to `'paid'` automatically without changing the admin dashboard.
