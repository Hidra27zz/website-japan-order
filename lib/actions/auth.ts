'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  isSupabaseConfigured,
  getCustomerSession,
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
  const customerId = `cust-${Buffer.from(cleanEmail).toString('hex').slice(0, 12)}`;
  cookieStore.set(
    CUSTOMER_COOKIE_NAME,
    JSON.stringify({
      id: customerId,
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
  const customerId = `cust-${Buffer.from(cleanEmail).toString('hex').slice(0, 12)}`;
  cookieStore.set(
    CUSTOMER_COOKIE_NAME,
    JSON.stringify({
      id: customerId,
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

// Cập nhật thông tin hồ sơ khách hàng
export async function updateCustomerProfileAction(formData: FormData) {
  const session = await getCustomerSession();
  if (!session) {
    return { ok: false, error: 'Bạn chưa đăng nhập.' };
  }

  const name = (formData.get('name') as string)?.trim();
  const phone = (formData.get('phone') as string)?.trim();
  const address = (formData.get('address') as string)?.trim() || '';

  if (!name || !phone) {
    return { ok: false, error: 'Vui lòng điền đầy đủ họ tên và số điện thoại.' };
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      await supabase.auth.updateUser({
        data: {
          full_name: name,
          phone,
          address,
        },
      });

      // Đồng bộ bảng customers theo auth_user_id (nếu đã có hồ sơ khách)
      await supabaseAdmin
        .from('customers')
        .update({
          name,
          phone,
          zalo: phone,
          address,
          updated_at: new Date().toISOString(),
        })
        .eq('auth_user_id', session.id);
    }

    // Luôn cập nhật session cookie
    const cookieStore = await cookies();
    cookieStore.set(
      CUSTOMER_COOKIE_NAME,
      JSON.stringify({
        ...session,
        name,
        phone,
        address,
      }),
      {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      }
    );

    revalidatePath('/tai-khoan');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật hồ sơ';
    return { ok: false, error: msg };
  }
}

// Đổi mật khẩu tài khoản khách hàng
export async function updateCustomerPasswordAction(formData: FormData) {
  const session = await getCustomerSession();
  if (!session) {
    return { ok: false, error: 'Bạn chưa đăng nhập.' };
  }

  const newPassword = formData.get('new_password') as string;
  const confirmPassword = formData.get('confirm_password') as string;

  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'Mật khẩu mới tối thiểu 6 ký tự.' };
  }

  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Xác nhận mật khẩu mới không trùng khớp.' };
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { ok: false, error: error.message };
      }
    }

    revalidatePath('/tai-khoan');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi đổi mật khẩu';
    return { ok: false, error: msg };
  }
}
