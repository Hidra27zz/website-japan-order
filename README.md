# 🇯🇵 Website Giới thiệu Sản phẩm & Đợt Order Hàng Nhật (MISE)

Dự án website bán hàng & gom order hàng xách tay nội địa Nhật Bản (mỹ phẩm, đồ gia dụng, thực phẩm Uji Kyoto...). Thiết kế theo phong cách **Japanese Minimalism / Wabi-sabi**, tinh giản icon "vibe code", giàu khoảng trắng ("ma"), con dấu đỏ Hanko và font chữ Nhật trang nhã.

---

## 📂 Vị trí Thư Mục Dự Án
```
/Users/hidra/Downloads/website-japan-order
```

## 📑 Tài Liệu Phân Tích & Hướng Dẫn
Hệ thống tài liệu đầy đủ đã được biên soạn và lưu tại thư mục `docs/`:
1. [Phân Tích Chức Năng Chi Tiết](file:///Users/hidra/Downloads/website-japan-order/docs/PHAN_TICH_CHUC_NANG.md): Mô tả toàn bộ chức năng nhánh Khách hàng (Storefront) & Quản trị (Admin Panel).
2. [Kiến Trúc Dữ Liệu & Database Schema](file:///Users/hidra/Downloads/website-japan-order/docs/KIEN_TRUC_DU_LIEU.md): Sơ đồ ERD, thiết kế bảng PostgreSQL Supabase, Trigger & RLS Policies.
3. [Hướng Dẫn Sử Dụng Admin](file:///Users/hidra/Downloads/website-japan-order/docs/HUONG_DAN_SU_DUNG_ADMIN.md): Cẩm nang dành cho chủ shop quản lý đơn, gom hàng, tạo đơn thủ công và chat realtime.

---

## 🛠️ Tech Stack & Kiến Trúc
- **Framework**: Next.js 15 (App Router, Server Actions, Server Components)
- **Language**: TypeScript 5 (Strict Mode)
- **Styling**: Tailwind CSS v4 với Color Tokens Nhật Bản (`--color-paper`, `--color-ink`, `--color-vermilion`)
- **Database & Auth**: Supabase PostgreSQL 15, Supabase Auth, Row Level Security (RLS)
- **Realtime Chat**: Supabase Realtime Channels + REST API Route (Service Role)
- **Validation**: Zod + React Hook Form

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Thử (Quick Start)

### 1. Khởi chạy Development Server
```bash
cd /Users/hidra/Downloads/website-japan-order
npm run dev
```
Mở trình duyệt truy cập:
- **Trang chủ Khách hàng**: `http://localhost:3000`
- **Danh sách sản phẩm**: `http://localhost:3000/san-pham`
- **Đợt gom hàng**: `http://localhost:3000/dot-order`
- **Form đặt hàng nhanh**: `http://localhost:3000/dat-hang`
- **Liên hệ**: `http://localhost:3000/lien-he`
- **Bảng điều khiển Admin**: `http://localhost:3000/admin`
- **Đăng nhập Admin**: `http://localhost:3000/admin/login`

### 2. Thiết lập Supabase Database (Khi sẵn sàng)
1. Tạo project trên [Supabase](https://supabase.com).
2. Vào **SQL Editor** và chạy lần lượt 4 file migration trong thư mục `supabase/migrations/`:
   - `20260101000000_init.sql` (Cấu trúc bảng, index, sequence)
   - `20260101000100_rls.sql` (Chính sách bảo mật RLS)
   - `20260101000200_functions.sql` (Triggers cập nhật, sinh mã đơn `DH2026-xxxx`, đếm tin unread)
   - `20260101000300_storage.sql` (Bucket ảnh `product-images`, `batch-covers`)
   - `seed.sql` (Dữ liệu sản phẩm mẫu SK-II, Anessa, LuLuLun, Matcha Uji, Hario, Tiger...)
3. Cập nhật biến môi trường trong `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
   ```
4. Gán quyền admin cho tài khoản quản trị:
   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
   where email = 'your-admin-email@example.com';
   ```

---

## 📦 Kiểm Thử Bản Build Production
Dự án đã pass 100% Typecheck và Production Build:
```bash
npm run build
npm run start
```
