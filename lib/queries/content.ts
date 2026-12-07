import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/auth/session';
import { getLocalCmsData } from '@/lib/cms';
import type { PageSection, Policy, Faq, MenuItem, Popup } from '@/types/cms';

export const getPageSections = cache(async (page?: string): Promise<PageSection[]> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from('page_sections').select('*').order('display_order', { ascending: true });
      if (page) {
        query = query.eq('page', page);
      }
      const { data } = await query;
      if (data && data.length > 0) return data as PageSection[];
    } catch {}
  }

  const local = getLocalCmsData();
  let sections = local.sections || [];
  if (page) {
    sections = sections.filter((s) => s.page === page);
  }
  return sections.sort((a, b) => a.display_order - b.display_order);
});

export const getPageSection = cache(async <T = any>(page: string, section_key: string): Promise<PageSection<T> | null> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('page_sections')
        .select('*')
        .eq('page', page)
        .eq('section_key', section_key)
        .maybeSingle();
      if (data) return data as PageSection<T>;
    } catch {}
  }

  const local = getLocalCmsData();
  const section = (local.sections || []).find((s) => s.page === page && s.section_key === section_key);
  return (section as PageSection<T>) || null;
});

export const getPolicies = cache(async (includeInactive = false): Promise<Policy[]> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from('policies').select('*').order('display_order', { ascending: true });
      if (!includeInactive) {
        query = query.eq('is_active', true);
      }
      const { data } = await query;
      if (data && data.length > 0) return data as Policy[];
    } catch {}
  }

  const local = getLocalCmsData();
  let policies = local.policies || [];
  if (!includeInactive) {
    policies = policies.filter((p) => p.is_active);
  }
  return policies.sort((a, b) => a.display_order - b.display_order);
});

export const getPolicyBySlug = cache(async (slug: string): Promise<Policy | null> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('policies')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (data) return data as Policy;
    } catch {}
  }

  const local = getLocalCmsData();
  const policy = (local.policies || []).find((p) => p.slug === slug);
  return policy || null;
});

export const getFaqs = cache(async (category?: string, includeInactive = false): Promise<Faq[]> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from('faqs').select('*').order('display_order', { ascending: true });
      if (!includeInactive) {
        query = query.eq('is_active', true);
      }
      if (category) {
        query = query.eq('category', category);
      }
      const { data } = await query;
      if (data && data.length > 0) return data as Faq[];
    } catch {}
  }

  const local = getLocalCmsData();
  let faqs = local.faqs || [];
  if (!includeInactive) {
    faqs = faqs.filter((f) => f.is_active);
  }
  if (category) {
    faqs = faqs.filter((f) => f.category === category);
  }
  return faqs.sort((a, b) => a.display_order - b.display_order);
});

export const getMenuItems = cache(async (location: 'header' | 'footer' = 'header', includeInactive = false): Promise<MenuItem[]> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from('menu_items').select('*').eq('location', location).order('display_order', { ascending: true });
      if (!includeInactive) {
        query = query.eq('is_active', true);
      }
      const { data } = await query;
      if (data && data.length > 0) return data as MenuItem[];
    } catch {}
  }

  const local = getLocalCmsData();
  let items = (local.menu_items || []).filter((m) => m.location === location);
  if (!includeInactive) {
    items = items.filter((m) => m.is_active);
  }
  return items.sort((a, b) => a.display_order - b.display_order);
});

export const getActivePopup = cache(async (): Promise<Popup | null> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const now = new Date().toISOString();
      const { data } = await supabase
        .from('popups')
        .select('*')
        .eq('is_active', true)
        .or(`start_date.is.null,start_date.lte.${now}`)
        .or(`end_date.is.null,end_date.gte.${now}`)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) return data as Popup;
    } catch {}
  }

  const local = getLocalCmsData();
  const now = Date.now();
  const popup = (local.popups || []).find((p) => {
    if (!p.is_active) return false;
    if (p.start_date && new Date(p.start_date).getTime() > now) return false;
    if (p.end_date && new Date(p.end_date).getTime() < now) return false;
    return true;
  });
  return popup || null;
});

export const getAllPopups = cache(async (): Promise<Popup[]> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.from('popups').select('*').order('created_at', { ascending: false });
      if (data && data.length > 0) return data as Popup[];
    } catch {}
  }

  const local = getLocalCmsData();
  return local.popups || [];
});
