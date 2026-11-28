# 🗾 TỔNG QUAN DỰ ÁN & PHÂN TÍCH CHỨC NĂNG HỆ THỐNG
**Website Giới thiệu Sản phẩm & Quản lý Đợt Order Hàng Nhật**  
*Mã dự án*: `website-japan-order`  
*Thiết kế*: Phong cách Nhật Bản tối giản (Japanese Minimalism / Wabi-sabi), hạn chế icon "vibe code", giàu khoảng trắng ("ma"), con dấu đỏ Hanko.

---

## 1. MỤC TIÊU DỰ ÁN

Hệ thống được xây dựng phục vụ mô hình kinh doanh order hàng xách tay / bay chuyên tuyến Nhật Bản (mỹ phẩm, đồ gia dụng, thực phẩm khô, trà đạo...) với 2 phân hệ độc lập:
1. **Public Storefront (`/`)**: Khách hàng tìm kiếm, xem chi tiết sản phẩm, theo dõi các đợt order định kỳ (Tokyo, Osaka, Kyoto...), gửi đơn đặt hàng không cần đăng ký tài khoản rườm rà, và trò chuyện realtime với chủ shop thông qua chatbox lưu lịch sử vĩnh viễn trên thiết bị.
2. **Admin Operations Panel (`/admin`)**: Chủ shop đăng tải sản phẩm, mở/đóng đợt gom hàng, gán sản phẩm vào đợt với tỷ giá JPY-VND và giới hạn số lượng, quản lý luồng trạng thái đơn hàng (từ Mới -> Đã cọc -> Đã mua tại Nhật -> Bay về VN -> Hoàn tất), ghi nhận khách ngoài (Zalo/Facebook), và trực chat realtime đa phòng khách.

---

## 2. PHÂN TÍCH CHỨC NĂNG CHI TIẾT (FUNCTIONAL SPECIFICATIONS)

### 2.1 PHÂN HỆ KHÁCH HÀNG (PUBLIC STOREFRONT)

| Mã CN | Tên Chức Năng | Route | Mô Tả Nghiệp Vụ & Tương Tác |
|---|---|---|---|
| **PUB-01** | **Trang chủ Nhật Tối Giản** | `/` | - Hero giới thiệu thương hiệu phong cách Wabi-sabi, font Serif Nhật (Shippori Mincho).<br>- Block hiển thị đợt gom hàng đang mở (`status = 'open'`) kèm đồng hồ đếm ngược ngày đóng đợt.<br>- Lưới sản phẩm nổi bật (`is_featured = true`).<br>- Khối triết lý dịch vụ, cam kết xuất xứ bay 100% nội địa Nhật, Hanko stamp và CTA mở chat. |
| **PUB-02** | **Danh mục & Tìm kiếm Sản phẩm** | `/san-pham` | - Lọc theo danh mục: `Tất cả`, `Mỹ phẩm`, `Gia dụng`, `Thực phẩm`, `Khác`.<br>- Tìm kiếm sản phẩm theo tên tiếng Việt hoặc tên tiếng Nhật (full-text search / pg_trgm).<br>- Card sản phẩm tỷ lệ 4:5, ảnh chụp tối giản, phân loại rõ nguồn gốc, giá tham chiếu. |
| **PUB-03** | **Chi tiết Sản phẩm Đa Chiều** | `/san-pham/[slug]` | - Bộ sưu tập ảnh sản phẩm chất lượng cao.<br>- Thông tin chi tiết: Tên Nhật, thương hiệu, quy cách, bảng thông số kỹ thuật (`specs` jsonb).<br>- Tự động kiểm tra xem sản phẩm có nằm trong đợt gom hàng nào đang mở hay không để hiển thị giá theo đợt và nút "Đặt hàng ngay".<br>- Khối nội dung bài viết chi tiết định dạng Markdown và danh sách sản phẩm gợi ý cùng loại. |
| **PUB-04** | **Theo dõi Đợt Gom Hàng (Batch)** | `/dot-order` | - Phân nhóm các đợt order: *Đang mở nhận đơn*, *Sắp mở* và *Các đợt đã đóng / hoàn tất lưu trữ*.<br>- Mỗi đợt thể hiện rõ mốc: Ngày mở, Ngày chốt gom, Ngày hàng về VN dự kiến, Tỷ giá áp dụng JPY/VND. |
| **PUB-05** | **Chi tiết Đợt Order & Giỏ gom hàng** | `/dot-order/[slug]` | - Danh mục riêng các sản phẩm được chọn gom trong đợt với mức giá JPY / VND đặc thù.<br>- Cảnh báo số lượng giới hạn (`stock_limit`).<br>- Cho phép chọn nhiều sản phẩm trực tiếp từ đợt và chuyển nhanh sang trang thanh toán đặt cọc. |
| **PUB-06** | **Đặt Hàng Không Cần Đăng Ký** | `/dat-hang` | - Biểu mẫu nhập liệu tối giản: Họ tên, Số điện thoại / Zalo, Địa chỉ nhận hàng, Danh sách sản phẩm muốn order.<br>- Hỗ trợ pre-fill tự động qua tham số URL (`?product=...` hoặc `?batch=...`).<br>- Sinh mã đơn hàng tự động duy nhất (`DH2026-xxxx`).<br>- Màn hình xác nhận thành công hướng dẫn cọc tiền và mã QR/thông tin tài khoản shop. |
| **PUB-07** | **Trang Thông Tin & Liên Hệ** | `/lien-he` | - Biểu mẫu gửi câu hỏi / yêu cầu tìm hàng hiếm nội địa Nhật.<br>- Hiển thị địa chỉ kho, số Zalo, Fanpage và tài khoản ngân hàng chính thức từ cài đặt. |
| **PUB-08** | **Chatbox Realtime Khách Hàng** | Nổi toàn trang | - Nút mở chat ký tự Kanji "話" (Thoại) hoặc "相談" (Tư vấn).<br>- Tự động cấp định danh vô danh `guest_token` lưu tại `localStorage` vĩnh viễn.<br>- Khách rời trang hoặc quay lại sau nhiều ngày vẫn bảo lưu toàn bộ lịch sử trò chuyện.<br>- Nhận tin nhắn phản hồi từ Admin theo thời gian thực qua Supabase Realtime WebSocket. |

