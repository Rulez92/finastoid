begin;

drop function if exists public.submit_stockist_request(text, text, text);

create or replace function public.submit_stockist_request(
  p_affiliate_name  text,
  p_affiliate_email text,
  p_description     text,
  p_affiliate_phone text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stockist uuid;
  v_name     text := btrim(coalesce(p_affiliate_name, ''));
  v_email    text := lower(btrim(coalesce(p_affiliate_email, '')));
  v_desc     text := btrim(coalesce(p_description, ''));
  v_phone    text := btrim(coalesce(p_affiliate_phone, ''));
  v_aff      uuid;
  v_current  uuid;
  v_request  uuid;
begin
  v_stockist := public.current_stockist_id();
  if v_stockist is null then
    raise exception 'Only a stockist can submit a request';
  end if;

  if not exists (
    select 1 from public.stockists where id = v_stockist and status = 'active'
  ) then
    raise exception 'Your stockist account is not active';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'Please enter the affiliate''s name (2 to 100 characters)';
  end if;

  if char_length(v_email) < 3 or char_length(v_email) > 254
     or position('@' in v_email) < 2 then
    raise exception 'Please enter a valid email address';
  end if;

  if char_length(v_desc) < 5 or char_length(v_desc) > 500 then
    raise exception 'Please add a description (5 to 500 characters)';
  end if;

  if v_phone !~ '^\+[1-9][0-9]{6,14}$' then
    raise exception 'Please enter a valid phone number';
  end if;

  select a.id, a.stockist_id into v_aff, v_current
  from public.affiliates a
  where lower(btrim(a.email)) = v_email
  limit 1;

  if v_aff is not null and v_current is not distinct from v_stockist then
    raise exception 'This affiliate is already assigned to you';
  end if;

  insert into public.stockist_requests
    (requesting_stockist_id, affiliate_id, affiliate_name, affiliate_email,
     affiliate_phone, description)
  values
    (v_stockist, v_aff, v_name, v_email, v_phone, v_desc)
  returning id into v_request;

  return v_request;

exception
  when unique_violation then
    raise exception 'You already have a pending request for this email';
end;
$$;

revoke all on function public.submit_stockist_request(text, text, text, text) from public, anon;
grant execute on function public.submit_stockist_request(text, text, text, text) to authenticated;

commit;

notify pgrst, 'reload schema';




-- for list 


begin;

drop function if exists public.list_my_requests();

create or replace function public.list_my_requests()
returns table(
  id uuid,
  status text,
  affiliate_name text,
  affiliate_email text,
  affiliate_phone text,
  description text,
  admin_note text,
  created_at timestamptz,
  reviewed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id,
    r.status,
    r.affiliate_name,
    r.affiliate_email,
    r.affiliate_phone,
    r.description,
    r.admin_note,
    r.created_at,
    r.reviewed_at
  from public.stockist_requests r
  where public.current_stockist_id() is not null
    and r.requesting_stockist_id = public.current_stockist_id()
  order by r.created_at desc;
$$;

revoke all on function public.list_my_requests() from public, anon;
grant execute on function public.list_my_requests() to authenticated;

commit;

notify pgrst, 'reload schema';