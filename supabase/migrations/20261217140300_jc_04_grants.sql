-- This database does not grant new public tables to the API roles automatically.
-- Row level security still decides which rows each role can see or change.
do $$ declare t text; begin
  foreach t in array array['jc_staff','jc_categories','jc_products','jc_product_variants','jc_product_images','jc_banners','jc_customers','jc_wishlists','jc_orders','jc_order_items','jc_settings',
    'jc_stock_movements','jc_suppliers','jc_purchases','jc_purchase_items','jc_stock_counts','jc_stock_count_items','jc_cash_sessions','jc_employees','jc_attendance'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  foreach t in array array['jc_categories','jc_products','jc_product_variants','jc_product_images','jc_banners','jc_settings'] loop
    execute format('grant select on public.%I to anon', t);
  end loop;
end $$;
grant usage on sequence public.jc_order_number_seq to authenticated;
grant execute on function public.jc_current_staff_role() to anon, authenticated;
grant execute on function public.jc_is_staff() to anon, authenticated;