---

### 2.2 PHÂN HỆ QUẢN TRỊ VIÊN (ADMIN OPERATIONS)

| Mã CN | Tên Chức Năng | Route | Mô Tả Nghiệp Vụ & Tương Tác |
|---|---|---|---|
| **ADM-01** | **Xác thực Bảo mật Admin** | `/admin/login` | - Đăng nhập bằng Email & Mật khẩu dành riêng cho ban quản trị.<br>- Middleware Next.js kiểm tra chặt chẽ `app_metadata.role == 'admin'` trước khi cho phép vào khu vực quản trị.<br>- Tự động chuyển hướng nếu người dùng thông thường cố gắng truy cập. |
| **ADM-02** | **Bảng Điều Khiển Tổng Quan (Dashboard)**| `/admin` | - 4 thẻ chỉ số nhanh: Số đợt gom đang mở, Đơn hàng mới chờ duyệt, Khách đang nhắn tin chưa đọc, Tổng số đơn phát sinh trong ngày.<br>- Danh sách đơn hàng mới nhất cần xử lý.<br>- Danh sách hội thoại khách hàng mới nhất. |
| **ADM-03** | **Quản Lý Sản Phẩm (CRUD)** | `/admin/san-pham` | - Danh sách sản phẩm hỗ trợ tìm kiếm, lọc theo trạng thái ẩn/hiện, phân loại.<br>- Form thêm/sửa sản phẩm: Tên tiếng Việt, Tên tiếng Nhật, Slug tự sinh, Danh mục, Trọng lượng, Ảnh upload, Trình soạn thảo mô tả Markdown, Trình biên tập bảng thông số động Key-Value.<br>- Bật/tắt trạng thái nổi bật (`is_featured`) và hiển thị (`is_active`). |
| **ADM-04** | **Quản Lý Đợt Gom Hàng** | `/admin/dot-order` | - Tạo mới, chỉnh sửa thông tin đợt: Tiêu đề, Thời gian mở/chốt/dự kiến về, Tỷ giá quy đổi, Ghi chú cước hàng không.<br>- Chuyển đổi trạng thái đợt gom: `draft` -> `open` -> `closed` -> `completed` -> `cancelled`. |
| **ADM-05** | **Gán Sản Phẩm Vào Đợt Order** | `/admin/dot-order/[id]/san-pham` | - Giao diện 2 cột kéo thả / click chuyển đổi giữa danh mục kho và danh mục đợt.<br>- Thiết lập giá riêng từng đợt (JPY và VND), giới hạn số lượng (`stock_limit`), ghi chú riêng.<br>- Sắp xếp thứ tự ưu tiên hiển thị. |
| **ADM-06** | **Quản Lý Đơn Hàng Toàn Diện** | `/admin/don-hang` | - Lọc đơn hàng theo tab trạng thái: `Mới`, `Đã xác nhận`, `Đã cọc`, `Đã mua tại Nhật`, `Đang bay về`, `Đã về kho`, `Hoàn tất`, `Đã huỷ`.<br>- Chi tiết đơn hàng: Cập nhật tiền cọc, ghi chú nội bộ, thay đổi trạng thái.<br>- Chức năng **"Tạo đơn thủ công"**: Phục vụ việc khách nhắn tin chốt đơn qua Zalo, Facebook cá nhân hoặc gọi điện thoại trực tiếp. |
| **ADM-07** | **Sổ Tay Khách Hàng (CRM mini)** | `/admin/khach-hang` | - Danh sách tổng hợp khách hàng với Tên, Số điện thoại, Link Zalo/Facebook, Địa chỉ nhận hàng.<br>- Thống kê lịch sử đơn hàng, tổng chi tiêu tích luỹ và liên kết trực tiếp tới phòng chat của khách. |
| **ADM-08** | **Hộp Thư Chat Realtime (Admin Inbox)** | `/admin/chat` | - Giao diện đa phòng chat 2 cột: Danh sách phòng chat sắp xếp theo tin nhắn mới nhất, badge đếm tin chưa đọc.<br>- Khung hội thoại realtime: Trả lời tức thời cho từng khách hàng, tự động xóa cờ chưa đọc khi admin mở phòng chat.<br>- Tích hợp thông báo trình duyệt (Browser Notification API) khi có tin nhắn mới từ khách. |
| **ADM-09** | **Cài Đặt Cửa Hàng** | `/admin/cai-dat` | - Tên shop, số điện thoại hotline, số Zalo hỗ trợ, địa chỉ kho gửi hàng, thông tin số tài khoản nhận tiền cọc.<br>- Cấu hình cước vận chuyển mặc định nội địa. |

