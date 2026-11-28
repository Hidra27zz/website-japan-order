# 🧪 Danh sách Test Case — Website Order Hàng Nhật

> Format: **ID** · **Mô tả** · **Bước thực hiện** · **Kết quả mong đợi** · **Độ ưu tiên** (P0 = bắt buộc, P1 = quan trọng, P2 = nice-to-have)
> Loại: **F** = Functional, **S** = Security, **UI** = Giao diện, **E** = Edge case, **P** = Performance, **A** = Accessibility

---

## 📑 Mục lục

1. [Public — Trang chủ & Layout](#1-public--trang-chủ--layout)
2. [Public — Danh sách & Chi tiết sản phẩm](#2-public--danh-sách--chi-tiết-sản-phẩm)
3. [Public — Đợt order](#3-public--đợt-order)
4. [Public — Form đặt hàng](#4-public--form-đặt-hàng)
5. [Public — Tra cứu đơn hàng](#5-public--tra-cứu-đơn-hàng)
6. [Public — Trang liên hệ](#6-public--trang-liên-hệ)
7. [Chat — Phía khách](#7-chat--phía-khách)
8. [Chat — Phía admin](#8-chat--phía-admin)
9. [Admin — Auth & Phân quyền](#9-admin--auth--phân-quyền)
10. [Admin — Dashboard](#10-admin--dashboard)
11. [Admin — CRUD Sản phẩm](#11-admin--crud-sản-phẩm)
12. [Admin — CRUD Đợt order](#12-admin--crud-đợt-order)
13. [Admin — Quản lý đơn hàng](#13-admin--quản-lý-đơn-hàng)
14. [Admin — Quản lý khách hàng](#14-admin--quản-lý-khách-hàng)
15. [Admin — Cài đặt](#15-admin--cài-đặt)
16. [Database & RLS (Security)](#16-database--rls-security)
17. [Bảo mật & Chống lạm dụng](#17-bảo-mật--chống-lạm-dụng)
18. [Storage & Upload ảnh](#18-storage--upload-ảnh)
19. [Notification (Telegram/Email)](#19-notification-telegramemail)
20. [SEO & Metadata](#20-seo--metadata)
21. [Responsive & Cross-browser](#21-responsive--cross-browser)
22. [Accessibility (a11y)](#22-accessibility-a11y)
23. [Performance](#23-performance)
24. [Edge cases & Data integrity](#24-edge-cases--data-integrity)
25. [Regression — Smoke test trước deploy](#25-regression--smoke-test-trước-deploy)

---

## 1. Public — Trang chủ & Layout

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-HOME-01 | Trang chủ load thành công | Truy cập `/` | Hiển thị đầy đủ 6 sections, không lỗi console | F | P0 |
| PUB-HOME-02 | Section "Đợt order đang mở" hiển thị đúng | Có ít nhất 1 batch `status='open'` | Hiển thị batch đó (tối đa 2), có countdown, ảnh cover | F | P0 |
| PUB-HOME-03 | Không có đợt mở → empty state | Xoá hết batch `open` | Hiển thị "Hiện chưa có đợt order mở" thay vì section trống | F | P1 |
| PUB-HOME-04 | Sản phẩm nổi bật hiển thị | Có ≥1 SP `is_featured=true` | Hiển thị tối đa 6 SP dạng grid | F | P0 |
| PUB-HOME-05 | Không có SP nổi bật → fallback | Không có SP featured | Section ẩn hoặc hiển thị SP mới nhất | F | P2 |
| PUB-HOME-06 | Header sticky khi scroll | Scroll xuống 500px | Header dính đầu trang, có backdrop blur | UI | P1 |
| PUB-HOME-07 | Nav links hoạt động | Click từng nav item | Điều hướng đúng route, không full reload | F | P0 |
| PUB-HOME-08 | Footer hiển thị đủ thông tin | Scroll xuống cuối | Hiển thị tên shop, SĐT, Zalo, Facebook, địa chỉ | F | P1 |
| PUB-HOME-09 | Hanko stamp hiển thị đúng vị trí | Load trang chủ | Chỉ có 1–2 hanko (logo + footer), không tràn layout | UI | P2 |
| PUB-HOME-10 | Ảnh sản phẩm đúng tỉ lệ | Load trang | Ảnh không méo, đúng tỉ lệ 4:5 | UI | P1 |
| PUB-HOME-11 | Font load đúng | Inspect element | Serif cho heading, sans cho body | UI | P1 |

---

## 2. Public — Danh sách & Chi tiết sản phẩm

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-SP-01 | Danh sách sản phẩm load | Truy cập `/san-pham` | Hiển thị grid SP, chỉ SP `is_active=true` | F | P0 |
| PUB-SP-02 | Filter theo category | Click "Mỹ phẩm" | Chỉ hiện SP category=`my-pham`, URL có `?category=my-pham` | F | P0 |
| PUB-SP-03 | Filter "Tất cả" | Click "Tất cả" | Hiển thị tất cả SP | F | P1 |
| PUB-SP-04 | Search theo tên | Nhập "kem" vào ô search | Hiển thị SP có tên chứa "kem" | F | P1 |
| PUB-SP-05 | Search không có kết quả | Nhập "zzzzz" | Hiển thị empty state thân thiện | F | P1 |
| PUB-SP-06 | Pagination / Load more | Có >24 SP | Click "Xem thêm" → tải thêm 24 SP | F | P1 |
| PUB-SP-07 | Click card → chi tiết | Click 1 SP | Chuyển tới `/san-pham/[slug]` đúng SP | F | P0 |
| PUB-SP-08 | Chi tiết SP hiển thị đầy đủ | Truy cập 1 SP | Hiển thị: ảnh gallery, tên, brand, mô tả, specs | F | P0 |
| PUB-SP-09 | Gallery chuyển ảnh | Click thumbnail | Ảnh chính đổi, không reload trang | F | P1 |
| PUB-SP-10 | SP đang trong đợt mở → có giá + nút đặt | Truy cập SP thuộc batch `open` | Hiển thị giá + nút "Đặt hàng" | F | P0 |
| PUB-SP-11 | SP không trong đợt mở | Truy cập SP không thuộc batch open | Ẩn nút "Đặt hàng", hiện "Nhắn shop" | F | P1 |
| PUB-SP-12 | Slug không tồn tại → 404 | Truy cập `/san-pham/abc-xyz` | Hiển thị trang 404 đẹp, có link về trang chủ | E | P1 |
| PUB-SP-13 | SP bị ẩn không truy cập được | Đặt `is_active=false` cho 1 SP → truy cập slug | Trả về 404 | S | P0 |
| PUB-SP-14 | Related products | Trang chi tiết SP | Hiển thị tối đa 3 SP cùng category | F | P2 |
| PUB-SP-15 | Share button | Click "Chia sẻ" | Mở dialog chọn Zalo/FB/Copy link | F | P2 |
| PUB-SP-16 | Meta title của SP | View source | `<title>` = tên SP + tên shop | SEO | P1 |
| PUB-SP-17 | OG image của SP | Test với Facebook debugger | Có OG image đúng SP | SEO | P1 |
| PUB-SP-18 | JSON-LD của SP | View source | Có `application/ld+json` với schema Product | SEO | P1 |

---

## 3. Public — Đợt order

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-BATCH-01 | Danh sách đợt order | Truy cập `/dot-order` | Chia 3 section: Đang mở / Sắp mở / Đã kết thúc | F | P0 |
| PUB-BATCH-02 | Chỉ batch public hiển thị | Có batch `status='draft'` | Batch draft **không** hiện | S | P0 |
| PUB-BATCH-03 | Batch card hiển thị đúng | Load danh sách | Ảnh cover, title, số SP, ngày đóng | UI | P1 |
| PUB-BATCH-04 | Click batch → chi tiết | Click 1 batch | Chuyển tới `/dot-order/[slug]` | F | P0 |
| PUB-BATCH-05 | Chi tiết batch `open` | Truy cập batch open | Hiện countdown, danh sách SP có giá, nút "Đặt" | F | P0 |
| PUB-BATCH-06 | Chi tiết batch `closed` | Truy cập batch closed | Ẩn nút "Đặt", hiện "Đợt đã đóng" | F | P0 |
| PUB-BATCH-07 | Countdown chạy đúng | Mở batch open | Đếm ngược tới `close_at`, format ngày/giờ/phút | F | P1 |
| PUB-BATCH-08 | Countdown hết → đổi status | Set `close_at` = now + 10s, chờ | Khi hết, hiển thị "Đã đóng" | E | P1 |
| PUB-BATCH-09 | SP trong batch có giá riêng | Load batch | Giá hiển thị theo `batch_products.price_vnd`, không phải giá gốc SP | F | P0 |
| PUB-BATCH-10 | Thêm SP vào danh sách đặt | Click "+" trên SP | SP thêm vào sticky bar dưới | F | P1 |
| PUB-BATCH-11 | Điều chỉnh số lượng | Tăng/giảm qty | Cập nhật số lượng + tổng tiền realtime | F | P1 |
| PUB-BATCH-12 | Xoá SP khỏi danh sách | Click "Xoá" | SP bị xoá, tổng tiền cập nhật | F | P1 |
| PUB-BATCH-13 | Batch slug không tồn tại | Truy cập `/dot-order/abc` | Trả 404 | E | P1 |
| PUB-BATCH-14 | Batch `draft` không truy cập được qua slug | Set status=`draft`, truy cập slug | Trả 404 | S | P0 |

---

## 4. Public — Form đặt hàng

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-ORDER-01 | Form load thành công | Truy cập `/dat-hang` | Hiển thị form có: Họ tên, SĐT, Sản phẩm, Ghi chú | F | P0 |
| PUB-ORDER-02 | Prefill khi có `?product=slug` | Truy cập `/dat-hang?product=kem-x` | Sản phẩm kem-x được chọn sẵn | F | P1 |
| PUB-ORDER-03 | Submit thành công | Điền đủ field bắt buộc, submit | Hiện success screen, có link chat | F | P0 |
| PUB-ORDER-04 | Kiểm tra dữ liệu lưu DB | Sau submit, query `orders` | Record mới có trong bảng, `status='new'`, `code` auto-gen | F | P0 |
| PUB-ORDER-05 | Bỏ trống họ tên | Submit không nhập tên | Báo lỗi "Vui lòng nhập họ tên" | F | P0 |
| PUB-ORDER-06 | Bỏ trống SĐT | Submit không nhập SĐT | Báo lỗi | F | P0 |
| PUB-ORDER-07 | SĐT không hợp lệ | Nhập "abc" | Báo lỗi "SĐT không hợp lệ" | F | P1 |
| PUB-ORDER-08 | SĐT hợp lệ VN | Nhập "0912345678" hoặc "+84912345678" | Pass validation | F | P1 |
| PUB-ORDER-09 | Không chọn sản phẩm | Submit chỉ có tên + SĐT | Báo lỗi "Vui lòng chọn ít nhất 1 sản phẩm" | F | P1 |
| PUB-ORDER-10 | Tự điền sản phẩm order riêng | Chọn tab tự điền, nhập tên, link, giá 0đ | Thêm thành công, gắn nhãn [Order riêng], thông báo chờ báo giá | F | P0 |
| PUB-ORDER-11 | Rate limit | Submit 10 đơn liên tiếp | Từ đơn thứ 6 trong 5 phút bị chặn | S | P1 |
| PUB-ORDER-12 | SĐT trùng khách cũ | Submit với SĐT đã có | Không tạo customer mới, link vào customer cũ | F | P1 |
| PUB-ORDER-13 | Ghi chú dài | Nhập ghi chú > 1000 ký tự | Bị cắt hoặc báo lỗi max length | E | P2 |
| PUB-ORDER-14 | XSS trong ghi chú | Nhập `<script>alert(1)</script>` | Lưu raw nhưng hiển thị escaped trong admin, không chạy script | S | P0 |
| PUB-ORDER-15 | Mã đơn unique | Tạo 3 đơn liên tiếp | Code dạng DH2026-0001, 0002, 0003, không trùng | F | P0 |

---

## 5. Public — Tra cứu đơn hàng

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-TRACK-01 | Trang tra cứu load | Truy cập `/tra-cuu-don` | Hiển thị form: Mã đơn + SĐT | F | P0 |
| PUB-TRACK-02 | Tra cứu đúng | Nhập code + SĐT đúng | Hiển thị trạng thái đơn + timeline | F | P0 |
| PUB-TRACK-03 | Code sai | Nhập code không tồn tại | Báo "Không tìm thấy đơn" | F | P0 |
| PUB-TRACK-04 | SĐT không khớp | Code đúng nhưng SĐT sai | Báo "Không tìm thấy đơn" (không lộ code tồn tại) | S | P0 |
| PUB-TRACK-05 | Không lộ thông tin khác | Tra cứu thành công | Chỉ hiện: code, status, ngày đặt — **không** lộ địa chỉ, thông tin nhạy cảm | S | P0 |
| PUB-TRACK-06 | Rate limit tra cứu | Nhập sai 10 lần trong 1 phút | Bị block tạm 5 phút | S | P1 |

---

## 6. Public — Trang liên hệ

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| PUB-CONTACT-01 | Load trang | Truy cập `/lien-he` | Hiển thị form + thông tin shop | F | P1 |
| PUB-CONTACT-02 | Submit thành công | Điền đủ, submit | Lưu vào `contact_messages`, hiện success | F | P1 |
| PUB-CONTACT-03 | Nút Zalo | Click "Chat Zalo" | Mở `https://zalo.me/<phone>` tab mới | F | P1 |
| PUB-CONTACT-04 | Rate limit | Spam form 5 lần/phút | Block từ lần 4 | S | P1 |

---

## 7. Chat — Phía khách

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| CHAT-G-01 | Widget hiển thị | Load bất kỳ trang public | Widget nổi góc phải dưới | F | P0 |
| CHAT-G-02 | Mở chat lần đầu | Click widget | Sinh `guest_token` lưu localStorage, tạo room mới | F | P0 |
| CHAT-G-03 | Gửi tin nhắn | Nhập "Xin chào", Enter | Tin hiển thị bên phải (khách), lưu vào DB | F | P0 |
| CHAT-G-04 | Admin thấy tin realtime | Admin online, khách gửi | Admin nhận tin < 2s, không reload | F | P0 |
| CHAT-G-05 | Khách nhận reply realtime | Admin reply | Khách nhận tin < 2s, hiển thị bên trái | F | P0 |
| CHAT-G-06 | Load lịch sử khi quay lại | Đóng tab, mở lại | 50 tin gần nhất hiển thị lại | F | P0 |
| CHAT-G-07 | Giữ room_id qua phiên | Đóng trình duyệt, mở lại | `guest_token` trong localStorage, chat vẫn tiếp tục room cũ | F | P0 |
| CHAT-G-08 | XSS trong chat | Gửi `<img src=x onerror=alert(1)>` | Hiển thị dạng text, không chạy script | S | P0 |
| CHAT-G-09 | Rate limit chat | Gửi 15 tin/phút | Từ tin 11 bị chặn | S | P1 |

---

## 8. Chat — Phía admin

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| CHAT-A-01 | Inbox load | Truy cập `/admin/chat` | Hiển thị danh sách room sort theo `last_message_at` | F | P0 |
| CHAT-A-02 | Badge unread | Có room có unread | Badge hiện ở sidebar Chat + mỗi room | F | P0 |
| CHAT-A-03 | Click room → mark read | Click room có unread | Load tin nhắn, badge về 0 | F | P0 |
| CHAT-A-04 | Reply khách | Nhập tin, Enter | Tin lưu DB, khách nhận realtime | F | P0 |
| CHAT-A-05 | XSS trong reply | Reply `<script>` | Lưu raw, hiển thị escaped | S | P0 |

---

## 9. Admin — Auth & Phân quyền

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| AUTH-01 | Truy cập `/admin` khi chưa login | Truy cập trực tiếp | Redirect về `/admin/login` | S | P0 |
| AUTH-02 | Login đúng | Nhập email + password đúng | Vào `/admin`, session lưu cookie | F | P0 |
| AUTH-03 | Login sai password | Nhập sai | Báo "Email hoặc mật khẩu không đúng" | S | P0 |
| AUTH-04 | Login với user không phải admin | Login user role=user | Từ chối truy cập | S | P0 |
| AUTH-05 | Logout | Click "Đăng xuất" | Session xoá, redirect về login | F | P0 |
| AUTH-06 | Ẩn hoàn toàn khỏi Public UI | Kiểm tra Header, Footer, Menu mobile | Không có nút/link nào trỏ sang Admin | S | P0 |

---

## 10. Admin — Dashboard

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| DASH-01 | Stats hiển thị đúng | Có batch open, đơn new | Card "Đợt mở", "Đơn mới" phản ánh đúng | F | P1 |
| DASH-02 | Danh sách đơn mới nhất | Load dashboard | Hiện đơn gần nhất, đúng format | F | P1 |
| DASH-03 | Link nhanh | Click card "Đơn mới" | Điều hướng tới `/admin/don-hang?status=new` | F | P2 |

---

## 11. Admin — CRUD Sản phẩm

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| ADM-SP-01 | List sản phẩm | Truy cập `/admin/san-pham` | Hiển thị bảng có phân trang, filter | F | P0 |
| ADM-SP-02 | Tạo SP mới | Click "Thêm", điền đủ, save | SP xuất hiện trong list, có trong DB | F | P0 |
| ADM-SP-03 | Validation form | Bỏ trống tên, submit | Báo lỗi, không tạo | F | P0 |
| ADM-SP-04 | Sửa SP | Click "Sửa", đổi tên, save | List cập nhật, DB cập nhật | F | P0 |
| ADM-SP-05 | Xoá SP | Click "Xoá", confirm | SP ẩn khỏi public | F | P1 |
| ADM-SP-06 | Toggle active / featured | Click toggle | SP ẩn/hiện hoặc xuất hiện trên trang chủ | F | P1 |

---

## 12. Admin — CRUD Đợt order

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| ADM-BATCH-01 | List đợt order | `/admin/dot-order` | Hiển thị tất cả status, filter được | F | P0 |
| ADM-BATCH-02 | Tạo đợt mới | Điền đủ, save | Batch tạo với status=`draft` mặc định | F | P0 |
| ADM-BATCH-03 | Đổi status draft → open | Chọn status `open` | Batch xuất hiện trên public | F | P0 |
| ADM-BATCH-04 | Gán SP vào batch | Vào `/admin/dot-order/[id]/san-pham`, gán SP | SP thêm vào, có giá + stock mặc định | F | P0 |
| ADM-BATCH-05 | Sửa giá SP trong batch | Edit inline price_vnd | Giá cập nhật trên public | F | P0 |

---

## 13. Admin — Quản lý đơn hàng

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| ADM-ORD-01 | List đơn hàng | `/admin/don-hang` | Hiển thị bảng, có tabs theo status | F | P0 |
| ADM-ORD-02 | Filter theo status | Click tab "Mới" | Chỉ hiện đơn `status='new'` | F | P0 |
| ADM-ORD-03 | Chi tiết đơn hàng | Click 1 đơn | Xem đủ: khách, items (cả món order riêng + link), tổng, cọc | F | P0 |
| ADM-ORD-04 | Đổi status đơn | Chọn status mới, save | DB cập nhật, log ghi lại | F | P0 |
| ADM-ORD-05 | Cập nhật tiền cọc | Nhập deposit mới | Tổng còn lại cập nhật chính xác | F | P0 |

---

## 14. Admin — Quản lý khách hàng

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| ADM-CUS-01 | List khách hàng | `/admin/khach-hang` | Hiển thị: tên, SĐT, số đơn, tổng chi | F | P1 |
| ADM-CUS-02 | Xem chi tiết KH | Click 1 khách | Xem info + list đơn đã đặt | F | P1 |

---

## 15. Admin — Cài đặt

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| ADM-SET-01 | Load settings | `/admin/cai-dat` | Hiển thị form với giá trị hiện tại | F | P1 |
| ADM-SET-02 | Cập nhật shop info | Đổi SĐT, tên shop | Public cập nhật (Header, Footer, liên hệ) | F | P1 |
| ADM-SET-03 | Cập nhật nội dung trang chủ | Sửa Hero title/desc | Trang chủ public cập nhật tức thì | F | P1 |
| ADM-SET-04 | Cập nhật TK ngân hàng & cọc | Đổi STK ngân hàng | Form đặt hàng hiển thị đúng STK mới | F | P1 |

---

## 16. Database & RLS (Security)

| ID | Test case | Các bước | Kết quả mong đợi | Loại | Ưu tiên |
|---|---|---|---|---|---|
| RLS-01 | Anon không đọc được SP inactive | Query `products` với anon key, filter `is_active=false` | Trả về 0 rows | S | P0 |
| RLS-02 | Anon không đọc được batch draft | Query `order_batches` với anon, filter `status='draft'` | Trả về 0 rows | S | P0 |
| RLS-03 | Anon không đọc được customers | Query `customers` với anon | Permission denied | S | P0 |
| RLS-04 | Anon không đọc được orders | Query `orders` với anon | Permission denied | S | P0 |
| RLS-05 | Anon không được UPDATE/DELETE | Try update/delete với anon | Permission denied | S | P0 |
| RLS-06 | Anon insert được order & contact | Insert hợp lệ với anon | Thành công | F | P0 |

---

## 17. Regression — Smoke test trước deploy

| ID | Test | Pass criteria |
|---|---|---|
| SMOKE-01 | Truy cập trang chủ | Load < 3s, không lỗi console |
| SMOKE-02 | Đặt 1 đơn hàng (kèm món order riêng) | Thành công, hiện mã đơn + STK cọc |
| SMOKE-03 | Cổng login Admin | Truy cập `/admin/login`, đăng nhập thành công vào Dashboard |
| SMOKE-04 | Public UI không lộ Admin | Header & Footer không có bất kỳ nút Admin nào |
| SMOKE-05 | Tạo/quản lý SP & đợt gom | CRUD hoạt động bình thường |
| SMOKE-06 | Tra cứu đơn hàng vừa tạo | Tra cứu đúng mã + SĐT ra kết quả |
| SMOKE-07 | Cài đặt nội dung | Thay đổi trong `/admin/cai-dat` cập nhật tức thì ngoài trang chủ |
| SMOKE-08 | RLS anon protection | Anon không đọc được customers/orders nhạy cảm |
| SMOKE-09 | Font tiếng Việt | Hiển thị hoàn hảo, không lệch dấu |
| SMOKE-10 | Mobile responsive | Hiển thị chuẩn trên màn hình nhỏ (375px) |
