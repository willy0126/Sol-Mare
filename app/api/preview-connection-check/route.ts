import { createSupabaseClient } from '../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (process.env.VERCEL_ENV !== 'preview') {
    return new Response(null, { status: 404 });
  }

  try {
    const { error } = await createSupabaseClient()
      .from('__preview_connection_check__')
      .select('*');
    return new Response(null, { status: error?.code === 'PGRST205' ? 204 : 503 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
