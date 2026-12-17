-- Jaber Center (JC) lives in the shared Basha Donuts database.
-- Every object is prefixed jc_ so it never collides with Basha Donuts or Al-Adeeb tables.

create type public.jc_staff_role as enum ('owner', 'accountant', 'cashier');
create type public.jc_product_status as enum ('draft', 'published', 'archived');
create type public.jc_order_status as enum ('new', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled', 'returned');
create type public.jc_order_channel as enum ('online', 'pos');
create type public.jc_payment_method as enum ('cod', 'cash', 'card', 'transfer');

create table public.jc_staff (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role public.jc_staff_role not null,
  active boolean not null default true,
  must_change_password boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.jc_current_staff_role()
returns public.jc_staff_role
language sql stable security definer set search_path = public
as $$ select role from public.jc_staff where auth_user_id = auth.uid() and active $$;

create or replace function public.jc_is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.jc_staff where auth_user_id = auth.uid() and active) $$;

create or replace function public.jc_is_manager() returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.jc_current_staff_role() in ('owner','accountant'), false) $$;

create table public.jc_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.jc_categories(id) on delete set null,
  name_ar text not null,
  name_en text,
  slug text unique not null,
  image_url text,
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.jc_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.jc_categories(id) on delete set null,
  name_ar text not null,
  name_en text,
  slug text unique not null,
  description_ar text,
  description_en text,
  brand text,
  status public.jc_product_status not null default 'draft',
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jc_products_category_idx on public.jc_products(category_id);
create index jc_products_name_trgm on public.jc_products using gin (name_ar extensions.gin_trgm_ops);

create table public.jc_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.jc_products(id) on delete cascade,
  size text,
  color text,
  color_hex text,
  sku text unique,
  barcode text unique,
  price numeric(12,2) not null,
  sale_price numeric(12,2),
  cost_avg numeric(12,2) not null default 0,
  stock int not null default 0,
  low_stock_at int not null default 2,
  active boolean not null default true
);
create index jc_variants_product_idx on public.jc_product_variants(product_id);

create table public.jc_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.jc_products(id) on delete cascade,
  color text,
  url text not null,
  sort int not null default 0
);
create index jc_product_images_product_idx on public.jc_product_images(product_id);

create table public.jc_banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('hero', 'promo')),
  title_ar text,
  link_url text,
  image_url text,
  sort int not null default 0,
  active boolean not null default true
);

create table public.jc_customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text,
  created_at timestamptz not null default now()
);

create table public.jc_wishlists (
  customer_id uuid not null references public.jc_customers(id) on delete cascade,
  product_id uuid not null references public.jc_products(id) on delete cascade,
  primary key (customer_id, product_id)
);
create index jc_wishlists_product_idx on public.jc_wishlists(product_id);

create sequence public.jc_order_number_seq start 1001;

create table public.jc_orders (
  id uuid primary key default gen_random_uuid(),
  number bigint not null unique default nextval('public.jc_order_number_seq'),
  customer_id uuid references public.jc_customers(id) on delete set null,
  channel public.jc_order_channel not null default 'online',
  status public.jc_order_status not null default 'new',
  customer_name text not null,
  customer_phone text not null,
  city text,
  address text,
  note text,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  payment_method public.jc_payment_method not null default 'cod',
  created_by uuid references public.jc_staff(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jc_orders_phone_idx on public.jc_orders(customer_phone);
create index jc_orders_status_idx on public.jc_orders(status);
create index jc_orders_customer_idx on public.jc_orders(customer_id);
create index jc_orders_created_by_idx on public.jc_orders(created_by);

create table public.jc_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.jc_orders(id) on delete cascade,
  variant_id uuid not null references public.jc_product_variants(id),
  product_name text not null,
  size text,
  color text,
  qty int not null check (qty > 0),
  unit_price numeric(12,2) not null,
  cost_at_sale numeric(12,2) not null default 0
);
create index jc_order_items_order_idx on public.jc_order_items(order_id);
create index jc_order_items_variant_idx on public.jc_order_items(variant_id);

create table public.jc_settings (
  key text primary key,
  value jsonb not null
);

-- back office
create table public.jc_stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.jc_product_variants(id),
  delta integer not null,
  reason text not null check (reason in ('purchase','count','adjust')),
  ref text,
  created_by uuid references public.jc_staff(id),
  created_at timestamptz not null default now()
);
create table public.jc_suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null, phone text, notes text, active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.jc_purchases (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  supplier_id uuid references public.jc_suppliers(id),
  note text, total numeric not null default 0,
  created_by uuid references public.jc_staff(id),
  created_at timestamptz not null default now()
);
create table public.jc_purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.jc_purchases(id) on delete cascade,
  variant_id uuid not null references public.jc_product_variants(id),
  qty integer not null check (qty > 0),
  unit_cost numeric not null check (unit_cost >= 0)
);
create table public.jc_stock_counts (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  status text not null default 'open' check (status in ('open','closed')),
  note text,
  created_by uuid references public.jc_staff(id),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create table public.jc_stock_count_items (
  count_id uuid not null references public.jc_stock_counts(id) on delete cascade,
  variant_id uuid not null references public.jc_product_variants(id),
  expected integer not null,
  counted integer,
  primary key (count_id, variant_id)
);
create table public.jc_cash_sessions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.jc_staff(id),
  opened_at timestamptz not null default now(),
  opening_cash numeric not null default 0,
  closed_at timestamptz,
  counted_cash numeric,
  expected_cash numeric,
  note text
);
create unique index jc_one_open_session_per_staff on public.jc_cash_sessions(staff_id) where closed_at is null;
create table public.jc_employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, phone text, job_title text,
  hourly_rate numeric not null default 0, monthly_salary numeric not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.jc_attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.jc_employees(id) on delete cascade,
  check_in timestamptz not null default now(),
  check_out timestamptz,
  note text
);
create index jc_attendance_employee_idx on public.jc_attendance(employee_id);
