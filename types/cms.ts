export interface PageSection<T = Record<string, any>> {
  id: string;
  page: string;
  section_key: string;
  title: string | null;
  content: T;
  is_active: boolean;
  display_order: number;
  updated_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface HeroStat {
  label: string;
  value: string;
}

export interface HeroContent {
  badge: string;
  headline: string;
  subheadline: string;
  cta_primary_text: string;
  cta_primary_link: string;
  cta_secondary_text: string;
  cta_secondary_link: string;
  stats: HeroStat[];
}

export interface AnnouncementContent {
  enabled: boolean;
  text: string;
  link_text: string;
  link_url: string;
}

export interface CommitmentItem {
  title: string;
  description: string;
  icon: string; // 'shield' | 'plane' | 'tag' | 'heart' | etc.
}

export interface CommitmentContent {
  heading: string;
  description: string;
  items: CommitmentItem[];
}

export interface AboutContent {
  tagline: string;
  title: string;
  paragraph1: string;
  paragraph2: string;
  image_url: string;
}

export interface CtaFinalContent {
  title: string;
  description: string;
  button_text: string;
  button_link: string;
}

export interface Policy {
  id: string;
  slug: string;
  title: string;
  content_markdown: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Faq {
  id: string;
  category: 'chung' | 'dat-hang' | 'thanh-toan' | 'van-chuyen' | string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  location: 'header' | 'footer';
  label: string;
  url: string;
  target: '_self' | '_blank';
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface PopupContent {
  message: string;
  image_url?: string;
  button_text?: string;
  button_url?: string;
  bg_color?: string;
}

export interface Popup {
  id: string;
  title: string;
  type: 'modal' | 'top_bar' | 'bottom_bar';
  content: PopupContent;
  is_active: boolean;
  frequency: 'once' | 'every_session' | 'always';
  start_date?: string | null;
  end_date?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PageSectionVersion {
  id: string;
  section_id: string;
  content: Record<string, any>;
  created_by?: string | null;
  created_at: string;
}
