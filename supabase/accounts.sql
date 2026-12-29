-- OREX: customer accounts, login records and admin access.
-- Paste this whole file into the Supabase SQL Editor and click Run. Safe to run again.

-- Who is an admin
create table if not exists public.orex_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.orex_admins enable row level security;

create or replace function public.is_orex_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.orex_admins where user_id = auth.uid()) $$;

-- Customer accounts (passwords stay encrypted inside Supabase Auth and are never stored here)
create table if not exists public.orex_customers (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  shop_name text not null default '',
  phone text not null default '',
  address text not null default '',
  created_at timestamptz not null default now()
);
alter table public.orex_customers enable row level security;

create table if not exists public.orex_logins (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.orex_logins enable row level security;

create or replace function public.orex_new_customer()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.orex_customers (id, email, full_name, shop_name, phone, address)
  values (new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'shop_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'address', ''))
  on conflict (id) do nothing;
  return new;
end $$;

-- An older sign-up trigger that points at a missing table would block every new account
do $$ begin
  if to_regclass('public.profiles') is null then
    drop trigger if exists on_auth_user_created on auth.users;
  end if;
end $$;

drop trigger if exists orex_on_signup on auth.users;
create trigger orex_on_signup after insert on auth.users
  for each row execute function public.orex_new_customer();

insert into public.orex_customers (id, email, created_at)
  select id, email, created_at from auth.users
  on conflict (id) do nothing;

create or replace function public.orex_record_login()
returns void language sql security definer set search_path = public
as $$ insert into public.orex_logins (user_id) select auth.uid() where auth.uid() is not null $$;

-- The website asks this to know that accounts are switched on
create or replace function public.orex_ready()
returns boolean language sql stable as $$ select true $$;

-- Orders belong to a signed-in customer, and the database sets the price
alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders enable row level security;

create or replace function public.orex_prepare_order()
returns trigger language plpgsql security definer set search_path = public
as $$
declare p numeric;
begin
  select price into p from public.products where id = new.product_id and is_active;
  if p is null then raise exception 'This product is not available'; end if;
  new.user_id := auth.uid();
  new.order_status := 'Pending';
  new.payment_method := 'COD';
  new := jsonb_populate_record(new, (
    select coalesce(jsonb_object_agg(column_name,
             case column_name when 'unit_price' then p else p * new.quantity end), '{}'::jsonb)
    from information_schema.columns
    where table_schema = 'public' and table_name = 'orders'
      and column_name in ('unit_price', 'total_amount') and is_generated = 'NEVER'));
  return new;
end $$;

drop trigger if exists orex_prepare_order on public.orders;
create trigger orex_prepare_order before insert on public.orders
  for each row execute function public.orex_prepare_order();

-- Editable website text
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
-- Permissions. Old rules are replaced, so a signed-in customer can never edit prices or read other people's orders.
do $$ declare t text; r record; begin
  foreach t in array array['orders','products','site_content','business_enquiries','campaigns'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I enable row level security', t);
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', r.policyname, t);
    end loop;
  end loop;
  if to_regclass('public.business_enquiries') is not null then
    create policy "orex admin reads enquiries" on public.business_enquiries for select to authenticated
      using (public.is_orex_admin());
    grant select on public.business_enquiries to authenticated;
  end if;
end $$;

create policy "orex customers create own orders" on public.orders for insert to authenticated
  with check (user_id = auth.uid() and quantity >= 50
    and length(trim(shop_name)) > 0 and length(trim(phone_number)) >= 7 and length(trim(shop_address)) > 0);
create policy "orex read own or admin" on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_orex_admin());
create policy "orex admin update orders" on public.orders for update to authenticated
  using (public.is_orex_admin()) with check (public.is_orex_admin());

drop policy if exists "orex own or admin" on public.orex_customers;
create policy "orex own or admin" on public.orex_customers for select to authenticated
  using (id = auth.uid() or public.is_orex_admin());

drop policy if exists "orex admin reads logins" on public.orex_logins;
create policy "orex admin reads logins" on public.orex_logins for select to authenticated
  using (public.is_orex_admin());

drop policy if exists "orex read products" on public.products;
create policy "orex read products" on public.products for select to anon, authenticated
  using (is_active or public.is_orex_admin());
drop policy if exists "orex admin products" on public.products;
create policy "orex admin products" on public.products for all to authenticated
  using (public.is_orex_admin()) with check (public.is_orex_admin());

drop policy if exists "orex read content" on public.site_content;
create policy "orex read content" on public.site_content for select to anon, authenticated
  using (key like 'public_%');
drop policy if exists "orex admin content" on public.site_content;
create policy "orex admin content" on public.site_content for all to authenticated
  using (public.is_orex_admin()) with check (public.is_orex_admin());

grant usage on schema public to anon, authenticated;
grant select on public.orex_customers, public.orex_logins to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select on public.products, public.site_content to anon, authenticated;
grant insert, update on public.products, public.site_content to authenticated;
grant execute on function public.orex_ready(), public.is_orex_admin() to anon, authenticated;
grant execute on function public.orex_record_login() to authenticated;

notify pgrst, 'reload schema';
