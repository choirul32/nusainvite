import 'server-only';
import { createClient } from '@supabase/supabase-js';

/* Klien service role: melewati RLS. Hanya untuk route handler & server component.
   Jangan pernah diimpor dari komponen klien. */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase belum dikonfigurasi (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
