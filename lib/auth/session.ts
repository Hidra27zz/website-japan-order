import { cache } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export const ADMIN_COOKIE_NAME = 'mise_admin_session';
export const CUSTOMER_COOKIE_NAME = 'mise_customer_session';

export interface CustomerSession {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
}

export interface AdminSession {
  id: string;
  email: string;
  role: 'admin';
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && url.startsWith('http') && !url.includes('placeholder'));
}

export function isVercelWithoutSupabase(): boolean {
  return Boolean(process.env.VERCEL) && !isSupabaseConfigured();
}

export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user && user.app_metadata?.role === 'admin') {
        return {
          id: user.id,
          email: user.email || '',
          role: 'admin',
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AdminSession;
    if (parsed.role === 'admin' && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
});

export const getCustomerSession = cache(async (): Promise<CustomerSession | null> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        return {
          id: user.id,
          email: user.email || '',
          name: (user.user_metadata?.full_name as string) || user.email || 'Khách hàng',
          phone: (user.user_metadata?.phone as string) || '',
          address: (user.user_metadata?.address as string) || '',
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as CustomerSession;
    if (parsed.email && parsed.id) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
});
