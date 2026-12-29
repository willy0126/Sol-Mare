-- Run with a database owner on a development database. All fixtures roll back.
begin;
do $$
declare
  secret text := gen_random_uuid()::text;
  d date := (now() at time zone 'Asia/Seoul')::date + 4;
  input jsonb;
  saved jsonb;
  reply jsonb;
begin
  insert into booking.api_keys values (sha256(convert_to(secret, 'UTF8')));
  insert into booking.units values ('test-' || secret, 2, 560000);
  input := jsonb_build_object('unit','test-' || secret, 'adults',1, 'children',1,
    'arrival',d,'departure',d+4,'total',2240000,'name','Test','email','test@example.com',
    'requestId',gen_random_uuid());
  saved := public.sol_mare_booking(secret,input,true);
  if saved->>'id' is null or saved <> public.sol_mare_booking(secret,input,true)
    then raise exception 'Unexpected retry result'; end if;
  input := input || jsonb_build_object('requestId', gen_random_uuid(),'arrival',d+2,'departure',d+6);
  reply := public.sol_mare_booking(secret,input,true);
  if reply->>'error' is distinct from 'unavailable'
    then raise exception 'Partial overlap accepted'; end if;
  input := input || jsonb_build_object('arrival',d+4,'departure',d+8);
  if public.sol_mare_booking(secret,input,true)->>'id' is null
    then raise exception 'Same-day turnover refused'; end if;
  update booking.reservations set status='cancelled' where id=(saved->>'id')::uuid;
  input := input || jsonb_build_object('requestId',gen_random_uuid(),'arrival',d,'departure',d+4);
  if public.sol_mare_booking(secret,input,true)->>'id' is null
    then raise exception 'Cancelled dates not released'; end if;
end;
$$;
rollback;
