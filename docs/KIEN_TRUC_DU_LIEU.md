# 🏛️ TỔNG HỢP KIẾN TRÚC DỮ LIỆU & SCHEMA SUPABASE
**Dự án**: Website Giới thiệu Sản phẩm & Đợt Order Hàng Nhật (`website-japan-order`)

---

## 1. SƠ ĐỒ QUAN HỆ BẢNG (ERD - ENTITY RELATIONSHIP)

```
┌────────────────────────┐
│     order_batches      │
├────────────────────────┤
│ id (PK)                │◀───┐
│ slug (UQ)              │    │
│ title                  │    │
│ status                 │    │
│ exchange_rate          │    │
│ open_at, close_at      │    │
└────────────────────────┘    │
             │                │
             │ 1:N            │ 1:N
             ▼                │
┌────────────────────────┐    │
│     batch_products     │    │
├────────────────────────┤    │
│ id (PK)                │    │
│ batch_id (FK) ─────────┘    │
│ product_id (FK) ───────┐    │
│ price_jpy, price_vnd   │    │
│ stock_limit, note      │    │
└────────────────────────┘    │
             │                │
             │ N:1            │
             ▼                │
┌────────────────────────┐    │
│        products        │    │
├────────────────────────┤    │
│ id (PK) ◀──────────────┘    │
│ slug (UQ)              │    │
│ name, name_jp          │    │
│ category               │    │
│ specs (jsonb)          │    │
│ images (text[])        │    │
│ is_active, is_featured │    │
└────────────────────────┘    │
                              │
                              │
┌────────────────────────┐    │
│       customers        │    │
├────────────────────────┤    │
│ id (PK)                │◀───┼──────────┐
│ name                   │    │          │
│ phone, zalo, facebook  │    │          │
│ address, note          │    │          │
└────────────────────────┘    │          │
             │                │          │
             │ 1:N            │          │
             ▼                │          │ 1:N
┌────────────────────────┐    │          │
│         orders         │    │          │
├────────────────────────┤    │          │
│ id (PK)                │    │          │
│ code (UQ: DH2026-xxxx) │    │          │
│ customer_id (FK) ──────┼────┼──────────┘
│ batch_id (FK) ─────────┼────┘
│ items (jsonb)          │
│ subtotal, total        │
│ deposit                │
│ status (enum)          │
└────────────────────────┘

┌────────────────────────┐
│       chat_rooms       │
├────────────────────────┤
│ id (PK)                │◀───┐
│ guest_token (UQ)       │    │
│ customer_id (FK)       │    │
│ last_message_at        │    │
│ unread_for_admin       │    │
│ unread_for_guest       │    │
└────────────────────────┘    │
             │                │ 1:N
             │ 1:N            │
             ▼                │
┌────────────────────────┐    │
│        messages        │    │
├────────────────────────┤    │
│ id (PK)                │    │
│ room_id (FK) ──────────┼────┘
│ sender_type            │
│ sender_name            │
│ content                │
│ is_read                │
└────────────────────────┘
```

---

## 2. CHI TIẾT TỪNG BẢNG & TRƯỜNG DỮ LIỆU

### 2.1 Bảng `products` (Kho sản phẩm nội địa Nhật)
- `id` (UUID, Primary Key): Định danh duy nhất.
- `slug` (TEXT, Unique): Đường dẫn thân thiện cho SEO (ví dụ: `nuoc-than-sk-ii-facial-treatment-essence`).
- `name` (TEXT, Not Null): Tên tiếng Việt của sản phẩm.
- `name_jp` (TEXT): Tên tiếng Nhật nguyên bản (giúp khách dễ tra cứu bao bì chuẩn).
- `short_desc` (TEXT): Đoạn tóm tắt ngắn gọn hiển thị trên card sản phẩm.
- `description` (TEXT): Mô tả chi tiết (hỗ trợ định dạng Markdown, công dụng, thành phần, cách dùng).
- `brand` (TEXT): Thương hiệu (ví dụ: Shiseido, SK-II, Tiger, Hario, Koyamaen).
- `origin` (TEXT): Nguồn gốc (mặc định: `Nhật Bản`).
- `category` (TEXT): Danh mục chính (`my-pham`, `gia-dung`, `thuc-pham`, `khac`).
- `images` (TEXT[]): Mảng liên kết ảnh lưu tại Supabase Storage hoặc CDN.
- `specs` (JSONB): Thuộc tính động dạng key-value (Dung tích, Hạn dùng, Loại da, Chỉ số chống nắng...).
- `is_active` (BOOLEAN): Trạng thái hiển thị công khai (ẩn/hiện).
- `is_featured` (BOOLEAN): Ghim lên khu vực nổi bật của trang chủ.
- `sort_order` (INT): Thứ tự sắp xếp thủ công.
- `created_at`, `updated_at` (TIMESTAMPTZ): Thời điểm khởi tạo và sửa đổi.

