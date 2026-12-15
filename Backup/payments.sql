-- ════════════════════════════════════════════════════════════════════════
-- FINASTO — PAYMENTS (Midtrans)
-- ════════════════════════════════════════════════════════════════════════
--
-- What this adds
--   1. public.payments: one row per payment ATTEMPT (Midtrans never lets
--      an order_id be reused, so a retry after a failed or expired payment
--      needs a new provider_order_id).
--   2. apply_midtrans_notification(): the ONLY way a gateway payment
--      changes an order. It runs in one transaction, ignores repeats,
--      compares the amount with the stored order total, and calls the
--      existing confirm_order_payment() (so commission triggers still run).
--   3. A trigger that reduces shop stock once, when an order becomes paid
--      (manual or gateway).
--   4. A trigger that sends every admin a "New paid order" notification.
--
-- Safety rules built in
--   * Guests, affiliates and stockists can read or write NOTHING here. Only
--     admins can read; only the server (service role) can write.
--   * Money is never trusted from the browser or the notification: the
--     amount must equal the amount saved when the payment was created AND
--     the order total. Any mismatch marks the payment "review" and the
--     order stays unpaid.
--   * A notification or stock problem never blocks the payment itself.
--
-- Idempotent. Runs as ONE transaction.
-- ════════════════════════════════════════════════════════════════════════

begin;

-- ────────────────────────────────────────────────────────────────────────
-- 0) Pre-flight checks
-- ────────────────────────────────────────────────────────────────────────
do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'public.is_admin() is missing.';
  end if;
  if to_regprocedure('public.touch_updated_at()') is null then
    raise exception 'public.touch_updated_at() is missing.';
  end if;
  if to_regprocedure('public.confirm_order_payment(uuid,text)') is null then
    raise exception 'public.confirm_order_payment(uuid,text) is missing.';
  end if;
  if to_regclass('public.orders') is null
     or to_regclass('public.order_items') is null
     or to_regclass('public.product_variants') is null
     or to_regclass('public.admin_users') is null
     or to_regclass('public.notifications') is null then
    raise exception 'orders, order_items, product_variants, admin_users and notifications must exist first.';
  end if;
end $$;


-- ────────────────────────────────────────────────────────────────────────
-- 1) payments table
-- ────────────────────────────────────────────────────────────────────────
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders(id) on delete restrict,

  provider            text not null default 'midtrans' check (provider in ('midtrans')),

  -- The order_id we send to Midtrans, e.g. FIN-20261203-AB12CD34-1.
  -- Unique: the webhook finds the payment (and so the order) from it.
  provider_order_id   text not null unique,

  snap_token          text,
  redirect_url        text,

  -- Midtrans only accepts IDR, in whole rupiah.
  currency            text not null default 'IDR' check (currency = 'IDR'),
  gross_amount        bigint not null check (gross_amount > 0),

  -- review = something did not add up (amount mismatch, order already paid
  -- another way). The order stays unpaid until an admin looks at it.
  status              text not null default 'pending'
                        check (status in ('pending','paid','failed','expired',
                                          'cancelled','refunded','review')),
  review_reason       text,

  payment_type        text,
  transaction_id      text,
  raw_notification    jsonb,

  paid_at             timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists payments_order_id_idx on public.payments (order_id);
create index if not exists payments_status_idx   on public.payments (status);
create unique index if not exists payments_transaction_id_key
  on public.payments (transaction_id) where transaction_id is not null;

drop trigger if exists payments_touch_updated_at on public.payments;
create trigger payments_touch_updated_at
  before update on public.payments
  for each row execute function public.touch_updated_at();


-- ────────────────────────────────────────────────────────────────────────
-- 2) Row Level Security: admin read only. No other policy exists, so
--    guests, affiliates and stockists see nothing, and every write comes
--    from the server's service-role key (which bypasses RLS).
-- ────────────────────────────────────────────────────────────────────────
alter table public.payments enable row level security;

drop policy if exists "admin reads payments" on public.payments;
create policy "admin reads payments"
  on public.payments for select
  using (public.is_admin());


