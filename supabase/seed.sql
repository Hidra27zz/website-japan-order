-- Seed dữ liệu mẫu cho website-japan-order
insert into public.products (slug, name, name_jp, short_desc, description, brand, origin, category, images, specs, is_active, is_featured, sort_order)
values
(
  'nuoc-than-sk-ii-facial-treatment-essence',
  'Nước thần SK-II Facial Treatment Essence',
  'SK-II フェイシャル トリートメント エッセンス',
  'Tinh chất dưỡng da biểu tượng chứa hơn 90% Pitera™ tinh khiết giúp cân bằng và tái tạo bề mặt da.',
  E'## Công dụng nổi bật\n\n- Bổ sung độ ẩm sâu và cải thiện kết cấu da mịn màng.\n- Chứa **Pitera™** lên men tự nhiên giàu vitamin, amino acid và khoáng chất.\n- Hỗ trợ làm đều màu da và giảm thiểu dấu hiệu lão hóa sớm.\n\n## Cách sử dụng\n\nThấm vừa đủ ra lòng bàn tay hoặc bông tẩy trang, vỗ nhẹ lên mặt và cổ vào mỗi sáng và tối sau bước làm sạch.',
  'SK-II',
  'Nhật Bản',
  'my-pham',
  array['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80'],
  '{"Dung tích": "230ml", "Xuất xứ": "Nội địa Nhật Bản", "Hạn sử dụng": "36 tháng kể từ NSX", "Loại da": "Mọi loại da"}'::jsonb,
  true,
  true,
  1
),
(
  'kem-chong-nang-anessa-perfect-uv-milk',
  'Kem chống nắng Anessa Perfect UV Sunscreen Skincare Milk',
  'アネッサ パーフェクトUV スキンケアミルク NA',
  'Sữa chống nắng bảo vệ tối ưu SPF50+ PA++++, chống thấm nước và mồ hôi vượt trội.',
  E'## Công nghệ Auto Booster\n\n- Tăng cường lớp màng bảo vệ khi tiếp xúc nhiệt, độ ẩm và mồ hôi.\n- Chứa 50% thành phần dưỡng da từ trà xanh Uji, collagen và hyaluronic acid.\n- Kết cấu sữa lỏng nhẹ, không gây bết dính hay vệt trắng.',
  'Shiseido Anessa',
  'Nhật Bản',
  'my-pham',
  array['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80'],
  '{"Dung tích": "60ml", "Chỉ số": "SPF50+ / PA++++", "Xuất xứ": "Nhật Bản", "Kết cấu": "Dạng sữa thấm nhanh"}'::jsonb,
  true,
  true,
  2
),
(
  'bot-tra-xanh-matcha-marukyu-koyamaen-aoarashi',
  'Matcha Marukyu Koyamaen Aoarashi (Uji Kyoto)',
  '丸久小山園 抹茶 青嵐',
  'Bột matcha nghiền cối đá truyền thống từ vùng Uji Kyoto, vị umami thanh dịu và hậu ngọt sâu.',
  E'## Đặc điểm hương vị\n\n- Thu hoạch vụ xuân tại Uji, Kyoto — vùng trà danh tiếng nhất Nhật Bản.\n- Thích hợp pha Usucha (trà loãng truyền thống) hoặc Matcha Latte cao cấp.\n- Màu xanh ngọc bích tự nhiên, hương thơm cỏ non tươi mới.',
  'Marukyu Koyamaen',
  'Uji, Kyoto, Nhật Bản',
  'thuc-pham',
  array['https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=900&q=80'],
  '{"Khối lượng": "40g (lon thiếc)", "Vùng trà": "Uji, Kyoto", "Bảo quản": "Ngăn mát tủ lạnh sau khi mở", "Hạn sử dụng": "7 tháng"}'::jsonb,
  true,
  true,
  3
),
(
  'binh-giu-nhiet-tiger-sahara-ultra-light',
  'Bình giữ nhiệt Tiger Sahara Ultra Light',
  'タイガー ステンレスボトル サハラ',
  'Bình giữ nhiệt siêu nhẹ thép không gỉ SUS304 phủ lớp chống bám mùi BioGuard độc quyền.',
  E'## Thiết kế tối giản Nhật Bản\n\n- Trọng lượng chỉ ~190g nhờ công nghệ kéo giãn thành thép siêu mỏng.\n- Giữ nóng trên 68°C và giữ lạnh dưới 8°C suốt 6 giờ.\n- Lòng bình đánh bóng điện phân hạn chế ố màu cà phê và trà.',
  'Tiger Corporation',
  'Nhật Bản',
  'gia-dung',
  array['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80'],
  '{"Dung tích": "480ml", "Trọng lượng": "190g", "Chất liệu": "Thép không gỉ 304", "Màu sắc": "Be nhám / Đen tuyền"}'::jsonb,
  true,
  true,
  4
),
(
  'mat-na-duong-am-lululun-precious-red',
  'Mặt nạ dưỡng ẩm chuyên sâu LuLuLun Precious Red',
  'ルルルン プレシャス RED',
  'Mặt nạ cấp ẩm và phục hồi độ đàn hồi hàng ngày chiết xuất từ cám gạo lên men.',
  E'## Dưỡng ẩm cho làn da thiếu nước\n\n- Hộp 32 miếng tiện lợi cho chu trình chăm sóc da mỗi tối.\n- Phức hợp L22 mô phỏng lớp dầu tự nhiên của làn da tuổi 22.\n- Không hương liệu nhân tạo, không cồn, không dầu khoáng.',
  'LuLuLun',
  'Nhật Bản',
  'my-pham',
  array['https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80'],
  '{"Quy cách": "Hộp 32 miếng", "Dòng": "Precious Red (Moist)", "Xuất xứ": "Nhật Bản"}'::jsonb,
  true,
  true,
  5
),
(
  'am-pha-ca-phe-hario-v60-buono-kettle',
  'Ấm rót cổ ngỗng Hario V60 Buono Kettle',
  'ハリオ V60 ドリップケトル ヴォーノ',
  'Ấm rót tay cầm công thái học, vòi cổ ngỗng kiểm soát dòng nước chuẩn xác cho pour-over.',
  E'## Chuẩn mực quán cà phê thủ công\n\n- Tương thích mọi loại bếp: gas, hồng ngoại và bếp từ (IH).\n- Vòi mảnh cho dòng chảy ổn định, kiểm soát tốc độ chiết xuất.\n- Thép không gỉ bền bỉ, dễ vệ sinh.',
  'HARIO',
  'Nhật Bản',
  'gia-dung',
  array['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80'],
  '{"Dung tích": "800ml (thực dụng 600ml)", "Bếp tương thích": "Gas, Từ (IH), Hồng ngoại", "Chất liệu": "Inox 304"}'::jsonb,
  true,
  true,
  6
)
on conflict (slug) do nothing;

