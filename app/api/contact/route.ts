import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/auth/session';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const content = formData.get('content') as string;

    if (isSupabaseConfigured()) {
      await supabaseAdmin.from('contact_messages').insert({
        name,
        phone,
        email,
        content,
      });
    }

    return NextResponse.redirect(new URL('/lien-he?success=true', req.url));
  } catch {
    return NextResponse.redirect(new URL('/lien-he?error=true', req.url));
  }
}
