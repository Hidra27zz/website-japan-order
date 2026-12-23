import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createClient as createServerAuthClient } from '@/lib/supabase/server';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  'placeholder-service-key';

export function hasServiceRoleKey(): boolean {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return Boolean(key && !key.includes('placeholder'));
}

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const timeoutSignal = AbortSignal.timeout(8000);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;

  return fetch(input, { ...init, signal });
}

export const supabaseAdmin = createClient(url, serviceRoleKey, {
  auth: { persistSession: false },
  global: { fetch: fetchWithTimeout },
});

/**
 * Trả về Supabase client cho thao tác Admin:
 * - Ưu tiên service-role client (SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY).
 * - Nếu trên Vercel chưa khai báo service-role key, tự động fallback sang
 *   server client mang JWT của Admin đang đăng nhập (được phép qua RLS public.is_admin()).
 */
export async function getAdminDbClient(): Promise<SupabaseClient> {
  if (hasServiceRoleKey()) {
    return supabaseAdmin;
  }
  return await createServerAuthClient();
}
