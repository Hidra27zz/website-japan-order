import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

const ADMIN_COOKIE_NAME = 'mise_admin_session';
const CUSTOMER_COOKIE_NAME = 'mise_customer_session';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isSupabaseConfigured = Boolean(url && key && !url.includes('placeholder'));

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith('/admin');
  const isAdminLoginPage = pathname === '/admin/login';
  const isOrderRoute = pathname.startsWith('/dat-hang');
  const isAccountRoute = pathname.startsWith('/tai-khoan');
  const isCustomerLoginPage = pathname === '/dang-nhap';

  if (isSupabaseConfigured && url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (isAdminRoute && !isAdminLoginPage) {
      if (!user || user.app_metadata?.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
    }

    if (isAdminLoginPage && user?.app_metadata?.role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if ((isOrderRoute || isAccountRoute) && !user) {
      const target = encodeURIComponent(pathname + request.nextUrl.search);
      return NextResponse.redirect(new URL(`/dang-nhap?redirect=${target}`, request.url));
    }

    if (isCustomerLoginPage && user) {
      return NextResponse.redirect(new URL('/tai-khoan', request.url));
    }

    return response;
  }

  // Chế độ local/demo khi chưa cấu hình Supabase vẫn bắt buộc đăng nhập
  const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const customerCookie = request.cookies.get(CUSTOMER_COOKIE_NAME)?.value;

  if (isAdminRoute && !isAdminLoginPage && !adminCookie) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (isAdminLoginPage && adminCookie) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  if ((isOrderRoute || isAccountRoute) && !customerCookie) {
    const target = encodeURIComponent(pathname + request.nextUrl.search);
    return NextResponse.redirect(new URL(`/dang-nhap?redirect=${target}`, request.url));
  }

  if (isCustomerLoginPage && customerCookie && !request.nextUrl.searchParams.get('redirect')) {
    return NextResponse.redirect(new URL('/tai-khoan', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/dat-hang/:path*', '/tai-khoan/:path*', '/dang-nhap'],
};
