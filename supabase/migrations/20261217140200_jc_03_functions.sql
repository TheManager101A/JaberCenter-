-- Store, POS and back-office functions for Jaber Center (jc_ prefix).

create or replace function public.jc_place_order(
  p_name text, p_phone text, p_city text, p_address text, p_note text, p_items jsonb
) returns table (order_number bigint, order_total numeric)
language plpgsql security definer set search_path = public
as $$
declare
  v_order uuid; v_sub numeric := 0; v_fee numeric := 0; v_item jsonb; v_var record; v_qty int; v_num bigint;
begin
  if p_name is null or char_length(btrim(p_name)) not between 2 and 80 then raise exception 'invalid_name'; end if;
  if p_phone is null or btrim(p_phone) !~ '^[0-9+ ()-]{7,20}$' then raise exception 'invalid_phone'; end if;
  if p_city is null or char_length(btrim(p_city)) not between 2 and 60 then raise exception 'invalid_city'; end if;
  if p_address is null or char_length(btrim(p_address)) not between 3 and 250 then raise exception 'invalid_address'; end if;
  if p_note is not null and char_length(p_note) > 500 then raise exception 'invalid_note'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'invalid_items'; end if;

  select coalesce((value #>> '{}')::numeric, 0) into v_fee from jc_settings where key = 'delivery_fee';
  v_fee := coalesce(v_fee, 0);

  insert into jc_orders (customer_name, customer_phone, city, address, note, channel, payment_method, status)
  values (btrim(p_name), btrim(p_phone), btrim(p_city), btrim(p_address), nullif(btrim(coalesce(p_note,'')), ''), 'online', 'cod', 'new')
  returning id, number into v_order, v_num;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'qty')::int;
    if v_qty is null or v_qty not between 1 and 20 then raise exception 'invalid_qty'; end if;
    select v.id, v.size, v.color, v.price, v.sale_price, v.cost_avg, v.stock, p.name_ar into v_var
      from jc_product_variants v join jc_products p on p.id = v.product_id
     where v.id = (v_item->>'variant_id')::uuid and v.active and p.status = 'published'
       for update of v;
    if not found then raise exception 'variant_unavailable'; end if;
    if v_var.stock < v_qty then raise exception 'out_of_stock:%', v_var.name_ar; end if;
    insert into jc_order_items (order_id, variant_id, product_name, size, color, qty, unit_price, cost_at_sale)
    values (v_order, v_var.id, v_var.name_ar, v_var.size, v_var.color, v_qty, coalesce(v_var.sale_price, v_var.price), v_var.cost_avg);
    update jc_product_variants set stock = stock - v_qty where id = v_var.id;
    v_sub := v_sub + coalesce(v_var.sale_price, v_var.price) * v_qty;
  end loop;

  update jc_orders set subtotal = v_sub, delivery_fee = v_fee, total = v_sub + v_fee where id = v_order;
  return query select v_num, v_sub + v_fee;
end;
$$;

create or replace function public.jc_mark_password_changed() returns void
language sql security definer set search_path = public as $$
  update public.jc_staff set must_change_password = false where auth_user_id = auth.uid();
$$;

create or replace function public.jc_set_order_status(p_order uuid, p_status jc_order_status)
returns void language plpgsql security definer set search_path = public
as $$
declare v_old jc_order_status;
begin
  if jc_current_staff_role() not in ('owner','accountant') then raise exception 'forbidden'; end if;
  select status into v_old from jc_orders where id = p_order for update;
  if not found then raise exception 'not_found'; end if;
  if v_old = p_status then return; end if;
  if p_status in ('cancelled','returned') and v_old not in ('cancelled','returned') then
    update jc_product_variants v set stock = v.stock + i.qty from jc_order_items i where i.order_id = p_order and i.variant_id = v.id;
  elsif v_old in ('cancelled','returned') and p_status not in ('cancelled','returned') then
    if exists (select 1 from jc_order_items i join jc_product_variants v on v.id = i.variant_id where i.order_id = p_order and v.stock < i.qty) then
      raise exception 'out_of_stock';
    end if;
    update jc_product_variants v set stock = v.stock - i.qty from jc_order_items i where i.order_id = p_order and i.variant_id = v.id;
  end if;
  update jc_orders set status = p_status, updated_at = now() where id = p_order;
end;
$$;

create or replace function public.jc_pos_sale(p_items jsonb, p_payment jc_payment_method, p_discount numeric default 0)
returns table (order_number bigint, order_total numeric)
language plpgsql security definer set search_path = public
as $$
declare v_staff uuid; v_order uuid; v_num bigint; v_sub numeric := 0; v_item jsonb; v_var record; v_qty int;
begin
  select id into v_staff from jc_staff where auth_user_id = auth.uid() and active and role in ('owner','cashier');
  if v_staff is null then raise exception 'forbidden'; end if;
  if p_payment not in ('cash','card') then raise exception 'invalid_payment'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'invalid_items'; end if;
  if coalesce(p_discount,0) < 0 then raise exception 'invalid_discount'; end if;

  insert into jc_orders (channel, status, customer_name, customer_phone, payment_method, created_by)
  values ('pos', 'delivered', 'بيع مباشر', '-', p_payment, v_staff)
  returning id, number into v_order, v_num;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'qty')::int;
    if v_qty is null or v_qty not between 1 and 100 then raise exception 'invalid_qty'; end if;
    select v.id, v.size, v.color, v.price, v.sale_price, v.cost_avg, v.stock, p.name_ar into v_var
      from jc_product_variants v join jc_products p on p.id = v.product_id
     where v.id = (v_item->>'variant_id')::uuid and v.active
       for update of v;
    if not found then raise exception 'variant_unavailable'; end if;
    if v_var.stock < v_qty then raise exception 'out_of_stock:%', v_var.name_ar; end if;
    insert into jc_order_items (order_id, variant_id, product_name, size, color, qty, unit_price, cost_at_sale)
    values (v_order, v_var.id, v_var.name_ar, v_var.size, v_var.color, v_qty, coalesce(v_var.sale_price, v_var.price), v_var.cost_avg);
    update jc_product_variants set stock = stock - v_qty where id = v_var.id;
    v_sub := v_sub + coalesce(v_var.sale_price, v_var.price) * v_qty;
  end loop;

  if p_discount > v_sub then raise exception 'invalid_discount'; end if;
  update jc_orders set subtotal = v_sub, discount = coalesce(p_discount,0), total = v_sub - coalesce(p_discount,0) where id = v_order;
  return query select v_num, v_sub - coalesce(p_discount,0);
