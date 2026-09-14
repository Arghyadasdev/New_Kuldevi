-- Run this in Supabase Dashboard → SQL Editor (project ftvpweyqsjdvlzwirnzk)
-- Adapted from database/schema.sql for the current app's data shapes.
-- Safe to re-run: every policy is dropped before being recreated.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Admins ────────────────────────────────────────────────
-- Created first: every other table's RLS policies reference it.
create table if not exists admins (
  user_id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  created_at timestamptz default now()
);

alter table admins enable row level security;

drop policy if exists "Admins can read admin table" on admins;
create policy "Admins can read admin table"
  on admins for select using (auth.uid() = user_id);

-- ── Products ──────────────────────────────────────────────
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text not null,
  price numeric(10,2) not null,
  category text not null,
  stock integer not null default 0,
  sku text,
  image text,
  average_rating numeric(3,2) default 0,
  num_reviews integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table products enable row level security;

drop policy if exists "Public read products" on products;
create policy "Public read products"
  on products for select using (true);

drop policy if exists "Admins manage products" on products;
create policy "Admins manage products"
  on products for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Orders ────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references auth.users(id) not null,
  items jsonb not null,
  shipping_address jsonb not null,
  total_amount numeric(10,2) not null,
  coupon_code text,
  status text not null default 'Pending',
  created_at timestamptz default now()
);

alter table orders enable row level security;

drop policy if exists "Customers read own orders" on orders;
create policy "Customers read own orders"
  on orders for select using (auth.uid() = customer_id);

drop policy if exists "Customers create orders" on orders;
create policy "Customers create orders"
  on orders for insert with check (auth.uid() = customer_id);

drop policy if exists "Admins read all orders" on orders;
create policy "Admins read all orders"
  on orders for select using (
    exists (select 1 from admins where user_id = auth.uid())
  );

drop policy if exists "Admins update order status" on orders;
create policy "Admins update order status"
  on orders for update using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Reviews ───────────────────────────────────────────────
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade not null,
  customer_id uuid references auth.users(id) not null,
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz default now(),
  unique(product_id, customer_id)
);

alter table reviews enable row level security;

drop policy if exists "Public read reviews" on reviews;
create policy "Public read reviews"
  on reviews for select using (true);

drop policy if exists "Customers write reviews" on reviews;
create policy "Customers write reviews"
  on reviews for insert with check (auth.uid() = customer_id);

drop policy if exists "Customers delete own reviews" on reviews;
create policy "Customers delete own reviews"
  on reviews for delete using (auth.uid() = customer_id);

-- ── Wishlists ─────────────────────────────────────────────
create table if not exists wishlists (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references auth.users(id) on delete cascade not null,
  product_id uuid references products(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(customer_id, product_id)
);

alter table wishlists enable row level security;

drop policy if exists "Customers manage own wishlist" on wishlists;
create policy "Customers manage own wishlist"
  on wishlists for all using (auth.uid() = customer_id);

-- ── Coupons ───────────────────────────────────────────────
create table if not exists coupons (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  discount_percentage numeric(5,2) not null check (discount_percentage between 1 and 100),
  is_active boolean default true,
  expiry_date timestamptz,
  created_at timestamptz default now()
);

alter table coupons enable row level security;

drop policy if exists "Anyone can validate coupons" on coupons;
create policy "Anyone can validate coupons"
  on coupons for select using (true);

drop policy if exists "Admins manage coupons" on coupons;
create policy "Admins manage coupons"
  on coupons for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Storage bucket for product images ──────────────────────
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select using (bucket_id = 'product-images');

-- ════════════════════════════════════════════════════════════
-- Phase A — Shop management: settings, suppliers, purchases,
-- stock movements, invoices, payments, expenses, audit log.
-- ════════════════════════════════════════════════════════════

-- ── Products: tax rate override ──────────────────────────────
alter table products add column if not exists tax_rate numeric(5,2) not null default 0;

-- ── Settings (singleton row) ─────────────────────────────────
create table if not exists settings (
  id integer primary key default 1,
  business_name text not null default 'Kuldevi Stationery',
  address text,
  phone text,
  email text,
  gst text,
  tax_rate numeric(5,2) not null default 0,
  currency text not null default 'INR',
  invoice_prefix text not null default 'KS',
  invoice_seq integer not null default 0,
  updated_at timestamptz default now(),
  constraint settings_singleton check (id = 1)
);

insert into settings (id) values (1) on conflict (id) do nothing;

alter table settings enable row level security;

drop policy if exists "Public read settings" on settings;
create policy "Public read settings"
  on settings for select using (true);

drop policy if exists "Admins manage settings" on settings;
create policy "Admins manage settings"
  on settings for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Suppliers ─────────────────────────────────────────────────
create table if not exists suppliers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text,
  email text,
  address text,
  gstin text,
  bank_details text,
  opening_balance numeric(10,2) not null default 0,
  created_at timestamptz default now()
);

