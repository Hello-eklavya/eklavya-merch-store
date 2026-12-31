-- Eklavya Merch Store — Supabase Postgres Schema
-- Paste and run this once in Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- Sequential human-readable order number (e.g. EIF-2026-0001)
create sequence if not exists public.order_number_seq start 1;

create or replace function public.generate_order_number()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.order_number_seq');
  return 'EIF-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

-- 1. Orders table (one row per checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default public.generate_order_number(),

  -- Buyer details
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  cohort text not null default '',

  -- Split shipping address (for India Post / DTDC / Delhivery / etc.)
  address_line1 text not null,
  landmark text not null default '',
  city text not null,
  state text not null,
  pin_code text not null,

  -- Payment tracking (gateway can be added later; manual UPI / COD for now)
  payment_method text not null default 'UPI',
  upi_ref text not null default '',
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'cod', 'refunded')),

  -- Self-shipping fulfillment workflow
  order_status text not null default 'new'
    check (order_status in ('new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  courier_name text not null default '',
  tracking_number text not null default '',
  shipped_at timestamptz,
  internal_notes text not null default '',

  -- Authoritative server-calculated totals (INR)
  promo_code text not null default '',
  subtotal_inr integer not null check (subtotal_inr >= 0),
  discount_inr integer not null default 0 check (discount_inr >= 0),
  shipping_inr integer not null default 0 check (shipping_inr >= 0),
  total_inr integer not null check (total_inr >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_order_status on public.orders (order_status);
create index if not exists idx_orders_payment_status on public.orders (payment_status);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 2. Order line items (stores product snapshot + photo path at time of purchase)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  style_id text not null,
  product_name text not null,
  style_name text not null,
  image_url text not null default '',
  size text not null default '',
  qty integer not null check (qty > 0),
  mrp_inr integer not null default 0 check (mrp_inr >= 0),
  unit_price_inr integer not null check (unit_price_inr >= 0),
  line_total_inr integer not null check (line_total_inr >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 3. Coupons (promo codes checked server-side during checkout)
create table if not exists public.coupons (
  code text primary key,
  discount_percent integer not null check (discount_percent between 1 and 90),
  active boolean not null default true,
  notes text not null default '',
  created_at timestamptz not null default now()
);

insert into public.coupons (code, discount_percent, active, notes) values
  ('FIRSTGEN10', 10, true, 'First-gen supporter 10% off'),
  ('EKLAVYA20', 20, true, 'Scholar community 20% off')
on conflict (code) do nothing;

-- 4. Admin allowlist (only these Supabase Auth emails can access /api/admin/*)
create table if not exists public.admin_users (
  email text primary key,
  name text not null default '',
  created_at timestamptz not null default now()
);

-- Replace / add your real admin emails below before running:
insert into public.admin_users (email, name) values
  ('hello@eklavyaindia.org', 'Eklavya Store Admin')
on conflict (email) do nothing;

-- 5. Lock down all tables with Row Level Security (no direct browser access)
-- All reads/writes go securely through Vercel serverless API routes using SUPABASE_SERVICE_ROLE_KEY.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.admin_users enable row level security;
