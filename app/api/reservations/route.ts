import { createSupabaseClient } from '../../lib/supabase';

function validDate(value: unknown) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value)
  );
}

function failure(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const rpc =
    process.env.VERCEL_ENV === 'preview' ? 'sol_mare_booking_preview' : 'sol_mare_booking';
  const token = process.env.BOOKING_RPC_TOKEN;
  if (!token) return failure('offline', 503);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return failure('invalid', 415);
  }
  const body = await request.json().catch(() => null);
  if (!body || !['availability', 'reserve'].includes(body.action)) return failure('invalid', 400);
  const submit = body.action === 'reserve';
  const { arrival, departure, adults, children, unit, requestId, total } = body;
  if (
    !validDate(arrival) ||
    !validDate(departure) ||
    !Number.isInteger(adults) ||
    !Number.isInteger(children) ||
    adults < 1 ||
    children < 0 ||
    adults + children > 4
  )
    return failure('invalid', 400);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (
    submit &&
    (typeof unit !== 'string' ||
      !/^(essential-[12]|suite-[12]|signature-1)$/.test(unit) ||
      typeof requestId !== 'string' ||
      !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(requestId) ||
      !Number.isInteger(total) ||
      total < 1 ||
      total > 100000000 ||
      !name ||
      name.length > 80 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  )
    return failure('invalid', 400);

  try {
    const client = createSupabaseClient();
    const { data, error } = await client.rpc(rpc, {
      token,
      submit,
      details: {
        arrival,
        departure,
        adults,
        children,
        unit,
        requestId,
        name,
        email,
        total,
        allocate: submit,
      },
    });
    if (error || !data) return failure('offline', 503);
    if (data.error) return failure(data.error, data.error === 'invalid' ? 400 : 409);
    return Response.json(data);
  } catch {
    return failure('offline', 503);
  }
}