---

## 3. THIẾT KẾ KIẾN TRÚC & CÔNG NGHỆ ÁP DỤNG

### 3.1 Cấu trúc Công nghệ
- **Frontend / Fullstack Framework**: Next.js 15 (App Router, Server Actions, Server Components, Streaming Suspense).
- **Ngôn ngữ**: TypeScript 5 nghiêm ngặt (Strict Mode, Type-safe Schemas).
- **Styling**: Tailwind CSS v4 kết hợp Design System Nhật Bản tự xây dựng:
  - Màu nền: `--color-paper` (`#FAF9F7`), `--color-paper-warm` (`#F5F3EF`).
  - Màu mực: `--color-ink` (`#1A1A1A`), `--color-ink-mute` (`#6B6B6B`).
  - Điểm nhấn: `--color-vermilion` (`#C73E1D` - đỏ son con dấu Hanko).
  - Phông chữ: `Shippori Mincho` (tiêu đề trang trọng phong cách Nhật) và `Zen Kaku Gothic New` (nội dung rõ nét, hiện đại).
- **Backend & Database**: Supabase PostgreSQL 15:
  - Row Level Security (RLS) bảo vệ từng bản ghi.
  - Supabase Realtime Channels (PostgreSQL WAL changes & Broadcast).
  - Supabase Storage (Buckets: `product-images`, `batch-covers`).
- **Validation**: Zod + React Hook Form.

### 3.2 Luồng Dữ Liệu & Bảo Mật (RLS Model)
1. **Khách vãng lai**:
   - Truy vấn `products`: Chỉ xem được các sản phẩm có `is_active = true`.
   - Truy vấn `order_batches`: Chỉ xem được các đợt có trạng thái `open`, `closed`, `completed`.
   - Gửi đơn hàng `orders`: Chỉ có quyền `INSERT`, không thể xem danh sách đơn của người khác.
   - Chat realtime: Sử dụng API Route kết hợp Service Role key phía server để kiểm tra `guest_token`, đảm bảo an toàn tuyệt đối và không lộ quyền database ra ngoài client.
2. **Quản trị viên (Admin)**:
   - Được gắn `app_metadata.role = 'admin'` tại Supabase Auth.
   - Có toàn quyền CRUD trên tất cả các bảng thông qua chính sách RLS `is_admin()`.

---

## 4. KẾ HOẠCH BÀN GIAO & TIẾP CẬN TRIỂN KHAI

Hệ thống được tổ chức hoàn chỉnh thành thư mục độc lập `/Users/hidra/Downloads/website-japan-order` bao gồm:
1. Bộ tài liệu phân tích kỹ thuật và sơ đồ database (`docs/`).
2. Toàn bộ mã nguồn Next.js 15 App Router theo chuẩn module hóa.
3. Bộ migrations SQL + seed data hàng mẫu cho Supabase.
4. Giao diện công phu, chuẩn thẩm mỹ Nhật Bản sẵn sàng chạy thử và triển khai production trên Vercel.