-- ────────────────────────────────────────────────────────────────────────
-- 3) apply_midtrans_notification()
--    Called by the webhook AFTER it verified the signature and re-checked
--    the status with Midtrans. Returns what happened:
--      'paid' | 'already_paid' | 'updated' | 'review'
-- ────────────────────────────────────────────────────────────────────────
create or replace function public.apply_midtrans_notification(
  p_provider_order_id text,
  p_status            text,      -- our status words, mapped in the app
  p_gross_amount      numeric,   -- the amount Midtrans reports
  p_transaction_id    text,
  p_payment_type      text,
  p_raw               jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.payments%rowtype;
  o public.orders%rowtype;
  v_reason text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Not authorized';
  end if;

  if p_status not in ('pending','paid','failed','expired','cancelled','refunded') then
    raise exception 'Unknown payment status: %', p_status;
  end if;

  -- Lock this payment so two notifications cannot run at the same time.
  select * into p from public.payments
  where provider_order_id = p_provider_order_id
  for update;

  if not found then
    raise exception 'Unknown payment: %', p_provider_order_id;
  end if;

  -- Already paid: a repeat notification changes nothing. The only later
  -- change we record is a refund.
  if p.status = 'paid' then
    if p_status = 'refunded' then
      update public.payments
      set status = 'refunded', raw_notification = p_raw
      where id = p.id;
      return 'updated';
    end if;
    return 'already_paid';
  end if;

  -- Anything that is not "paid" only updates this payment row.
  if p_status <> 'paid' then
    update public.payments
    set status           = p_status,
        payment_type     = coalesce(p_payment_type, payment_type),
        transaction_id   = coalesce(p_transaction_id, transaction_id),
        raw_notification = p_raw
    where id = p.id;
    return 'updated';
  end if;

  -- ── "paid": check everything before touching the order ───────────────
  select * into o from public.orders where id = p.order_id for update;

  if not found then
    v_reason := 'Order not found';
  elsif p_gross_amount is distinct from p.gross_amount::numeric then
    v_reason := format('Amount mismatch: gateway says %s, payment was created for %s',
                       p_gross_amount, p.gross_amount);
  elsif o.order_currency <> 'IDR' or round(o.total_amount) <> p.gross_amount then
    v_reason := format('Order total changed: order is %s %s, payment is IDR %s',
                       o.order_currency, o.total_amount, p.gross_amount);
  elsif o.payment_status = 'paid' then
    v_reason := 'Order was already marked paid another way (possible double payment)';
  elsif o.payment_status <> 'pending' then
    v_reason := format('Order payment status is %s', o.payment_status);
  end if;

  if v_reason is not null then
    update public.payments
    set status           = 'review',
        review_reason    = v_reason,
        payment_type     = coalesce(p_payment_type, payment_type),
        transaction_id   = coalesce(p_transaction_id, transaction_id),
        raw_notification = p_raw
    where id = p.id;
    return 'review';
  end if;

  -- All good. Reuse the existing function so commission triggers run
  -- exactly as they do for a manual confirmation.
  perform public.confirm_order_payment(o.id, 'gateway');

  update public.payments
  set status           = 'paid',
      paid_at          = now(),
      payment_type     = coalesce(p_payment_type, payment_type),
      transaction_id   = coalesce(p_transaction_id, transaction_id),
      raw_notification = p_raw
  where id = p.id;

  return 'paid';
end;
$$;

revoke all on function public.apply_midtrans_notification(text, text, numeric, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.apply_midtrans_notification(text, text, numeric, text, text, jsonb)
  to service_role;


-- ────────────────────────────────────────────────────────────────────────
-- 4) Reduce shop stock once, when an order becomes paid
--    (manual confirmation and gateway payment both pass through here).
--    stock_deducted_at makes it safe against running twice. Stock never
--    goes below zero, and a failure here never blocks the payment.
-- ────────────────────────────────────────────────────────────────────────
alter table public.orders
  add column if not exists stock_deducted_at timestamptz;

create or replace function public.deduct_stock_on_paid()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.payment_status = 'paid'
     and old.payment_status is distinct from 'paid'
     and new.stock_deducted_at is null
  then
    update public.product_variants v
    set stock = greatest(v.stock - i.qty, 0)
    from (
      select variant_id, sum(quantity)::int as qty
      from public.order_items
      where order_id = new.id and variant_id is not null
      group by variant_id
    ) i
    where v.id = i.variant_id;

    new.stock_deducted_at := now();
  end if;
  return new;
exception
  when others then
    raise warning 'stock not deducted for order %: %', new.id, sqlerrm;
    return new;
end;
$$;

revoke all on function public.deduct_stock_on_paid() from public, anon, authenticated;

drop trigger if exists orders_deduct_stock_on_paid on public.orders;
create trigger orders_deduct_stock_on_paid
  before update of payment_status on public.orders
  for each row execute function public.deduct_stock_on_paid();


-- ────────────────────────────────────────────────────────────────────────
-- 5) "New paid order" notification for every admin
-- ────────────────────────────────────────────────────────────────────────
create or replace function public.notify_admins_on_paid_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.payment_status = 'paid' and old.payment_status is distinct from 'paid' then
    insert into public.notifications (type, title, message, link, recipient_id)
    select 'new_order',
           'New paid order',
           format('%s · %s %s', new.order_number, new.order_currency,
                  to_char(new.total_amount, 'FM999,999,999,990.00')),
           '/admin/orders/' || new.id,
           a.user_id
    from public.admin_users a;
  end if;
  return null;
exception
  when others then
    raise warning 'admin notification failed for order %: %', new.id, sqlerrm;
    return null;
end;
$$;

revoke all on function public.notify_admins_on_paid_order() from public, anon, authenticated;

drop trigger if exists orders_notify_admins_paid on public.orders;
create trigger orders_notify_admins_paid
  after update of payment_status on public.orders
  for each row execute function public.notify_admins_on_paid_order();

commit;

notify pgrst, 'reload schema';


-- ════════════════════════════════════════════════════════════════════════
-- VERIFICATION (optional, run one at a time)
-- ════════════════════════════════════════════════════════════════════════
-- A) Table exists and RLS is on:
-- select tablename, rowsecurity from pg_tables
-- where schemaname = 'public' and tablename = 'payments';
--
-- B) Only one policy (admin select):
-- select policyname, cmd from pg_policies where tablename = 'payments';
--
-- C) The three new triggers are on orders:
-- select tgname from pg_trigger
-- where tgrelid = 'public.orders'::regclass
--   and tgname in ('orders_deduct_stock_on_paid','orders_notify_admins_paid');
--
-- D) BEFORE you rely on stock deduction, check that nothing else already
--    reduces stock (otherwise it would be reduced twice):
-- select proname from pg_proc
-- where pronamespace = 'public'::regnamespace
--   and prosrc ilike '%product_variants%' and prosrc ilike '%stock%'
--   and proname not in ('deduct_stock_on_paid');