create extension if not exists btree_gist with schema extensions;
create schema if not exists booking;
revoke all on schema booking from public, anon, authenticated;

-- Only the Next.js server has the matching token. Provision its digest separately.
create table booking.api_keys (digest bytea primary key);
create table booking.units (
  id text primary key,
  capacity int not null,
  rate int not null check (rate > 0)
);
insert into booking.units values
  ('essential-1',2,560000), ('essential-2',2,560000),
  ('suite-1',2,1040000), ('suite-2',2,1040000), ('signature-1',4,1760000);

create table booking.reservations (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique not null,
  unit_id text not null references booking.units,
  arrival date not null,
  departure date not null,
  adults integer not null check (adults between 1 and 4),
  children integer not null check (children between 0 and 3),
  guest_name text not null check (length(trim(guest_name)) between 1 and 80),
  email text not null check (length(email) between 3 and 254),
  rate integer not null,
  total integer not null,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now(),
  check (departure - arrival between 1 and 7),
  check (total = rate * (departure - arrival)),
  constraint single_stay exclude using gist
    (unit_id with =, daterange(arrival, departure, '[)') with &&)
    where (status = 'confirmed')
);
alter table booking.reservations enable row level security;
alter table booking.api_keys enable row level security;
alter table booking.units enable row level security;

-- A read returns only saleable units and prices, never guest data.
create function public.sol_mare_booking(token text, details jsonb, submit boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  kst timestamp := clock_timestamp() at time zone 'Asia/Seoul';
  start_day date := (details->>'arrival')::date;
  end_day date := (details->>'departure')::date;
  num_adults int := (details->>'adults')::int;
  num_children int := (details->>'children')::int;
  selected booking.units%rowtype;
  prior booking.reservations%rowtype;
  request_key uuid;
  confirmation uuid;
begin
  if not exists (select from booking.api_keys where digest = sha256(convert_to(token,'UTF8'))) then
    raise insufficient_privilege;
  end if;
  if submit then
    request_key := (details->>'requestId')::uuid;
    -- Serialize retries of one submission, even before the original commits.
    perform pg_advisory_xact_lock(hashtextextended(request_key::text, 0));
    select * into prior from booking.reservations where request_id = request_key;
    if found then
      if row(prior.unit_id,prior.arrival,prior.departure,prior.adults,prior.children,
             prior.guest_name,prior.email,prior.total)
         is distinct from row(details->>'unit',start_day,end_day,num_adults,num_children,
             details->>'name',details->>'email',(details->>'total')::int) then
        return '{"error":"request_changed"}';
      end if;
      return jsonb_build_object('id',prior.id,'total',prior.total);
    end if;
  end if;
  if start_day is null or end_day is null or num_adults is null or num_children is null
     or num_adults < 1 or num_children < 0 or num_adults + num_children > 4
     or end_day - start_day not between 1 and 7
     or start_day > (kst::date + interval '1 month')::date
     or kst >= (start_day - 1) + time '18:00' then
    return '{"error":"invalid"}';
  end if;
  if not submit then
    return jsonb_build_object('units', coalesce((
      select jsonb_agg(jsonb_build_object('id',u.id,'rate',u.rate) order by u.id)
      from booking.units u where u.capacity >= num_adults + num_children
      and not exists (
        select from booking.reservations r where r.unit_id = u.id and r.status = 'confirmed'
        and daterange(r.arrival,r.departure,'[)') && daterange(start_day,end_day,'[)')
      )
    ),'[]'::jsonb));
  end if;
  select * into selected from booking.units where id = details->>'unit' for share;
  if not found or selected.capacity < num_adults + num_children then
    return '{"error":"invalid"}';
  end if;
  if (details->>'total')::int is distinct from selected.rate * (end_day - start_day) then
    return '{"error":"price_changed"}';
  end if;
  insert into booking.reservations
    (request_id,unit_id,arrival,departure,adults,children,guest_name,email,rate,total)
    values (request_key,selected.id,start_day,end_day,num_adults,num_children,
      details->>'name',details->>'email',selected.rate,selected.rate * (end_day-start_day))
    returning id into confirmation;
  return jsonb_build_object('id',confirmation,'total',selected.rate * (end_day-start_day));
exception when exclusion_violation then
  return '{"error":"unavailable"}';
end;
$$;
revoke all on function public.sol_mare_booking(text,jsonb,boolean) from public,authenticated;
grant execute on function public.sol_mare_booking(text,jsonb,boolean) to anon;
