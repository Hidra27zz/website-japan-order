import fs from 'fs';
import path from 'path';
import { getAdminDbClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured, isVercelWithoutSupabase } from '@/lib/auth/session';

export interface SiteSettings {
  storeName: string;
  storeSlogan: string;
  hotline: string;
  zalo: string;
  facebookUrl: string;
  warehouseAddress: string;

  // Thanh toán & cọc
  bankName: string;
  bankAccount: string;
  bankOwner: string;
  shippingFee: number;
  depositPercent: number;

  // Nội dung trang chủ
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  announcementText: string;
  commitment1Title: string;
  commitment1Desc: string;
  commitment2Title: string;
  commitment2Desc: string;
  commitment3Title: string;
  commitment3Desc: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  storeName: 'MISE — Hàng Nhật Nội Địa',
  storeSlogan: 'Chuyên Hàng Xách Tay Tokyo & Kyoto',
  hotline: '0901 234 567',
  zalo: '0901 234 567',
  facebookUrl: 'https://facebook.com/mise.japangoods',
  warehouseAddress: 'Quận 1, TP. Hồ Chí Minh',

  bankName: 'Vietcombank',
  bankAccount: '0123456789',
  bankOwner: 'NGUYEN THI MINH',
  shippingFee: 30000,
  depositPercent: 50,

  heroBadge: 'ĐỢT GOM HÀNG ĐỊNH KỲ · BAY TRỰC TIẾP TOKYO & KYOTO',
  heroTitle: 'Hàng Nhật Nội Địa Chọn Lọc, Bay Chuẩn Xách Tay',
  heroDescription:
    'Tuyển chọn mỹ phẩm làm đẹp, đồ gia dụng tối giản và thực phẩm trà Uji trực tiếp từ các cửa hàng, xưởng truyền thống tại Nhật Bản.',
  announcementText:
    'Cam kết hàng chuẩn 100% mua tại Nhật Bản kèm hóa đơn, định kỳ chốt gom 2 chuyến mỗi tháng.',
  commitment1Title: '100% Nội Địa Nhật Bản',
  commitment1Desc:
    'Mua trực tiếp tại nhà thuốc Matsukiyo, Don Quijote, Takashimaya kèm bill mua hàng đầy đủ.',
  commitment2Title: 'Bay Thẳng Đường Hàng Không',
  commitment2Desc:
    'Hàng xách tay bay về nhanh sau 5–7 ngày, đảm bảo điều kiện bảo quản tốt nhất cho mỹ phẩm và thực phẩm.',
  commitment3Title: 'Hỗ Trợ Tìm Hàng 1:1',
  commitment3Desc:
    'Nhận mua hộ theo link hoặc ảnh từ Amazon Nhật, Rakuten, Mercari và trả lời nhanh qua chat.',
};

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'settings.json');

export async function getSiteSettings(): Promise<SiteSettings> {
  // 1. Thử lấy từ Supabase nếu đã kết nối
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'site_custom_content')
        .maybeSingle();

      if (data?.value) {
        return { ...DEFAULT_SITE_SETTINGS, ...(data.value as Partial<SiteSettings>) };
      }
    } catch {
      // Fallback xuống file
    }
  }

  // 2. Đọc từ file settings.json cục bộ
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SITE_SETTINGS, ...parsed };
    }
  } catch {
    // Trả về mặc định nếu lỗi đọc file
  }

  return DEFAULT_SITE_SETTINGS;
}

export async function saveSiteSettings(newSettings: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isVercelWithoutSupabase()) {
    throw new Error(
      'Chưa cấu hình biến môi trường Supabase trên Vercel (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  const current = await getSiteSettings();
  const merged: SiteSettings = {
    ...current,
    ...newSettings,
  };

  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { error } = await db.from('site_settings').upsert({
      key: 'site_custom_content',
      value: merged,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return merged;
  }

  // Lưu vào file cục bộ khi chạy dev local chưa có Supabase
  try {
    const dataDir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  } catch (err) {
    console.error('Lỗi khi ghi file settings.json:', err);
  }

  return merged;
}
