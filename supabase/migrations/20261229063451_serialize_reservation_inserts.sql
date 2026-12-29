-- Serialize the short commit phase per villa. The exclusion constraint still
-- protects data written by any other path. No locks while browsing or filling forms.
do $migration$
declare
  definition text := pg_get_functiondef('public.sol_mare_booking(text,jsonb,boolean)'::regprocedure);
begin
  if position('for share;' in definition) = 0 then
    raise exception 'Expected unit lock not found';
  end if;
  execute replace(definition, 'for share;', 'for no key update;');
end;
$migration$;
