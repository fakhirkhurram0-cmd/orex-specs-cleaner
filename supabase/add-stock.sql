-- Adds stock counting for the admin "Manage Stock" screen.
-- Run once in the Supabase SQL Editor. It is safe to run again.
alter table public.products
  add column if not exists stock integer not null default 0 check (stock >= 0);
