create or replace function public.sol_mare_booking(token text, details jsonb, submit boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  kst timestamp := clock_timestamp() at time zone 'Asia/Seoul';
  start_day date := (details->>'arrival')::date;
  end_day date := (details->>'departure')::date;
  num_adults int := (details->>'adults')::int;
  num_children int := (details->>'children')::int;
  selected booking.units%rowtype;
  prior booking.reservations%rowtype;
  requested text := details->>'unit';
  candidates text[] := array[requested];
  request_key uuid;
  confirmation uuid;
begin
  if not exists (select from booking.api_keys where digest = sha256(convert_to(token,'UTF8'))) then
    raise insufficient_privilege;
  end if;
  if submit then
    -- Keep exact-unit behavior for older clients and SQL fixtures.
    if details->>'allocate' = 'true' then
      if requested in ('essential-1','essential-2') then
        candidates := array['essential-1','essential-2'];
      elsif requested in ('suite-1','suite-2') then
        candidates := array['suite-1','suite-2'];
      end if;
    end if;
    request_key := (details->>'requestId')::uuid;
    -- Serialize retries of one submission, even before the original commits.
    perform pg_advisory_xact_lock(hashtextextended(request_key::text, 0));
    select * into prior from booking.reservations where request_id = request_key;
    if found then
      if requested is null or not (prior.unit_id = any(candidates)) or
         row(prior.arrival,prior.departure,prior.adults,prior.children,
             prior.guest_name,prior.email,prior.total)
         is distinct from row(start_day,end_day,num_adults,num_children,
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
  if not exists (select from booking.units where id = requested
      and capacity >= num_adults + num_children) then
    return '{"error":"invalid"}';
  end if;
  -- Take locks in one order, even when different first choices were submitted.
  -- The subsequent statement sees reservations committed while waiting.
  perform id from booking.units where id = any(candidates)
    order by id for no key update;
  select u.* into selected from booking.units u
  where u.id = any(candidates) and u.capacity >= num_adults + num_children
    and not exists (
      select from booking.reservations r where r.unit_id=u.id and r.status='confirmed'
        and daterange(r.arrival,r.departure,'[)') && daterange(start_day,end_day,'[)')
    )
  order by (u.id = requested) desc, u.id limit 1;
  if not found then
    return '{"error":"unavailable"}';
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

-- Both existing signatures retain their grants and separate credentials.
do $migration$
declare
  definition text := pg_get_functiondef('public.sol_mare_booking(text,jsonb,boolean)'::regprocedure);
begin
  definition := replace(definition, 'public.sol_mare_booking(', 'public.sol_mare_booking_preview(');
  definition := replace(definition, 'booking.', 'booking_preview.');
  if position('booking_preview.api_keys' in definition) = 0 or position('booking.' in definition) > 0 then
    raise exception 'Unexpected preview definition';
  end if;
  execute definition;
end;
$migration$;
