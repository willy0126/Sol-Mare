-- Independent inventory, guest records and credentials for Vercel Preview.
create schema booking_preview;
revoke all on schema booking_preview from public, anon, authenticated;

create table booking_preview.api_keys (like booking.api_keys including all);
create table booking_preview.units (like booking.units including all);
create table booking_preview.reservations (
  like booking.reservations including all,
  foreign key (unit_id) references booking_preview.units(id)
);
alter table booking_preview.api_keys enable row level security;
alter table booking_preview.units enable row level security;
alter table booking_preview.reservations enable row level security;
insert into booking_preview.units (id, capacity, rate)
  select id, capacity, rate from booking.units;

-- Freeze the same RPC implementation against the isolated tables. Keep both
-- functions in sync in future migrations. The caller cannot supply a schema.
do $migration$
declare
  definition text := pg_get_functiondef('public.sol_mare_booking(text,jsonb,boolean)'::regprocedure);
begin
  definition := replace(definition, 'public.sol_mare_booking(', 'public.sol_mare_booking_preview(');
  definition := replace(definition, 'booking.', 'booking_preview.');
  if position('public.sol_mare_booking_preview(' in definition) = 0
     or position('booking_preview.api_keys' in definition) = 0 then
    raise exception 'Unexpected reservation function definition';
  end if;
  execute definition;
end;
$migration$;

revoke all on function public.sol_mare_booking_preview(text,jsonb,boolean) from public, authenticated;
grant execute on function public.sol_mare_booking_preview(text,jsonb,boolean) to anon;