### 2.2 Bảng `order_batches` (Các đợt gom hàng theo chuyến bay)
- `id` (UUID, Primary Key): Mã đợt gom hàng.
- `slug` (TEXT, Unique): URL đợt gom (ví dụ: `dot-order-tokyo-thang-12-2026`).
- `title` (TEXT, Not Null): Tiêu đề đợt order.
- `description` (TEXT): Chi tiết hành trình mua sắm, ngày bay, lưu ý gom hàng.
- `cover_image` (TEXT): Ảnh bìa đặc trưng (Tokyo, Kyoto, Ginza...).
- `open_at` (TIMESTAMPTZ): Ngày bắt đầu mở nhận đơn.
- `close_at` (TIMESTAMPTZ): Ngày chốt đơn để đi mua hàng.
- `expected_arrival` (TIMESTAMPTZ): Ngày hàng dự kiến về đến Việt Nam và bắt đầu ship.
- `status` (ENUM `batch_status`):
  - `draft`: Đang chuẩn bị, chưa công bố.
  - `open`: Đang mở nhận cọc và chốt đơn.
  - `closed`: Đã đóng gom, đang gom mua tại Nhật.
  - `completed`: Hàng đã về và giao hoàn tất.
  - `cancelled`: Đợt gom bị huỷ.
- `shipping_note` (TEXT): Lưu ý chính sách vận chuyển hàng không và cước nội địa.
- `exchange_rate` (NUMERIC(10,2)): Tỷ giá JPY/VND áp dụng cho đợt gom (ví dụ: 175.00).

### 2.3 Bảng `batch_products` (Sản phẩm trong từng đợt)
- `id` (UUID, Primary Key).
- `batch_id` (UUID, Foreign Key -> `order_batches.id`).
- `product_id` (UUID, Foreign Key -> `products.id`).
- `price_jpy` (INT): Giá niêm yết theo đồng Yên Nhật.
- `price_vnd` (INT): Giá quy đổi sang VNĐ (đã bao gồm công mua + cước bay).
- `stock_limit` (INT): Giới hạn số lượng nhận gom (null = không giới hạn).
- `note` (TEXT): Ghi chú riêng cho sản phẩm trong đợt này.
- `is_available` (BOOLEAN): Còn nhận gom hay đã hết suất.

### 2.4 Bảng `orders` (Đơn hàng gom)
- `id` (UUID, Primary Key).
- `code` (TEXT, Unique): Mã đơn định dạng tự động `DH2026-0001` sinh bởi PostgreSQL Sequence & Trigger.
- `customer_id` (UUID, Nullable, Foreign Key -> `customers.id`).
- `batch_id` (UUID, Nullable, Foreign Key -> `order_batches.id`).
- `customer_name` (TEXT): Tên khách hàng tại thời điểm đặt.
- `customer_phone` (TEXT): SĐT / Zalo liên hệ.
- `items` (JSONB): Mảng sản phẩm đã chọn `[{ product_id, name, qty, price_vnd }]`.
- `subtotal` (INT): Tiền hàng.
- `shipping_fee` (INT): Phí vận chuyển nội địa Việt Nam.
- `total` (INT): Tổng tiền cần thanh toán.
- `deposit` (INT): Số tiền khách đã cọc trước.
- `status` (ENUM `order_status`): `new`, `confirmed`, `deposited`, `ordered`, `shipping`, `arrived`, `done`, `cancelled`.
- `admin_note` (TEXT): Ghi chú xử lý nội bộ của chủ shop.
- `source` (TEXT): Kênh phát sinh đơn (`web`, `zalo`, `facebook`, `manual`).

### 2.5 Bảng `chat_rooms` & `messages` (Kênh tư vấn Realtime)
- `chat_rooms`:
  - `guest_token`: Chuỗi UUID định danh sinh tại trình duyệt khách, lưu vĩnh viễn ở localStorage.
  - `unread_for_admin` / `unread_for_guest`: Đếm số tin nhắn chưa đọc được tính toán tự động qua Trigger `on_new_message()`.
  - `last_message_at`: Cột mốc sắp xếp danh sách phòng chat tại Admin Inbox.
- `messages`:
  - `sender_type`: `guest` (khách) hoặc `admin` (chủ shop).
  - `content`: Nội dung tin nhắn văn bản.
  - `is_read`: Đánh dấu trạng thái đã xem.

---

## 3. FILE MIGRATION & SCRIPT THỰC THI

Toàn bộ các tệp SQL đã được khởi tạo chuẩn xác tại:
- `supabase/migrations/20260101000000_init.sql`: Cấu trúc bảng, kiểu dữ liệu ENUM, Indexes và Sequences.
- `supabase/migrations/20260101000100_rls.sql`: Toàn bộ chính sách Row Level Security bảo vệ quyền truy cập.
- `supabase/migrations/20260101000200_functions.sql`: Triggers cập nhật thời gian, tự sinh mã đơn hàng, đếm tin nhắn và realtime publication.
- `supabase/migrations/20260101000300_storage.sql`: Cấu hình lưu trữ ảnh Supabase Storage.
- `supabase/seed.sql`: Bộ dữ liệu mẫu phong phú các mặt hàng Nhật chất lượng cao (SK-II, Anessa, LuLuLun, Matcha Uji, Hario, Tiger) và 2 đợt gom hàng thực tế.