-- Đợt order mẫu
insert into public.order_batches (slug, title, description, cover_image, open_at, close_at, expected_arrival, status, shipping_note, exchange_rate)
values
(
  'dot-order-cuoi-nam-2026',
  'Đợt order Tokyo — Tháng 12/2026',
  E'Chuyến bay cuối năm tập trung mỹ phẩm nội địa tại Ginza & Shinjuku, trà Uji và đồ gia dụng tối giản.\n\n- Chốt đơn và nhận cọc 50% trước ngày đóng đợt.\n- Hàng bay thẳng về TP.HCM sau 5–7 ngày kể từ ngày mua.',
  'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1400&q=80',
  now() - interval '2 days',
  now() + interval '12 days',
  now() + interval '20 days',
  'open',
  'Phí ship nội địa VN đồng giá 30.000đ. Miễn phí giao hàng cho đơn từ 2.000.000đ.',
  175.00
),
(
  'dot-order-kyoto-thu-2026',
  'Đợt order Kyoto — Tháng 11/2026',
  E'Chuyến hàng chuyên trà đạo Uji, gốm sứ và đồ chăm sóc da mùa hanh khô.',
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80',
  now() - interval '30 days',
  now() - interval '15 days',
  now() - interval '5 days',
  'completed',
  'Đã giao hoàn tất 100% đơn hàng.',
  172.00
)
on conflict (slug) do nothing;

-- Gán sản phẩm vào đợt đang mở
insert into public.batch_products (batch_id, product_id, price_jpy, price_vnd, stock_limit, note, sort_order, is_available)
select
  b.id,
  p.id,
  case p.slug
    when 'nuoc-than-sk-ii-facial-treatment-essence' then 23500
    when 'kem-chong-nang-anessa-perfect-uv-milk' then 2980
    when 'bot-tra-xanh-matcha-marukyu-koyamaen-aoarashi' then 2400
    when 'binh-giu-nhiet-tiger-sahara-ultra-light' then 3800
    when 'mat-na-duong-am-lululun-precious-red' then 1980
    else 4200
  end,
  case p.slug
    when 'nuoc-than-sk-ii-facial-treatment-essence' then 4250000
    when 'kem-chong-nang-anessa-perfect-uv-milk' then 540000
    when 'bot-tra-xanh-matcha-marukyu-koyamaen-aoarashi' then 460000
    when 'binh-giu-nhiet-tiger-sahara-ultra-light' then 720000
    when 'mat-na-duong-am-lululun-precious-red' then 390000
    else 790000
  end,
  case p.slug
    when 'bot-tra-xanh-matcha-marukyu-koyamaen-aoarashi' then 15
    else null
  end,
  'Giá đã bao gồm công mua và cước bay Nhật → VN',
  p.sort_order,
  true
from public.order_batches b
cross join public.products p
where b.slug = 'dot-order-cuoi-nam-2026'
on conflict (batch_id, product_id) do nothing;