alter table suppliers enable row level security;

drop policy if exists "Admins manage suppliers" on suppliers;
create policy "Admins manage suppliers"
  on suppliers for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Purchases ─────────────────────────────────────────────────
create table if not exists purchases (
  id uuid primary key default uuid_generate_v4(),
  purchase_number text unique not null,
  supplier_id uuid references suppliers(id) not null,
  purchase_date date not null default current_date,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  tax numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  amount_paid numeric(10,2) not null default 0,
  balance_due numeric(10,2) not null default 0,
  status text not null default 'COMPLETED',
  notes text,
  created_at timestamptz default now()
);

alter table purchases enable row level security;

drop policy if exists "Admins manage purchases" on purchases;
create policy "Admins manage purchases"
  on purchases for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

create table if not exists purchase_items (
  id uuid primary key default uuid_generate_v4(),
  purchase_id uuid references purchases(id) on delete cascade not null,
  product_id uuid references products(id) not null,
  quantity integer not null check (quantity > 0),
  unit_cost numeric(10,2) not null,
  tax_rate numeric(5,2) not null default 0,
  line_total numeric(10,2) not null
);

alter table purchase_items enable row level security;

drop policy if exists "Admins manage purchase items" on purchase_items;
create policy "Admins manage purchase items"
  on purchase_items for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Stock movements (append-only source of truth for stock) ───
create table if not exists stock_movements (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) not null,
  type text not null check (type in (
    'OPENING_STOCK','PURCHASE','SALE','SALES_RETURN','PURCHASE_RETURN',
    'ADJUSTMENT_IN','ADJUSTMENT_OUT','DAMAGE','EXPIRY','TRANSFER_IN','TRANSFER_OUT'
  )),
  quantity integer not null, -- signed delta: positive = stock in, negative = stock out
  reference_type text,
  reference_id uuid,
  note text,
  created_at timestamptz default now()
);

alter table stock_movements enable row level security;

drop policy if exists "Admins read stock movements" on stock_movements;
create policy "Admins read stock movements"
  on stock_movements for select using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- No direct insert policy: rows are only ever written by the
-- apply_stock_movement() function below (security definer), so
-- every stock change is guaranteed to produce a movement record.