end;
$$;

create or replace function public.jc_ensure_customer() returns void
language plpgsql security definer set search_path = public as $$
declare u record;
begin
  if auth.uid() is null then return; end if;
  select email, raw_user_meta_data from auth.users where id = auth.uid() into u;
  insert into jc_customers (auth_user_id, full_name, phone, email)
  values (auth.uid(), coalesce(nullif(u.raw_user_meta_data->>'full_name',''), split_part(u.email,'@',1)), coalesce(u.raw_user_meta_data->>'phone',''), u.email)
  on conflict (auth_user_id) do nothing;
end $$;

create or replace function public.jc_track_order(p_number bigint, p_phone text)
returns table (status jc_order_status, total numeric, created_at timestamptz)
language sql security definer set search_path = public as $$
  select o.status, o.total, o.created_at from jc_orders o
  where o.number = p_number and regexp_replace(o.customer_phone,'[^0-9]','','g') = regexp_replace(p_phone,'[^0-9]','','g')
    and length(regexp_replace(p_phone,'[^0-9]','','g')) >= 7 and o.channel = 'online';
$$;

create or replace function public.jc_receive_purchase(p_supplier uuid, p_note text, p_items jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_staff uuid; v_p uuid; v_num bigint; it jsonb; v record; q int; c numeric; v_total numeric := 0;
begin
  if not jc_is_manager() then raise exception 'forbidden'; end if;
  select id into v_staff from jc_staff where auth_user_id = auth.uid();
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'invalid_items'; end if;
  insert into jc_purchases (supplier_id, note, created_by) values (p_supplier, nullif(p_note,''), v_staff) returning id, number into v_p, v_num;
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::int; c := (it->>'unit_cost')::numeric;
    if q is null or q <= 0 or c is null or c < 0 then raise exception 'invalid_item'; end if;
    select id, stock, cost_avg into v from jc_product_variants where id = (it->>'variant_id')::uuid for update;
    if not found then raise exception 'variant_unavailable'; end if;
    update jc_product_variants set
      cost_avg = case when stock + q > 0 then round(((greatest(stock,0) * cost_avg) + (q * c)) / (greatest(stock,0) + q), 2) else c end,
      stock = stock + q
    where id = v.id;
    insert into jc_purchase_items (purchase_id, variant_id, qty, unit_cost) values (v_p, v.id, q, c);
    insert into jc_stock_movements (variant_id, delta, reason, ref, created_by) values (v.id, q, 'purchase', 'P'||v_num, v_staff);
    v_total := v_total + q*c;
  end loop;
  update jc_purchases set total = v_total where id = v_p;
  return v_num;
end $$;

create or replace function public.jc_start_stock_count(p_note text, p_category uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_staff uuid; v_id uuid;
begin
  if not jc_is_manager() then raise exception 'forbidden'; end if;
  if exists (select 1 from jc_stock_counts where status='open') then raise exception 'count_already_open'; end if;
  select id into v_staff from jc_staff where auth_user_id = auth.uid();
  insert into jc_stock_counts (note, created_by) values (nullif(p_note,''), v_staff) returning id into v_id;
  insert into jc_stock_count_items (count_id, variant_id, expected)
    select v_id, v.id, v.stock from jc_product_variants v join jc_products p on p.id = v.product_id
    where v.active and (p_category is null or p.category_id = p_category);
  return v_id;
end $$;

create or replace function public.jc_save_count_line(p_count uuid, p_variant uuid, p_counted integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not jc_is_manager() then raise exception 'forbidden'; end if;
  if p_counted is not null and p_counted < 0 then raise exception 'invalid_qty'; end if;
  update jc_stock_count_items i set counted = p_counted
   from jc_stock_counts c where c.id = i.count_id and c.status = 'open' and i.count_id = p_count and i.variant_id = p_variant;
end $$;

create or replace function public.jc_close_stock_count(p_count uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare v_staff uuid; r record; n int := 0; v_num bigint;
begin
  if not jc_is_manager() then raise exception 'forbidden'; end if;
  select id into v_staff from jc_staff where auth_user_id = auth.uid();
  select number into v_num from jc_stock_counts where id = p_count and status='open' for update;
  if not found then raise exception 'not_open'; end if;
  for r in select i.variant_id, i.counted, v.stock from jc_stock_count_items i join jc_product_variants v on v.id = i.variant_id
           where i.count_id = p_count and i.counted is not null loop
    if r.counted <> r.stock then
      insert into jc_stock_movements (variant_id, delta, reason, ref, created_by) values (r.variant_id, r.counted - r.stock, 'count', 'C'||v_num, v_staff);
      update jc_product_variants set stock = r.counted where id = r.variant_id;
      n := n + 1;
    end if;
  end loop;
  update jc_stock_counts set status='closed', closed_at=now() where id = p_count;
  return n;
end $$;

create or replace function public.jc_open_cash_session(p_opening numeric) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_staff uuid; v_id uuid;
begin
  select id into v_staff from jc_staff where auth_user_id = auth.uid() and active and role in ('owner','cashier');
  if v_staff is null then raise exception 'forbidden'; end if;
  if coalesce(p_opening,0) < 0 then raise exception 'invalid_amount'; end if;
  insert into jc_cash_sessions (staff_id, opening_cash) values (v_staff, coalesce(p_opening,0)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.jc_close_cash_session(p_counted numeric, p_note text) returns table (expected numeric, counted numeric, diff numeric)
language plpgsql security definer set search_path = public as $$
declare v_staff uuid; s record; v_cash numeric; v_exp numeric;
begin
  select id into v_staff from jc_staff where auth_user_id = auth.uid() and active and role in ('owner','cashier');
  if v_staff is null then raise exception 'forbidden'; end if;
  if p_counted is null or p_counted < 0 then raise exception 'invalid_amount'; end if;
  select * into s from jc_cash_sessions where staff_id = v_staff and closed_at is null for update;
  if not found then raise exception 'no_open_session'; end if;
  select coalesce(sum(total),0) into v_cash from jc_orders
   where channel='pos' and payment_method='cash' and created_by = v_staff and created_at >= s.opened_at and status <> 'cancelled';
  v_exp := s.opening_cash + v_cash;
  update jc_cash_sessions set closed_at = now(), counted_cash = p_counted, expected_cash = v_exp, note = nullif(p_note,'') where id = s.id;
  return query select v_exp, p_counted, p_counted - v_exp;
end $$;

create or replace function public.jc_my_cash_status() returns table (session_id uuid, opened_at timestamptz, opening_cash numeric, cash_sales numeric)
language sql security definer set search_path = public as $$
  select s.id, s.opened_at, s.opening_cash,
    coalesce((select sum(o.total) from jc_orders o where o.channel='pos' and o.payment_method='cash' and o.created_by = s.staff_id and o.created_at >= s.opened_at and o.status <> 'cancelled'),0)
  from jc_cash_sessions s join jc_staff st on st.id = s.staff_id
  where st.auth_user_id = auth.uid() and s.closed_at is null
$$;

create or replace function public.jc_pos_sale_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if new.channel = 'pos' and not exists (select 1 from jc_cash_sessions where staff_id = new.created_by and closed_at is null) then
    raise exception 'no_open_session';
  end if;
  return new;
end $$;
create trigger jc_orders_pos_requires_session before insert on public.jc_orders for each row execute function public.jc_pos_sale_guard();

create or replace function public.jc_place_order_link() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is null and auth.uid() is not null then
    select id into new.customer_id from jc_customers where auth_user_id = auth.uid();
  end if;
  return new;
end $$;
create trigger jc_orders_link_customer before insert on public.jc_orders for each row execute function public.jc_place_order_link();

-- Staff accounts. Logins are shared with the other systems in this database,
-- so each JC staff email must not already be used there.
create or replace function public.jc_create_staff(p_email text, p_name text, p_role jc_staff_role, p_password text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid := gen_random_uuid(); e text := lower(btrim(p_email));
begin
  if jc_current_staff_role() <> 'owner' then raise exception 'forbidden'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  if char_length(p_password) < 8 then raise exception 'weak_password'; end if;
  if exists (select 1 from auth.users where email = e) then raise exception 'email_exists'; end if;
  insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token)
  values ('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',e,crypt(p_password,gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
  insert into auth.identities (id,user_id,provider_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
  values (gen_random_uuid(),uid,uid::text,jsonb_build_object('sub',uid::text,'email',e,'email_verified',true),'email',now(),now(),now());
  insert into jc_staff (auth_user_id,email,full_name,role,must_change_password) values (uid,e,btrim(p_name),p_role,true);
  return uid;
end $$;

create or replace function public.jc_reset_staff_password(p_staff uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid;
begin
  if jc_current_staff_role() <> 'owner' then raise exception 'forbidden'; end if;
  if char_length(p_password) < 8 then raise exception 'weak_password'; end if;
  select auth_user_id into uid from jc_staff where id = p_staff;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = uid;
  update jc_staff set must_change_password = true where id = p_staff;
end $$;

create or replace function public.jc_update_staff_email(p_staff uuid, p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid; e text := lower(btrim(p_email));
begin
  if jc_current_staff_role() <> 'owner' then raise exception 'forbidden'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  select auth_user_id into uid from jc_staff where id = p_staff;
  update auth.users set email = e, updated_at = now() where id = uid;
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', e) where user_id = uid and provider='email';
  update jc_staff set email = e where id = p_staff;
end $$;

-- grants
revoke all on function public.jc_place_order(text,text,text,text,text,jsonb) from public;
grant execute on function public.jc_place_order(text,text,text,text,text,jsonb) to anon, authenticated;
revoke all on function public.jc_track_order(bigint, text) from public;
grant execute on function public.jc_track_order(bigint, text) to anon, authenticated;
do $$ declare f text; begin
  foreach f in array array[
    'jc_mark_password_changed()','jc_set_order_status(uuid,jc_order_status)','jc_pos_sale(jsonb,jc_payment_method,numeric)','jc_ensure_customer()',
    'jc_receive_purchase(uuid,text,jsonb)','jc_start_stock_count(text,uuid)','jc_save_count_line(uuid,uuid,integer)','jc_close_stock_count(uuid)',
    'jc_open_cash_session(numeric)','jc_close_cash_session(numeric,text)','jc_my_cash_status()',
    'jc_create_staff(text,text,jc_staff_role,text)','jc_reset_staff_password(uuid,text)','jc_update_staff_email(uuid,text)','jc_is_manager()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public.jc_pos_sale_guard() from public, anon, authenticated;
revoke all on function public.jc_place_order_link() from public, anon, authenticated;
