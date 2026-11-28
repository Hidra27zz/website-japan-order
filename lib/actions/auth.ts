'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  isSupabaseConfigured,
} from '@/lib/auth/session';

export async function adminSignInAction(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: 'Email hoặc mật khẩu quản trị không đúng.' };
    }

    if (data.user.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      return { ok: false, error: 'Tài khoản này không có quyền quản trị viên.' };
    }

    return { ok: true };
  }

  // Fallback kiểm tra tài khoản admin mặc định khi chưa kết nối Supabase
  const expectedEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@mise.jp').toLowerCase();
  const expectedPass = process.env.ADMIN_DEMO_PASSWORD || 'admin123';

  if (cleanEmail !== expectedEmail || password !== expectedPass) {
    return {
      ok: false,
      error: 'Sai thông tin đăng nhập quản trị (Mặc định: admin@mise.jp / admin123).',
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    ADMIN_COOKIE_NAME,
    JSON.stringify({ id: 'admin-local', email: cleanEmail, role: 'admin' }),
    {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    }
  );

  return { ok: true };
}

export async function adminSignOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect('/admin/login');
}

export async function customerSignInAction(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
  }

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
    }

    return { ok: true };
  }

  if (password.length < 6) {
    return { ok: false, error: 'Mật khẩu tối thiểu 6 ký tự.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    CUSTOMER_COOKIE_NAME,
    JSON.stringify({
      id: `cust-${Buffer.from(cleanEmail).toString('hex').slice(0, 8)}`,
      email: cleanEmail,
      name: cleanEmail.split('@')[0],
      phone: '',
      address: '',
    }),
    {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    }
  );

  return { ok: true };
}

export async function customerSignUpAction(input: {
  name: string;
  phone: string;
  email: string;
  password: string;
  address?: string;
}) {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!input.name.trim() || !input.phone.trim() || !cleanEmail || input.password.length < 6) {
    return {
      ok: false,
      error: 'Vui lòng điền họ tên, SĐT, email và mật khẩu tối thiểu 6 ký tự.',
    };
  }

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: input.password,
      options: {
        data: {
          full_name: input.name.trim(),
          phone: input.phone.trim(),
          address: input.address?.trim() || '',
        },
      },
    });

    if (error || !data.user) {
      return { ok: false, error: error?.message || 'Không thể đăng ký tài khoản.' };
    }

    return { ok: true };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    CUSTOMER_COOKIE_NAME,
    JSON.stringify({
      id: `cust-${crypto.randomUUID().slice(0, 8)}`,
      email: cleanEmail,
      name: input.name.trim(),
      phone: input.phone.trim(),
      address: input.address?.trim() || '',
    }),
    {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    }
  );

  return { ok: true };
}

export async function customerSignOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(CUSTOMER_COOKIE_NAME);
  redirect('/');
}
