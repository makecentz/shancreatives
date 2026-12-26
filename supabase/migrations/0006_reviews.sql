-- Customer reviews shown on the storefront, added and removed by staff in
-- Admin -> Reviews. Anyone can read published reviews; only staff with
-- content.manage can add, change or delete them.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  customer_location text check (customer_location is null or char_length(customer_location) <= 80),
  rating smallint not null check (rating between 1 and 5),
  title text check (title is null or char_length(title) <= 120),
  body text not null check (char_length(body) between 1 and 2000),
  product_id uuid references public.products(id) on delete set null,
  is_published boolean not null default true,
  reviewed_on date not null default current_date,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists reviews_published_idx on public.reviews (is_published, reviewed_on desc);
create index if not exists reviews_product_idx on public.reviews (product_id);

alter table public.reviews enable row level security;
drop policy if exists reviews_public_read on public.reviews;
drop policy if exists reviews_write on public.reviews;
create policy reviews_public_read on public.reviews for select using (is_published or public.has_permission('content.manage'));
create policy reviews_write on public.reviews for all using (public.has_permission('content.manage')) with check (public.has_permission('content.manage'));
