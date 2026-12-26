
-- OREX SPECS CLEANER DATABASE
-- Run in Supabase SQL Editor

create extension if not exists pgcrypto;

-- ADMIN AND CUSTOMER PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer'
    check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

-- PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  size_ml integer not null unique,
  price numeric(10,2) not null check (price > 0),
  description text not null default '',
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- WHOLESALE ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  phone text not null,
  address text not null,
  product_id uuid references public.products(id),
  product_name text not null,
  size_ml integer not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity >= 50),
  total_amount numeric(12,2) not null,
  payment_method text not null default 'COD'
    check (payment_method = 'COD'),
  status text not null default 'new'
    check (
      status in (
        'new',
        'confirmed',
        'processing',
        'ready',
        'delivered',
        'cancelled'
      )
    ),
  created_at timestamptz not null default now()
);

-- CAMPAIGNS
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  banner_url text,
  discount_percent numeric(5,2) not null default 0
    check (discount_percent >= 0 and discount_percent <= 100),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- WEBSITE CONTENT
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- BUSINESS ENQUIRIES
create table if not exists public.business_enquiries (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  contact_name text,
  phone text not null,
  address text,
  enquiry_type text not null
    check (enquiry_type in ('wholesale','custom_branding')),
  message text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- ADMIN CHECK FUNCTION
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- AUTOMATIC PROFILE CREATION
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'customer')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ENABLE ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.campaigns enable row level security;
alter table public.site_content enable row level security;
alter table public.business_enquiries enable row level security;

-- PROFILE POLICIES
create policy "Users can read own profile"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy "Admins manage profiles"
on public.profiles
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- PRODUCT POLICIES
create policy "Public can view active products"
on public.products
for select
to anon, authenticated
using (active = true or public.is_admin());

create policy "Admins manage products"
on public.products
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ORDER POLICIES
create policy "Public can create COD orders"
on public.orders
for insert
to anon, authenticated
with check (
  quantity >= 50
  and payment_method = 'COD'
  and length(trim(shop_name)) > 0
  and length(trim(phone)) >= 7
  and length(trim(address)) > 0
);

create policy "Admins view orders"
on public.orders
for select
to authenticated
using (public.is_admin());

create policy "Admins update orders"
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins delete orders"
on public.orders
for delete
to authenticated
using (public.is_admin());

-- CAMPAIGN POLICIES
create policy "Public can view active campaigns"
on public.campaigns
for select
to anon, authenticated
using (active = true or public.is_admin());

create policy "Admins manage campaigns"
on public.campaigns
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- WEBSITE CONTENT POLICIES
create policy "Public can read public site content"
on public.site_content
for select
to anon, authenticated
using (
  key like 'public_%'
  or public.is_admin()
);

create policy "Admins manage site content"
on public.site_content
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- BUSINESS ENQUIRIES
create policy "Public can submit business enquiries"
on public.business_enquiries
for insert
to anon, authenticated
with check (
  length(trim(shop_name)) > 0
  and length(trim(phone)) >= 7
);

create policy "Admins manage business enquiries"
on public.business_enquiries
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- INSERT OREX PRODUCTS
insert into public.products (
  name,
  size_ml,
  price,
  description,
  active
)
values
(
  'Orex Specs Cleaner 30ml',
  30,
  60,
  'Convenient eyewear lens cleaning solution.',
  true
),
(
  'Orex Specs Cleaner 60ml',
  60,
  70,
  'Convenient eyewear lens cleaning solution.',
  true
)
on conflict (size_ml)
do update set
  name = excluded.name,
  price = excluded.price,
  description = excluded.description,
  active = true;

-- ADMIN SETUP
-- First create your admin user in Supabase Authentication.
-- Then copy that user's UUID.
-- Replace the UUID below and execute:

-- update public.profiles
-- set role = 'admin'
-- where id = 'YOUR_AUTH_USER_UUID';
