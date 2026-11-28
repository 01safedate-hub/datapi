-- All-in pricing for imported products, category tiers, and sourcing links.

-- ---- Category tiers ------------------------------------------------------------------
alter table public.categories add column if not exists parent text references public.categories (slug);
grant select (parent) on public.categories to anon, authenticated;

insert into public.categories (slug, name, description, sort, parent) values
  ('men', 'Men', 'Men''s clothing, shoes and accessories.', 41, 'fashion'),
  ('men-tshirts', 'T-Shirts & Polos', 'Men''s T-shirts, polos and vests.', 1, 'men'),
  ('men-shirts', 'Shirts', 'Men''s casual and formal shirts.', 2, 'men'),
  ('men-trousers', 'Trousers & Jeans', 'Men''s jeans, chinos, joggers and cargo trousers.', 3, 'men'),
  ('men-shorts', 'Shorts', 'Men''s casual, cargo and sports shorts.', 4, 'men'),
  ('men-hoodies', 'Hoodies & Sweatshirts', 'Men''s hoodies, sweatshirts and pullovers.', 5, 'men'),
  ('men-jackets', 'Jackets & Coats', 'Men''s jackets, bombers and coats.', 6, 'men'),
  ('men-tracksuits', 'Tracksuits & Sets', 'Men''s tracksuits, co-ord and two-piece sets.', 7, 'men'),
  ('men-suits', 'Suits & Blazers', 'Men''s suits, blazers and waistcoats.', 8, 'men'),
  ('men-traditional', 'Kaftans & Native Wear', 'Men''s kaftans, agbada-style and senator wear.', 9, 'men'),
  ('men-underwear', 'Underwear & Socks', 'Men''s boxers, briefs, vests and socks.', 10, 'men')
on conflict (slug) do update set name = excluded.name, description = excluded.description, parent = excluded.parent;

-- ---- Sourcing details (staff only: no column grants to anon/authenticated) -----------
alter table public.products
  add column if not exists source_url text,
  add column if not exists supplier_name text,
  add column if not exists supplier_moq integer;

-- Fill the supplier link from the external id when an import doesn't send one.
create or replace function private.fill_source_url() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.source = 'imported' and new.source_url is null and new.external_id is not null then
    new.source_url := case
      when new.external_id like '1688:%' then 'https://detail.1688.com/offer/' || split_part(new.external_id, ':', 2) || '.html'
      when new.external_id ~ '^alibaba:\d+$' then 'https://www.alibaba.com/product-detail/_' || split_part(new.external_id, ':', 2) || '.html'
      else null end;
  end if;
  return new;
end $$;
drop trigger if exists products_fill_source_url on public.products;
create trigger products_fill_source_url before insert or update of external_id, source_url on public.products
  for each row execute function private.fill_source_url();

-- ---- All-in import pricing -------------------------------------------------------------
-- price = ceil_to_₦50( supplier ¥ × ngn_per_cny × (1 + category markup) + air freight + local delivery )
-- Keep in step with importedPriceKobo() in lib/pricing.ts.
insert into public.settings (key, value) values ('import_pricing', jsonb_build_object(
  'ngn_per_cny', 300,
  'local_delivery_kobo', 150000,
  'air_rate_per_kg_kobo', 1100000,
  'clearance_per_kg_kobo', 150000,
  'volumetric_divisor', 6000,
  'min_chargeable_kg', 0.5,
  'default_markup', 0.2,
  'round_to_kobo', 5000
)) on conflict (key) do update set value = excluded.value, updated_at = now();

-- Nearest markup up the category tree, else the default.
create or replace function public.import_markup(cat text) returns numeric
language sql stable set search_path = '' as $$
  with recursive up as (
    select slug, parent, markup_pct, 0 as depth from public.categories where slug = cat
    union all
    select c.slug, c.parent, c.markup_pct, up.depth + 1 from public.categories c join up on c.slug = up.parent where up.depth < 6
  )
  select coalesce(
    (select markup_pct / 100.0 from up where markup_pct is not null order by depth limit 1),
    (select (value ->> 'default_markup')::numeric from public.settings where key = 'import_pricing'),
    0.2)
$$;

create or replace function public.imported_price_kobo(fen bigint, cat text, weight_g integer, dims integer[]) returns bigint
language plpgsql stable set search_path = '' as $$
declare
  s jsonb;
  vol_kg numeric;
  kg numeric;
  step numeric;
begin
  if fen is null then return null; end if;
  select value into s from public.settings where key = 'import_pricing';
  vol_kg := coalesce(dims[1], 0) * coalesce(dims[2], 0) * coalesce(dims[3], 0) / (s ->> 'volumetric_divisor')::numeric;
  kg := greatest((s ->> 'min_chargeable_kg')::numeric, ceil(greatest(coalesce(weight_g, 0) / 1000.0, vol_kg) * 2) / 2);
  step := (s ->> 'round_to_kobo')::numeric;
  return (ceil((
      fen * (s ->> 'ngn_per_cny')::numeric * (1 + public.import_markup(cat))
    + kg * ((s ->> 'air_rate_per_kg_kobo')::numeric + (s ->> 'clearance_per_kg_kobo')::numeric)
    + (s ->> 'local_delivery_kobo')::numeric
  ) / step) * step)::bigint;
end $$;

create or replace function private.price_imported_product() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.source = 'imported' and new.supplier_price_fen is not null then
    new.price_kobo := public.imported_price_kobo(new.supplier_price_fen, new.category, new.est_weight_g, new.dims_cm);
  end if;
  return new;
end $$;
drop trigger if exists products_price_imported on public.products;
create trigger products_price_imported before insert or update of supplier_price_fen, category, est_weight_g, dims_cm, source
  on public.products for each row execute function private.price_imported_product();

create or replace function private.price_imported_variant() returns trigger
language plpgsql set search_path = '' as $$
declare p record;
begin
  select source, category, est_weight_g, dims_cm into p from public.products where id = new.product_id;
  if p.source = 'imported' and new.supplier_price_fen is not null then
    new.price_kobo := public.imported_price_kobo(new.supplier_price_fen, p.category, p.est_weight_g, p.dims_cm);
  end if;
  return new;
end $$;
drop trigger if exists variants_price_imported on public.product_variants;
create trigger variants_price_imported before insert or update of supplier_price_fen, product_id
  on public.product_variants for each row execute function private.price_imported_variant();

-- A product's weight or category change re-prices its variants.
create or replace function private.reprice_product_variants() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.source = 'imported' then
    update public.product_variants set supplier_price_fen = supplier_price_fen where product_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists products_reprice_variants on public.products;
create trigger products_reprice_variants after update of category, est_weight_g, dims_cm on public.products
  for each row execute function private.reprice_product_variants();

-- Re-price every import after changing settings.import_pricing (staff/service only).
create or replace function public.reprice_imports() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.products set supplier_price_fen = supplier_price_fen where source = 'imported' and supplier_price_fen is not null;
  get diagnostics n = row_count;
  update public.product_variants v set supplier_price_fen = v.supplier_price_fen
    from public.products p where p.id = v.product_id and p.source = 'imported';
  return n;
end $$;
revoke execute on function public.reprice_imports() from public, anon, authenticated;

select public.reprice_imports();
