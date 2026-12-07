-- Migration: 20260101000500_admin_cms.sql
-- Description: Schema for Admin Headless CMS (page sections, policies, FAQs, menu items, popups, and versioning)

-- 1. BẢNG: page_sections
CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page TEXT NOT NULL,
  section_key TEXT NOT NULL,
  title TEXT,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_page_sections UNIQUE (page, section_key)
);

-- 2. BẢNG: page_section_versions
CREATE TABLE IF NOT EXISTS public.page_section_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES public.page_sections(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. BẢNG: policies
CREATE TABLE IF NOT EXISTS public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. BẢNG: faqs
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL DEFAULT 'chung',
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. BẢNG: menu_items
CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location TEXT NOT NULL DEFAULT 'header', -- 'header' | 'footer'
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '_self',
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. BẢNG: popups
CREATE TABLE IF NOT EXISTS public.popups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'modal', -- 'modal' | 'top_bar' | 'bottom_bar'
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT false,
  frequency TEXT NOT NULL DEFAULT 'once', -- 'once' | 'every_session' | 'always'
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_section_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.popups ENABLE ROW LEVEL SECURITY;

-- Helper check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- RLS: page_sections
CREATE POLICY "Public read active page sections"
  ON public.page_sections FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage page sections"
  ON public.page_sections FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS: page_section_versions
CREATE POLICY "Admin manage page section versions"
  ON public.page_section_versions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS: policies
CREATE POLICY "Public read active policies"
  ON public.policies FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage policies"
  ON public.policies FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS: faqs
CREATE POLICY "Public read active faqs"
  ON public.faqs FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage faqs"
  ON public.faqs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS: menu_items
CREATE POLICY "Public read active menu items"
  ON public.menu_items FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage menu items"
  ON public.menu_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS: popups
CREATE POLICY "Public read active popups"
  ON public.popups FOR SELECT
  USING (
    (is_active = true 
     AND (start_date IS NULL OR start_date <= now()) 
     AND (end_date IS NULL OR end_date >= now()))
    OR public.is_admin()
  );

CREATE POLICY "Admin manage popups"
  ON public.popups FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- SEED DATA (Vietnamese 100%, zero Japanese characters)
INSERT INTO public.page_sections (page, section_key, title, content, is_active, display_order)
VALUES
  ('home', 'announcement', 'Thanh thông báo đầu trang', '{
    "enabled": true,
    "text": "Đang mở nhận đơn đợt mới — Chốt đơn ngày 15 hàng tháng, bay air về sau 5-7 ngày!",
    "link_text": "Xem đợt order",
    "link_url": "/dot-order"
  }'::jsonb, true, 1),
  
  ('home', 'hero', 'Hero Banner', '{
    "badge": "Dịch vụ Order Hàng Nhật Uy Tín",
    "headline": "Hàng Nhật Nội Địa Tuyển Chọn",
    "subheadline": "Order trực tiếp từ Tokyo, vận chuyển đường hàng không chỉ 5-7 ngày. Cam kết 100% chính hãng, đầy đủ hoá đơn mua hàng.",
    "cta_primary_text": "Khám phá sản phẩm",
    "cta_primary_link": "/san-pham",
    "cta_secondary_text": "Yêu cầu món ngoài shop",
    "cta_secondary_link": "/dat-hang",
    "stats": [
      {"label": "Khách hàng hài lòng", "value": "2,500+"},
      {"label": "Thời gian vận chuyển", "value": "5-7 Ngày"},
      {"label": "Chính hãng có bill", "value": "100%"}
    ]
  }'::jsonb, true, 2),

  ('home', 'commitments', 'Cam kết từ MISE JAPAN', '{
    "heading": "Vì sao chọn chúng tôi",
    "description": "Tiêu chuẩn mua sắm minh bạch, chu đáo và an tâm tuyệt đối.",
    "items": [
      {
        "title": "Chính Hãng 100%",
        "description": "Mua trực tiếp tại các trung tâm thương mại và hiệu thuốc lớn tại Nhật Bản.",
        "icon": "shield"
      },
      {
        "title": "Bay Air Nhanh Chóng",
        "description": "Hàng về đều đặn hàng tuần từ 5-7 ngày, bảo quản cẩn thận không lo móp méo.",
        "icon": "plane"
      },
      {
        "title": "Tỷ Giá Minh Bạch",
        "description": "Báo giá trọn gói không phát sinh phụ phí ẩn, hoá đơn mua hàng rõ ràng.",
        "icon": "tag"
      },
      {
        "title": "Tư Vấn Tận Tâm 1:1",
        "description": "Hỗ trợ tìm kiếm sản phẩm hiếm, săn sale deal hời và cập nhật liên tục.",
        "icon": "heart"
      }
    ]
  }'::jsonb, true, 3),

  ('home', 'about_block', 'Khối giới thiệu ngắn', '{
    "tagline": "Về MISE JAPAN",
    "title": "Cầu nối mua sắm trực tiếp từ Nhật Bản về Việt Nam",
    "paragraph1": "Chúng tôi sinh sống và làm việc trực tiếp tại Nhật Bản, chuyên săn lùng những sản phẩm nội địa chất lượng cao từ mỹ phẩm, thực phẩm chức năng đến đồ gia dụng hữu ích.",
    "paragraph2": "Mỗi đơn hàng gửi gắm sự tỉ mỉ, đóng gói cẩn thận và kiểm tra kỹ lưỡng trước khi bay về tay bạn.",
    "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80"
  }'::jsonb, true, 4),

  ('home', 'cta_final', 'Kêu gọi hành động cuối trang', '{
    "title": "Cần tìm sản phẩm bạn yêu thích?",
    "description": "Gửi link hoặc hình ảnh sản phẩm từ Amazon JP, Rakuten, Yahoo Shopping để nhận báo giá nhanh trong 30 phút.",
    "button_text": "Gửi yêu cầu order ngay",
    "button_link": "/dat-hang"
  }'::jsonb, true, 5)
ON CONFLICT (page, section_key) DO NOTHING;

-- Seed Policies
INSERT INTO public.policies (slug, title, content_markdown, is_active, display_order)
VALUES
  ('doi-tra', 'Chính Sách Đổi Trả & Khiếu Nại', '### 1. Điều kiện áp dụng đổi trả
- Hàng hoá bị hư hỏng, móp vỡ nặng trong quá trình vận chuyển bay air.
- Hàng giao sai mẫu mã, sai phân loại hoặc thiếu số lượng so với đơn đặt.
- Thời gian tiếp nhận khiếu nại: Trong vòng **48 giờ** kể từ khi nhận kiện hàng (kèm video đồng kiểm mở hộp).

### 2. Các trường hợp không hỗ trợ
- Không có video đồng kiểm lúc nhận hàng.
- Khách hàng thay đổi ý định sau khi đơn đã mua thành công tại Nhật.
- Sản phẩm đã qua sử dụng hoặc bị bóc tem niêm phong của nhà sản xuất.

### 3. Quy trình xử lý
Shop sẽ hoàn tiền 100% hoặc đổi sản phẩm mới miễn phí trong vòng 3-5 ngày làm việc nếu lỗi thuộc về phía shop hoặc vận chuyển.', true, 1),

  ('van-chuyen', 'Chính Sách Vận Chuyển', '### 1. Thời gian vận chuyển
- **Tuyến Nhật Bản về Việt Nam (Bay Air):** Từ **5 - 7 ngày** làm việc tính từ ngày chốt đợt order.
- **Tuyến nội địa Việt Nam:** Giao hoả tốc nội thành HN/HCM trong ngày, các tỉnh thành khác 2 - 3 ngày qua Viettel Post / GHTK.

### 2. Cước phí vận chuyển
- Cước quốc tế tính theo trọng lượng thực tế khi cân tại kho (hoặc theo thỏa thuận trong báo giá).
- Miễn phí vận chuyển nội địa cho đơn hàng thanh toán trước từ 2.000.000đ.', true, 2),

  ('thanh-toan', 'Hướng Dẫn Thanh Toán & Đặt Cọc', '### 1. Quy định đặt cọc
- Khách hàng thanh toán đặt cọc **tối thiểu 50%** hoặc **100%** giá trị đơn hàng để shop tiến hành mua hàng tại Nhật.
- Với các sản phẩm săn sale giới hạn hoặc hàng đặt theo link riêng, khuyến khích cọc 100% để giữ giá tốt nhất.

### 2. Phương thức chuyển khoản
- Chuyển khoản ngân hàng qua mã QR VietQR tự động.
- Nội dung chuyển khoản theo cú pháp: `[Mã đơn hàng] - [Số điện thoại]`.
- Hệ thống tự động xác nhận sau khi nhận tiền cọc.', true, 3)
ON CONFLICT (slug) DO NOTHING;

-- Seed FAQs
INSERT INTO public.faqs (category, question, answer, display_order, is_active)
VALUES
  ('chung', 'Hàng hoá có đảm bảo chính hãng 100% không?', 'Chắc chắn 100%. Tất cả sản phẩm đều do người của shop trực tiếp mua tại cửa hàng chính hãng, siêu thị, hiệu thuốc uy tín hoặc website phân phối chính thức tại Nhật Bản (có đầy đủ bill mua hàng).', 1, true),
  ('dat-hang', 'Tôi muốn mua một món ngoài danh mục thì làm thế nào?', 'Bạn chỉ cần vào mục "Đặt Hàng", chọn thêm sản phẩm tự điền (điền tên món hàng, link tham khảo và ghi chú). Đội ngũ sẽ kiểm tra và báo giá cho bạn trong 30 phút.', 2, true),
  ('van-chuyen', 'Bao lâu thì tôi nhận được hàng kể từ lúc đặt?', 'Sau khi chốt đợt order và mua hàng xong, kiện hàng sẽ được gửi bay air về Việt Nam trong 5-7 ngày. Sau khi về tới kho HN/HCM, shop sẽ gửi shipper giao tận tay bạn.', 3, true),
  ('thanh-toan', 'Tôi cần đặt cọc trước bao nhiêu phần trăm?', 'Mức cọc tiêu chuẩn là 50% giá trị đơn hàng. Bạn có thể cọc 100% để được ưu tiên xử lý nhanh và hỗ trợ phí ship nội địa.', 4, true)
ON CONFLICT DO NOTHING;

-- Seed Menu Items
INSERT INTO public.menu_items (location, label, url, target, display_order, is_active)
VALUES
  ('header', 'Trang chủ', '/', '_self', 1, true),
  ('header', 'Sản phẩm', '/san-pham', '_self', 2, true),
  ('header', 'Đợt order', '/dot-order', '_self', 3, true),
  ('header', 'Đặt hàng ngoài', '/dat-hang', '_self', 4, true),
  ('header', 'Tra cứu', '/tra-cuu-don', '_self', 5, true),
  ('header', 'Hỏi đáp', '/faq', '_self', 6, true)
ON CONFLICT DO NOTHING;
