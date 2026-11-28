import { z } from 'zod';

export const announcementSchema = z.object({
  enabled: z.boolean().default(true),
  text: z.string().min(1, 'Nội dung thông báo không được để trống').max(200),
  link_text: z.string().max(50).default(''),
  link_url: z.string().max(200).default(''),
});

export const heroSchema = z.object({
  badge: z.string().min(1, 'Huy hiệu không được để trống').max(100),
  headline: z.string().min(1, 'Tiêu đề chính không được để trống').max(150),
  subheadline: z.string().min(1, 'Tiêu đề phụ không được để trống').max(500),
  cta_primary_text: z.string().min(1, 'Nút chính không được để trống').max(50),
  cta_primary_link: z.string().min(1, 'Link nút chính không được để trống').max(200),
  cta_secondary_text: z.string().min(1, 'Nút phụ không được để trống').max(50),
  cta_secondary_link: z.string().min(1, 'Link nút phụ không được để trống').max(200),
  stats: z
    .array(
      z.object({
        label: z.string().min(1, 'Nhãn số liệu không được để trống'),
        value: z.string().min(1, 'Giá trị số liệu không được để trống'),
      })
    )
    .max(5)
    .default([]),
});

export const commitmentItemSchema = z.object({
  title: z.string().min(1, 'Tiêu đề cam kết không được để trống').max(100),
  description: z.string().min(1, 'Mô tả cam kết không được để trống').max(300),
  icon: z.string().default('shield'),
});

export const commitmentsSchema = z.object({
  heading: z.string().min(1, 'Tiêu đề không được để trống').max(100),
  description: z.string().max(300).default(''),
  items: z.array(commitmentItemSchema).min(1, 'Cần ít nhất 1 cam kết').max(6),
});

export const aboutBlockSchema = z.object({
  tagline: z.string().max(100).default('Về MISE JAPAN'),
  title: z.string().min(1, 'Tiêu đề giới thiệu không được để trống').max(150),
  paragraph1: z.string().min(1, 'Đoạn văn 1 không được để trống'),
  paragraph2: z.string().default(''),
  image_url: z.string().url('URL ảnh không hợp lệ').or(z.literal('')),
});

export const ctaFinalSchema = z.object({
  title: z.string().min(1, 'Tiêu đề CTA không được để trống').max(150),
  description: z.string().max(300).default(''),
  button_text: z.string().min(1, 'Nút bấm không được để trống').max(50),
  button_link: z.string().min(1, 'Link không được để trống').max(200),
});

export const policySchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(1, 'Đường dẫn (slug) không được để trống').regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang'),
  title: z.string().min(1, 'Tiêu đề không được để trống').max(200),
  content_markdown: z.string().min(1, 'Nội dung markdown không được để trống'),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

export const faqSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.string().min(1, 'Danh mục không được để trống').default('chung'),
  question: z.string().min(1, 'Câu hỏi không được để trống').max(300),
  answer: z.string().min(1, 'Câu trả lời không được để trống'),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const menuItemSchema = z.object({
  id: z.string().uuid().optional(),
  location: z.enum(['header', 'footer']).default('header'),
  label: z.string().min(1, 'Tên menu không được để trống').max(100),
  url: z.string().min(1, 'Đường dẫn không được để trống').max(200),
  target: z.enum(['_self', '_blank']).default('_self'),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const popupSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Tiêu đề popup không được để trống').max(150),
  type: z.enum(['modal', 'top_bar', 'bottom_bar']).default('modal'),
  content: z.object({
    message: z.string().min(1, 'Nội dung thông báo không được để trống'),
    image_url: z.string().url().optional().or(z.literal('')),
    button_text: z.string().optional().or(z.literal('')),
    button_url: z.string().optional().or(z.literal('')),
    bg_color: z.string().optional().or(z.literal('')),
  }),
  is_active: z.boolean().default(false),
  frequency: z.enum(['once', 'every_session', 'always']).default('once'),
  start_date: z.string().optional().nullable().or(z.literal('')),
  end_date: z.string().optional().nullable().or(z.literal('')),
});
