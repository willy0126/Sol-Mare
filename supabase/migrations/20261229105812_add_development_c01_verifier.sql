-- Development only. No keys are seeded by migrations.
create schema booking_qa;
revoke all on schema booking_qa from public, anon, authenticated;
create table booking_qa.keys (digest bytea primary key);
alter table booking_qa.keys enable row level security;
revoke all on booking_qa.keys from public, anon, authenticated;

-- Only the local verifier has the second credential. No general guest search
-- or arbitrary table/date deletion. The tuple must match a C01 fixture.
create function booking_qa.c01(token text, ids uuid[], check_in date, cleanup boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  matched jsonb;
  removed int := 0;
begin
  if auth.uid() is not null or not exists (
    select from booking_qa.keys where digest = sha256(convert_to(token,'UTF8'))
  ) then
    raise insufficient_privilege;
  end if;
  if cardinality(ids) is distinct from 2 or ids[1] is null or ids[2] is null
    or ids[1] = ids[2] or check_in is null then
    raise invalid_parameter_value;
  end if;

  -- Wait for active submissions with these same request keys.
  perform pg_advisory_xact_lock(hashtextextended(id::text,0))
    from unnest(ids) as t(id) order by id;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'requestId',request_id,
    'total',total,'status',status)), '[]'::jsonb) into matched
  from booking.reservations
  where request_id = any(ids) and unit_id = 'signature-1'
    and arrival = check_in and departure = check_in + 2
    and guest_name = 'SOL MARE QA C01' and adults = 2 and children = 0
    and email = 'qa+c01-' || request_id::text || '@example.com';
  if jsonb_array_length(matched) <> (
    select count(*) from booking.reservations where request_id = any(ids)
  ) then
    raise exception 'Fixture mismatch';
  end if;
  if cleanup then
    delete from booking.reservations r
      where r.id in (select (v->>'id')::uuid from jsonb_array_elements(matched) v)
        and r.request_id = any(ids) and r.unit_id = 'signature-1'
        and r.arrival = check_in and r.departure = check_in + 2
        and r.guest_name = 'SOL MARE QA C01'
        and r.email = 'qa+c01-' || r.request_id::text || '@example.com';
    get diagnostics removed = row_count;
  end if;
  return jsonb_build_object('rows',matched,'removed',removed,
    'occupied',(select count(*) from booking.reservations where unit_id='signature-1'
      and status='confirmed' and arrival < check_in + 2 and departure > check_in),
    'deadlocks',(select deadlocks from pg_stat_database where datname=current_database()));
end;
$$;
revoke all on function booking_qa.c01 from public, authenticated, anon;
grant usage on schema booking_qa to anon;
grant execute on function booking_qa.c01 to anon;

create function public.sol_mare_qa_c01(token text, ids uuid[], check_in date, cleanup boolean)
returns jsonb language sql security invoker set search_path = '' as $$
  select booking_qa.c01(token, ids, check_in, cleanup);
$$;
revoke all on function public.sol_mare_qa_c01 from public, authenticated, anon;
grant execute on function public.sol_mare_qa_c01 to anon;
