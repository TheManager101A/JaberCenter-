-- Row level security for every jc_ table.
do $$ declare t text; begin
  foreach t in array array['jc_staff','jc_categories','jc_products','jc_product_variants','jc_product_images','jc_banners','jc_customers','jc_wishlists','jc_orders','jc_order_items','jc_settings',
    'jc_stock_movements','jc_suppliers','jc_purchases','jc_purchase_items','jc_stock_counts','jc_stock_count_items','jc_cash_sessions','jc_employees','jc_attendance'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "jc staff read own row" on public.jc_staff for select using (auth_user_id = auth.uid() or public.jc_current_staff_role() = 'owner');
create policy "jc owner manages staff" on public.jc_staff for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc public reads active categories" on public.jc_categories for select using (active or public.jc_is_staff());
create policy "jc owner manages categories" on public.jc_categories for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc public reads published products" on public.jc_products for select using (status = 'published' or public.jc_is_staff());
create policy "jc owner manages products" on public.jc_products for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc public reads active variants" on public.jc_product_variants for select using (active or public.jc_is_staff());
create policy "jc owner manages variants" on public.jc_product_variants for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc public reads images" on public.jc_product_images for select using (true);
create policy "jc owner manages images" on public.jc_product_images for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc public reads active banners" on public.jc_banners for select using (active or public.jc_is_staff());
create policy "jc owner manages banners" on public.jc_banners for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc customer reads own profile" on public.jc_customers for select using (auth_user_id = auth.uid() or public.jc_current_staff_role() in ('owner','accountant'));
create policy "jc customer updates own profile" on public.jc_customers for update using (auth_user_id = auth.uid());
create policy "jc customer manages own wishlist" on public.jc_wishlists for all
  using (customer_id in (select id from public.jc_customers where auth_user_id = auth.uid()))
  with check (customer_id in (select id from public.jc_customers where auth_user_id = auth.uid()));

create policy "jc customer reads own orders" on public.jc_orders for select using (
  customer_id in (select id from public.jc_customers where auth_user_id = auth.uid())
  or public.jc_current_staff_role() in ('owner','accountant'));
create policy "jc owner and accountant update orders" on public.jc_orders for update
  using (public.jc_current_staff_role() in ('owner','accountant'))
  with check (public.jc_current_staff_role() in ('owner','accountant'));
create policy "jc customer reads own order items" on public.jc_order_items for select using (
  order_id in (select id from public.jc_orders where customer_id in (select id from public.jc_customers where auth_user_id = auth.uid()))
  or public.jc_current_staff_role() in ('owner','accountant'));

create policy "jc owner and accountant read settings" on public.jc_settings for select using (public.jc_current_staff_role() in ('owner', 'accountant'));
create policy "jc public reads store settings" on public.jc_settings for select using (key in ('delivery_fee','whatsapp','store_phone','privacy_policy','refund_policy','free_delivery_over'));
create policy "jc owner manages settings" on public.jc_settings for all using (public.jc_current_staff_role() = 'owner') with check (public.jc_current_staff_role() = 'owner');

create policy "jc managers manage suppliers" on public.jc_suppliers for all using (public.jc_is_manager()) with check (public.jc_is_manager());
create policy "jc managers read purchases" on public.jc_purchases for select using (public.jc_is_manager());
create policy "jc managers read purchase items" on public.jc_purchase_items for select using (public.jc_is_manager());
create policy "jc managers read movements" on public.jc_stock_movements for select using (public.jc_is_manager());
create policy "jc managers read counts" on public.jc_stock_counts for select using (public.jc_is_manager());
create policy "jc managers read count items" on public.jc_stock_count_items for select using (public.jc_is_manager());
create policy "jc managers edit count items" on public.jc_stock_count_items for update using (public.jc_is_manager()) with check (public.jc_is_manager());
create policy "jc managers manage employees" on public.jc_employees for all using (public.jc_is_manager()) with check (public.jc_is_manager());
create policy "jc managers manage attendance" on public.jc_attendance for all using (public.jc_is_manager()) with check (public.jc_is_manager());
create policy "jc own or manager read sessions" on public.jc_cash_sessions for select using (
  public.jc_is_manager() or staff_id in (select id from public.jc_staff where auth_user_id = auth.uid()));

-- product images bucket (separate from other stores' buckets)
insert into storage.buckets (id, name, public) values ('jc-products','jc-products', true) on conflict (id) do nothing;
create policy "jc owner uploads product images" on storage.objects for insert with check (bucket_id = 'jc-products' and public.jc_current_staff_role() = 'owner');
create policy "jc owner deletes product images" on storage.objects for delete using (bucket_id = 'jc-products' and public.jc_current_staff_role() = 'owner');

-- settings + store categories
insert into public.jc_settings (key, value) values
  ('delivery_fee', '0'::jsonb),
  ('whatsapp', '"972569000019"'),
  ('store_phone', '"0569000019"'),
  ('privacy_policy', '""'),
  ('refund_policy', '""')
on conflict (key) do nothing;

insert into public.jc_categories (name_ar, name_en, slug, sort) values
  ('قمصان', 'Shirts', 'shirts', 1),
  ('بلايز وكنزات', 'Knitwear', 'knitwear', 2),
  ('جاكيتات', 'Jackets', 'jackets', 3),
  ('بناطيل', 'Trousers', 'trousers', 4),
  ('بدلات', 'Suits', 'suits', 5),
  ('ماركة JC', 'JC Label', 'jc', 6)
on conflict (slug) do nothing;