-- ── apply_stock_movement: the only sanctioned way to change stock.
-- Locks the product row, rejects negative resulting stock, updates
-- products.stock and inserts the movement record in one transaction.
-- security definer + revoked public execute: callable only via the
-- service-role client from trusted server-side API routes, never
-- directly from a browser/anon or user-scoped client.
create or replace function apply_stock_movement(
  p_product_id uuid,
  p_delta integer,
  p_type text,
  p_reference_type text default null,
  p_reference_id uuid default null,
  p_note text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
begin
  if p_type not in (
    'OPENING_STOCK','PURCHASE','SALE','SALES_RETURN','PURCHASE_RETURN',
    'ADJUSTMENT_IN','ADJUSTMENT_OUT','DAMAGE','EXPIRY','TRANSFER_IN','TRANSFER_OUT'
  ) then
    raise exception 'Invalid stock movement type: %', p_type;
  end if;

  select stock into v_current from products where id = p_product_id for update;
  if v_current is null then
    raise exception 'Product not found: %', p_product_id;
  end if;
  if v_current + p_delta < 0 then
    raise exception 'Insufficient stock for product %: have %, requested change %', p_product_id, v_current, p_delta;
  end if;

  update products set stock = v_current + p_delta, updated_at = now() where id = p_product_id;

  insert into stock_movements (product_id, type, quantity, reference_type, reference_id, note)
  values (p_product_id, p_type, p_delta, p_reference_type, p_reference_id, p_note);
end;
$$;

revoke execute on function apply_stock_movement(uuid, integer, text, text, uuid, text) from public;
revoke execute on function apply_stock_movement(uuid, integer, text, text, uuid, text) from anon;
revoke execute on function apply_stock_movement(uuid, integer, text, text, uuid, text) from authenticated;
grant execute on function apply_stock_movement(uuid, integer, text, text, uuid, text) to service_role;

-- ── Invoices ──────────────────────────────────────────────────
create table if not exists invoices (
  id uuid primary key default uuid_generate_v4(),
  invoice_number text unique not null,
  order_id uuid references orders(id),
  customer_id uuid references auth.users(id),
  source text not null default 'manual' check (source in ('order', 'manual')),
  items jsonb not null default '[]',
  subtotal numeric(10,2) not null default 0,
  tax numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  amount_paid numeric(10,2) not null default 0,
  balance_due numeric(10,2) not null default 0,
  status text not null default 'DRAFT' check (status in (
    'DRAFT','COMPLETED','PARTIALLY_PAID','PAID','CANCELLED','REFUNDED'
  )),
  notes text,
  created_at timestamptz default now()
);

alter table invoices enable row level security;

drop policy if exists "Customers read own invoices" on invoices;
create policy "Customers read own invoices"
  on invoices for select using (auth.uid() = customer_id);

drop policy if exists "Admins manage invoices" on invoices;
create policy "Admins manage invoices"
  on invoices for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Payments (shared: money in from customers, money out to suppliers)
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  amount numeric(10,2) not null,
  method text not null default 'CASH',
  reference_number text,
  invoice_id uuid references invoices(id),
  purchase_id uuid references purchases(id),
  customer_id uuid references auth.users(id),
  supplier_id uuid references suppliers(id),
  notes text,
  created_at timestamptz default now()
);

alter table payments enable row level security;

drop policy if exists "Customers read own payments" on payments;
create policy "Customers read own payments"
  on payments for select using (auth.uid() = customer_id);

drop policy if exists "Admins manage payments" on payments;
create policy "Admins manage payments"
  on payments for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Expenses ──────────────────────────────────────────────────
create table if not exists expenses (
  id uuid primary key default uuid_generate_v4(),
  date date not null default current_date,
  category text not null,
  amount numeric(10,2) not null,
  payment_method text not null default 'CASH',
  description text,
  reference text,
  created_at timestamptz default now()
);

alter table expenses enable row level security;

drop policy if exists "Admins manage expenses" on expenses;
create policy "Admins manage expenses"
  on expenses for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ── Audit log ─────────────────────────────────────────────────
create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz default now()
);

alter table audit_logs enable row level security;

drop policy if exists "Admins manage audit logs" on audit_logs;
create policy "Admins manage audit logs"
  on audit_logs for all using (
    exists (select 1 from admins where user_id = auth.uid())
  );

-- ════════════════════════════════════════════════════════════
-- Product gallery: additional images beyond the primary `image`.
-- Additive only — existing `image` column and every reader of it
-- (ProductCard, cart, wishlist, etc.) is untouched.
-- ════════════════════════════════════════════════════════════
alter table products add column if not exists images text[] not null default '{}';

-- ════════════════════════════════════════════════════════════
-- Phase C — Persisted invoices: walk-in customer details (no
-- account/customer_id for manual invoices), atomic numbering.
-- Locks the settings row so two concurrent invoice creations can
-- never get the same number. Restricted to service_role, same
-- reasoning as apply_stock_movement.
-- ════════════════════════════════════════════════════════════
alter table invoices add column if not exists customer_name text;
alter table invoices add column if not exists customer_phone text;
alter table invoices add column if not exists customer_address text;

create or replace function next_invoice_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text;
  v_seq integer;
begin
  select invoice_prefix, invoice_seq + 1 into v_prefix, v_seq
  from settings where id = 1 for update;

  update settings set invoice_seq = v_seq where id = 1;

  return v_prefix || '-' || lpad(v_seq::text, 5, '0');
end;
$$;

revoke execute on function next_invoice_number() from public;
revoke execute on function next_invoice_number() from anon;
revoke execute on function next_invoice_number() from authenticated;
grant execute on function next_invoice_number() to service_role;
