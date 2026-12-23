import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1, 'Tên sản phẩm không được để trống').max(200),
  slug: z.string().max(200).optional().or(z.literal('')),
  name_jp: z.string().max(200).optional().nullable(),
  short_desc: z.string().max(300).optional().nullable(),
  description: z.string().optional().nullable(),
  brand: z.string().max(100).optional().nullable(),
  origin: z.string().default('Nhật Bản'),
  category: z.enum(['my-pham', 'gia-dung', 'thuc-pham', 'khac']),
  images: z.array(z.string().trim().url('URL ảnh không hợp lệ')).max(8).default([]),
  specs: z.record(z.coerce.string()).default({}),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const batchSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().max(200).optional().or(z.literal('')),
  title: z.string().min(1, 'Tiêu đề không được để trống').max(200),
  description: z.string().optional().nullable(),
  cover_image: z.string().url().optional().nullable().or(z.literal('')),
  open_at: z.string().min(1, 'Vui lòng chọn ngày mở'),
  close_at: z.string().min(1, 'Vui lòng chọn ngày đóng'),
  expected_arrival: z.string().optional().nullable().or(z.literal('')),
  status: z.enum(['draft', 'open', 'closed', 'completed', 'cancelled']).default('draft'),
  shipping_note: z.string().optional().nullable(),
  exchange_rate: z.number().positive().optional().nullable(),
});

export const orderFormSchema = z.object({
  customer_name: z.string().min(2, 'Vui lòng nhập tên của bạn'),
  customer_phone: z.string().min(9, 'Số điện thoại không hợp lệ').max(15),
  customer_zalo: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  batch_id: z.string().optional().nullable(),
  items: z.array(
    z.object({
      product_id: z.string().min(1),
      name: z.string().min(1, 'Tên sản phẩm không được để trống'),
      qty: z.number().int().positive(),
      price_vnd: z.number().int().nonnegative(),
      is_custom: z.boolean().optional(),
      link: z.string().optional().nullable(),
      note: z.string().optional().nullable(),
    })
  ).min(1, 'Vui lòng chọn ít nhất 1 sản phẩm'),
  admin_note: z.string().optional().nullable(),
  shipping_fee: z.number().int().default(30000),
});

export const contactSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập tên'),
  phone: z.string().optional().nullable(),
  email: z.string().email('Email không hợp lệ').optional().nullable().or(z.literal('')),
  content: z.string().min(5, 'Nội dung tối thiểu 5 ký tự'),
});
