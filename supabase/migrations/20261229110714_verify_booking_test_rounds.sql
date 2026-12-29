-- Only test fixtures can be read or removed. The application token cannot
-- invoke this verifier. Never interpolate caller-supplied schema names.
create table booking_qa.preview_keys (digest bytea primary key);
alter table booking_qa.preview_keys enable row level security;
revoke all on booking_qa.preview_keys from public, anon, authenticated;

create function booking_qa.verify_round(token text, preview boolean, fixtures jsonb, cleanup boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  target text := case when preview then 'booking_preview' else 'booking' end;
  matched jsonb;
  removed int := 0;
  collisions int;
  secret bytea := sha256(convert_to(token,'UTF8'));
begin
  if auth.uid() is not null or preview is null or not (case when preview
    then exists(select from booking_qa.preview_keys where digest = secret)
    else exists(select from booking_qa.keys where digest = secret) end)
  then raise insufficient_privilege; end if;
  if jsonb_array_length(fixtures) is null or jsonb_array_length(fixtures) not between 1 and 100
    or exists (select from jsonb_to_recordset(fixtures) f(id uuid, email text, name text, arrival date, departure date)
      where id is null or email is null or email !~ '^qa\+[a-f0-9-]{36}@example\.com$'
      or name is null or name !~ '^SOL MARE QA C0[1-8]$'
      or (preview and name <> 'SOL MARE QA C02')
      or arrival is null or departure is null or departure-arrival not in (2,4))
  then raise invalid_parameter_value; end if;

  perform pg_advisory_xact_lock(hashtextextended(id::text,0))
    from jsonb_to_recordset(fixtures) f(id uuid) order by id;
  execute format($query$
    with expected as (
      select * from jsonb_to_recordset($1) f(id uuid,email text,name text,arrival date,departure date)
    ), owned as (
      select r.* from %I.reservations r join expected f on f.id=r.request_id
      where r.email=f.email and r.guest_name=f.name and r.arrival=f.arrival
        and r.departure=f.departure and r.adults=2 and r.children=0
    )
    select coalesce(jsonb_agg(jsonb_build_object('requestId',request_id,'id',id,'unit',unit_id,
      'arrival',arrival,'departure',departure,'status',status,'total',total)), '[]'::jsonb),
      (select count(*) from %I.reservations where request_id in (select id from expected))
    from owned
  $query$,target,target) into matched,collisions using fixtures;
  if collisions <> jsonb_array_length(matched) then raise exception 'Fixture mismatch'; end if;
  if cleanup then
    execute format($query$
      delete from %I.reservations r using jsonb_to_recordset($1)
        f(id uuid,email text,name text,arrival date,departure date)
      where r.request_id=f.id and r.email=f.email and r.guest_name=f.name
        and r.arrival=f.arrival and r.departure=f.departure
        and r.id in (select (v->>'id')::uuid from jsonb_array_elements($2) v)
    $query$,target) using fixtures,matched;
    get diagnostics removed = row_count;
    if removed <> collisions then raise exception 'Fixture changed'; end if;
  end if;
  return jsonb_build_object('rows',matched,'removed',removed,
    'deadlocks',(select deadlocks from pg_stat_database where datname=current_database()));
end;
$$;
revoke all on function booking_qa.verify_round from public,authenticated,anon;
grant execute on function booking_qa.verify_round to anon;
create function public.sol_mare_qa_round(token text,preview boolean,fixtures jsonb,cleanup boolean)
returns jsonb language sql security invoker set search_path = '' as $$
  select booking_qa.verify_round(token,preview,fixtures,cleanup);
$$;
revoke all on function public.sol_mare_qa_round from public,authenticated,anon;
grant execute on function public.sol_mare_qa_round to anon;
