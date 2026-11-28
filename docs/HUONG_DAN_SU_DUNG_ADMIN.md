# 📘 HƯỚNG DẪN VẬN HÀNH DÀNH CHO ADMIN (USER MANUAL)
**Website Giới thiệu Sản phẩm & Đợt Order Hàng Nhật**

Tài liệu hướng dẫn chủ shop / người vận hành sử dụng bảng điều khiển quản trị (`/admin`) một cách hiệu quả, chuyên nghiệp.

---

## 1. ĐĂNG NHẬP & BẢO MẬT
1. Truy cập đường dẫn: `https://your-domain.com/admin/login` (hoặc `http://localhost:3000/admin/login` khi chạy local).
2. Nhập Email và Mật khẩu của tài khoản Admin được cấp.
3. Sau khi xác thực thành công, hệ thống tự động chuyển bạn đến **Bảng điều khiển tổng quan** (`/admin`).

> **Lưu ý**: Tài khoản admin phải được gắn quyền `role: 'admin'` trong metadata của Supabase Auth. Các tài khoản thường hoặc người dùng vãng lai sẽ bị chặn hoàn toàn bởi Middleware.

---

## 2. QUẢN LÝ SẢN PHẨM (`/admin/san-pham`)

### 2.1 Thêm sản phẩm mới
1. Nhấn nút **"Thêm sản phẩm"** ở góc phải màn hình.
2. Điền các trường thông tin:
   - **Tên sản phẩm**: Tên tiếng Việt rõ ràng (ví dụ: *Nước thần SK-II Facial Treatment Essence 230ml*).
   - **Tên tiếng Nhật**: Tên kanji/katakana in trên bao bì Nhật (ví dụ: *SK-II フェイシャル トリートメント エッセンス*).
   - **Slug**: Tự động sinh từ tên hoặc chỉnh sửa theo ý muốn.
   - **Danh mục**: Chọn 1 trong 4 nhóm: *Mỹ phẩm*, *Gia dụng*, *Thực phẩm*, *Khác*.
   - **Thương hiệu & Xuất xứ**: Ví dụ Shiseido, Rohto, Uji Kyoto...
   - **Mô tả ngắn**: Hiển thị trên thẻ sản phẩm ở trang chủ và danh mục.
   - **Mô tả chi tiết**: Soạn thảo công dụng, hướng dẫn sử dụng, phân tích thành phần (hỗ trợ định dạng Markdown).
   - **Thông số kỹ thuật (Specs)**: Thêm các dòng thuộc tính động (Dung tích, Hạn sử dụng, Quy cách đóng gói...).
   - **Hình ảnh**: Chọn nhiều ảnh sản phẩm sắc nét.
   - **Nổi bật (Featured)**: Bật để đưa sản phẩm ra trang chủ.
   - **Trạng thái hiển thị (Active)**: Bật để cho phép khách xem trên web.

---

## 3. QUẢN LÝ ĐỢT GOM HÀNG (`/admin/dot-order`)

Mỗi chuyến hàng sang Nhật mua sắm hoặc đợt gom hàng được quản lý theo một "Đợt order" (Batch).

### 3.1 Khởi tạo đợt gom
1. Nhấn **"Tạo đợt order mới"**.
2. Nhập Tiêu đề đợt (ví dụ: *Đợt order Tokyo & Ginza — Tháng 12/2026*).
3. Thiết lập 3 mốc thời gian quan trọng:
   - **Mở nhận đơn**: Ngày bắt đầu công khai nhận khách đặt.
   - **Chốt đơn (Đóng đợt)**: Ngày dừng nhận cọc để đi mua sắm tại Nhật.
   - **Dự kiến về VN**: Ngày hàng hạ cánh và bắt đầu đóng gói giao cho khách.
4. Nhập **Tỷ giá quy đổi JPY/VND** tham chiếu cho đợt gom.
5. Chọn trạng thái: Ban đầu để `draft` (Bản nháp), khi sẵn sàng nhận đơn chuyển sang `open` (Đang mở).

### 3.2 Gán sản phẩm vào đợt (`/admin/dot-order/[id]/san-pham`)
1. Chọn đợt order cần sắp xếp sản phẩm.
2. Từ danh sách sản phẩm chung, chọn các món sẽ gom trong đợt này.
3. Nhập **Giá tiền Yên (JPY)** và **Giá tiền Việt (VND)** (đã bao gồm tiền công + cước bay xách tay).
4. Thiết lập **Số lượng giới hạn** nếu món hàng đó bị giới hạn lượt mua tại siêu thị Nhật (ví dụ: mỗi khách chỉ được mua tối đa 15 hộp Matcha).

---

## 4. QUẢN LÝ ĐƠN HÀNG (`/admin/don-hang`)

Hệ thống hỗ trợ quản lý xuyên suốt vòng đời đơn hàng:

```
[Mới đặt] ──▶ [Đã xác nhận] ──▶ [Đã cọc] ──▶ [Đã mua tại Nhật]
    │                                                │
    ▼                                                ▼
 [Đã huỷ]                           [Đang bay về VN] ──▶ [Đã về kho] ──▶ [Hoàn tất]
```

### 4.1 Xử lý đơn đặt từ Website
- Khi khách đặt qua form web, đơn hàng sẽ có trạng thái `new` (Mới).
- Admin kiểm tra số điện thoại/Zalo, liên hệ khách để hướng dẫn chuyển khoản cọc (thường là 50% hoặc 100%).
- Sau khi nhận được tiền cọc, mở chi tiết đơn hàng, nhập số tiền cọc vào ô **"Tiền cọc"** và đổi trạng thái sang `deposited` (Đã cọc).

### 4.2 Tạo đơn thủ công cho khách chốt qua Zalo / Facebook
- Khách hàng thường nhắn tin chốt đơn trực tiếp qua Zalo hoặc Facebook cá nhân.
- Admin nhấn nút **"Tạo đơn thủ công"**:
  - Nhập Tên và Số điện thoại khách.
  - Chọn sản phẩm khách muốn lấy và số lượng.
  - Hệ thống tự động tính tổng tiền, admin nhập số tiền cọc khách vừa chuyển và lưu đơn.

---

## 5. HỘP THƯ CHAT TRỰC TUYẾN (`/admin/chat`)

- Cột bên trái hiển thị danh sách tất cả các khách hàng đang nhắn tin, sắp xếp theo tin mới nhất.
- Khách mới có tin nhắn chưa đọc sẽ có số đếm unread nổi bật.
- Bấm vào phòng chat để trả lời khách hàng ngay lập tức. Hệ thống đồng bộ thời gian thực (Realtime), khách ở trang web sẽ nhận được câu trả lời tức thì mà không cần tải lại trang.

---

## 6. CÀI ĐẶT CỬA HÀNG (`/admin/cai-dat`)
- Cập nhật số điện thoại Hotline, Zalo tư vấn, Fanpage, Địa chỉ kho hàng.
- Cập nhật Số tài khoản ngân hàng nhận tiền cọc (thông tin này sẽ xuất hiện tự động trên màn hình đặt hàng thành công của khách).
- Cài đặt phí ship mặc định nội địa.
