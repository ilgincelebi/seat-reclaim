import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const { error: writeError } = await supabase.from('preflight_check').insert({ note: 'pre-flight' });
  if (writeError) return Response.json({ ok: false, error: writeError.message }, { status: 500 });
  const { data, error } = await supabase.from('preflight_check')
    .select('*').order('created_at', { ascending: false }).limit(1);
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true, latest: data[0] });
}
