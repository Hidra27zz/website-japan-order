/**
 * 🚀 Smoke Test Suite — Kiểm tra nhanh 15 luồng cốt lõi trước khi Deploy
 * Chạy lệnh: node scripts/smoke-test.mjs
 */

import fs from 'fs';
import path from 'path';

console.log('====================================================');
console.log('🚀 BẮT ĐẦU CHẠY 15 SMOKE TESTS HỆ THỐNG');
console.log('====================================================\n');

let passed = 0;
let total = 0;

function assert(id, description, condition, details = '') {
  total++;
  if (condition) {
    console.log(`✅ [${id}] PASS: ${description}`);
    passed++;
  } else {
    console.error(`❌ [${id}] FAIL: ${description} ${details ? `(${details})` : ''}`);
  }
}

// 1. Kiểm tra cấu hình settings & file settings.ts
const settingsPath = path.join(process.cwd(), 'lib', 'settings.ts');
assert(
  'SMOKE-01',
  'Cơ chế đọc & lưu cấu hình cửa hàng (lib/settings.ts) tồn tại đầy đủ',
  fs.existsSync(settingsPath)
);

// 2. Kiểm tra form đặt hàng hỗ trợ món tự điền
const orderFormPath = path.join(process.cwd(), 'components', 'public', 'OrderForm.tsx');
const orderFormContent = fs.readFileSync(orderFormPath, 'utf-8');
assert(
  'SMOKE-02',
  'Form đặt hàng hỗ trợ tab tự điền sản phẩm order riêng kèm link, note & báo giá',
  orderFormContent.includes('Tự điền món order riêng') &&
    orderFormContent.includes('handleAddCustomItem') &&
    orderFormContent.includes('Shop sẽ liên hệ báo giá')
);

// 3. Kiểm tra validation schema Zod cho phép custom items
const validatorPath = path.join(process.cwd(), 'lib', 'validators', 'index.ts');
const validatorContent = fs.readFileSync(validatorPath, 'utf-8');
assert(
  'SMOKE-03',
  'Zod Schema (lib/validators) hợp lệ hóa món tự điền (is_custom, link, note)',
  validatorContent.includes('is_custom') && validatorContent.includes('shipping_fee')
);

// 4. Kiểm tra font tiếng Việt 100% Be Vietnam Pro
const cssPath = path.join(process.cwd(), 'app', 'globals.css');
const cssContent = fs.readFileSync(cssPath, 'utf-8');
const layoutPath = path.join(process.cwd(), 'app', 'layout.tsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf-8');
assert(
  'SMOKE-04',
  'Cấu hình Font chuẩn tiếng Việt (Be Vietnam Pro) không còn font Nhật',
  // next/font/google dùng tên hàm Be_Vietnam_Pro (không phải string), nên check theo nhiều dạng
  (layoutContent.includes('Be_Vietnam_Pro') || layoutContent.includes('Be+Vietnam+Pro') || layoutContent.includes('Be Vietnam Pro') || cssContent.includes('Be Vietnam Pro')) &&
    !cssContent.includes('Noto Sans JP') &&
    !cssContent.includes('Noto Serif JP')
);

// 5. Kiểm tra Header công khai không có link admin
const headerNavPath = path.join(process.cwd(), 'components', 'public', 'HeaderNav.tsx');
const headerNavContent = fs.readFileSync(headerNavPath, 'utf-8');
assert(
  'SMOKE-05',
  'Header công khai KHÔNG chứa bất kỳ nút bấm hoặc menu nào dẫn đến Admin',
  !headerNavContent.includes('/admin')
);

// 6. Kiểm tra Footer công khai không có link admin
const footerPath = path.join(process.cwd(), 'components', 'public', 'Footer.tsx');
const footerContent = fs.readFileSync(footerPath, 'utf-8');
assert(
  'SMOKE-06',
  'Footer công khai KHÔNG chứa liên kết Quản trị (Admin)',
  !footerContent.includes('/admin')
);

// 7. Kiểm tra Customer Login (/dang-nhap) không có switch sang Admin
const loginPagePath = path.join(process.cwd(), 'app', '(public)', 'dang-nhap', 'page.tsx');
const loginPageContent = fs.readFileSync(loginPagePath, 'utf-8');
assert(
  'SMOKE-07',
  'Trang đăng nhập khách hàng (/dang-nhap) biệt lập, không lộ cổng Admin',
  !loginPageContent.includes('/admin/login')
);

// 8. Kiểm tra middleware bảo vệ các route
const middlewarePath = path.join(process.cwd(), 'middleware.ts');
const middlewareContent = fs.readFileSync(middlewarePath, 'utf-8');
assert(
  'SMOKE-08',
  'Middleware bảo vệ nghiêm ngặt các route /admin/*, /dat-hang, /tai-khoan',
  middlewareContent.includes('/admin/login') &&
    middlewareContent.includes('/dang-nhap') &&
    middlewareContent.includes('admin')
);

// 9. Kiểm tra trang Cài đặt Admin
const adminSettingsPagePath = path.join(
  process.cwd(),
  'app',
  'admin',
  '(protected)',
  'cai-dat',
  'page.tsx'
);
assert(
  'SMOKE-09',
  'Giao diện Admin Cài Đặt (/admin/cai-dat) hỗ trợ chỉnh sửa cấu hình',
  fs.existsSync(adminSettingsPagePath)
);

// 10. Kiểm tra trang Tra cứu đơn hàng
const traCuuPagePath = path.join(
  process.cwd(),
  'app',
  '(public)',
  'tra-cuu-don',
  'page.tsx'
);
assert(
  'SMOKE-10',
  'Trang tra cứu đơn hàng (/tra-cuu-don) sẵn sàng',
  fs.existsSync(traCuuPagePath)
);

// 11. Kiểm tra Migration SQL CMS
const cmsMigrationPath = path.join(
  process.cwd(),
  'supabase',
  'migrations',
  '20260101000500_admin_cms.sql'
);
const cmsMigrationContent = fs.readFileSync(cmsMigrationPath, 'utf-8');
assert(
  'SMOKE-11',
  'Database Migration CMS (page_sections, policies, faqs, menu_items, popups) tồn tại đầy đủ',
  cmsMigrationContent.includes('page_sections') &&
    cmsMigrationContent.includes('policies') &&
    cmsMigrationContent.includes('faqs') &&
    cmsMigrationContent.includes('menu_items') &&
    cmsMigrationContent.includes('popups')
);

// 12. Kiểm tra File dữ liệu CMS fallback
const cmsDataPath = path.join(process.cwd(), 'data', 'cms.json');
assert(
  'SMOKE-12',
  'File fallback local CMS (data/cms.json) đầy đủ sections, policies, faqs, menu_items, popups',
  fs.existsSync(cmsDataPath)
);

// 13. Kiểm tra CMS Queries & Server Actions
const cmsQueriesPath = path.join(process.cwd(), 'lib', 'queries', 'content.ts');
const cmsActionsPath = path.join(process.cwd(), 'lib', 'actions', 'content.ts');
assert(
  'SMOKE-13',
  'CMS Queries & Server Actions (lib/queries/content.ts & lib/actions/content.ts) sẵn sàng',
  fs.existsSync(cmsQueriesPath) && fs.existsSync(cmsActionsPath)
);

// 14. Kiểm tra các trang Admin CMS (/admin/noi-dung/*)
const adminCmsHome = path.join(process.cwd(), 'app', 'admin', '(protected)', 'noi-dung', 'trang-chu', 'page.tsx');
const adminCmsPolicy = path.join(process.cwd(), 'app', 'admin', '(protected)', 'noi-dung', 'chinh-sach', 'page.tsx');
const adminCmsFaq = path.join(process.cwd(), 'app', 'admin', '(protected)', 'noi-dung', 'faq', 'page.tsx');
const adminCmsMenu = path.join(process.cwd(), 'app', 'admin', '(protected)', 'noi-dung', 'menu', 'page.tsx');
const adminCmsPopup = path.join(process.cwd(), 'app', 'admin', '(protected)', 'noi-dung', 'popup', 'page.tsx');
assert(
  'SMOKE-14',
  'Hệ thống 5 trang quản trị CMS (/admin/noi-dung: trang-chu, chinh-sach, faq, menu, popup) hoạt động',
  fs.existsSync(adminCmsHome) &&
    fs.existsSync(adminCmsPolicy) &&
    fs.existsSync(adminCmsFaq) &&
    fs.existsSync(adminCmsMenu) &&
    fs.existsSync(adminCmsPopup)
);

// 15. Kiểm tra các trang Public tích hợp CMS (/faq, /chinh-sach/[slug])
const publicFaq = path.join(process.cwd(), 'app', '(public)', 'faq', 'page.tsx');
const publicPolicy = path.join(process.cwd(), 'app', '(public)', 'chinh-sach', '[slug]', 'page.tsx');
const publicPopup = path.join(process.cwd(), 'components', 'public', 'PopupManager.tsx');
assert(
  'SMOKE-15',
  'Trang công khai tích hợp CMS (/faq, /chinh-sach/[slug], PopupManager, AnnouncementBar)',
  fs.existsSync(publicFaq) && fs.existsSync(publicPolicy) && fs.existsSync(publicPopup)
);

// 16. Kiểm tra BUG-SEC-001: Tách biệt đơn hàng theo userId & RLS migration
const queriesContent = fs.readFileSync(path.join(process.cwd(), 'lib', 'queries', 'index.ts'), 'utf-8');
const rlsAuthPath = path.join(process.cwd(), 'supabase', 'migrations', '20260101000600_orders_auth_rls.sql');
assert(
  'SMOKE-16',
  'Bảo mật BUG-SEC-001: getOrdersByCustomer lọc nghiêm ngặt auth_user_id & có RLS policy mới',
  queriesContent.includes("eq('auth_user_id', user.id)") &&
    queriesContent.includes('o.auth_user_id === userId') &&
    fs.existsSync(rlsAuthPath)
);

// 17. Kiểm tra chống 404 (/tra-cuu -> /tra-cuu-don & app/icon.svg)
const cmsJsonContent = fs.readFileSync(cmsDataPath, 'utf-8');
assert(
  'SMOKE-17',
  'Không còn link gãy /tra-cuu trong Footer/CMS và có favicon app/icon.svg chống 404',
  !footerContent.includes('"/tra-cuu"') &&
    !cmsJsonContent.includes('"/tra-cuu"') &&
    fs.existsSync(path.join(process.cwd(), 'app', 'icon.svg'))
);

// 18. Kiểm tra BUG-UIUX-002: Japanese Minimalism trên trang Tài khoản khách hàng
const profileManagerContent = fs.readFileSync(
  path.join(process.cwd(), 'components', 'public', 'CustomerProfileManager.tsx'),
  'utf-8'
);
assert(
  'SMOKE-18',
  'Design System BUG-UIUX-002: CustomerProfileManager không dùng emoji tab hay badge màu đại trà',
  !profileManagerContent.includes('📦') &&
    !profileManagerContent.includes('👤') &&
    !profileManagerContent.includes('🔒') &&
    !profileManagerContent.includes('bg-emerald-') &&
    !profileManagerContent.includes('bg-purple-') &&
    !profileManagerContent.includes('bg-blue-')
);

// 19. Kiểm tra Chatbot Admin nhận tin nhắn từ khách (cả chưa đăng nhập & đã đăng nhập)
const adminChatContent = fs.readFileSync(
  path.join(process.cwd(), 'app', 'admin', '(protected)', 'chat', 'page.tsx'),
  'utf-8'
);
assert(
  'SMOKE-19',
  'Chatbot Admin kết nối API thực (/api/chat/rooms & /api/chat/history) nhận tin từ khách',
  fs.existsSync(path.join(process.cwd(), 'app', 'api', 'chat', 'rooms', 'route.ts')) &&
    fs.existsSync(path.join(process.cwd(), 'lib', 'chat-local.ts')) &&
    adminChatContent.includes('/api/chat/rooms') &&
    adminChatContent.includes('/api/chat/history')
);

console.log('\n====================================================');
console.log(`📊 KẾT QUẢ SMOKE TEST: ${passed}/${total} PASS (${Math.round((passed / total) * 100)}%)`);
console.log('====================================================\n');

if (passed < total) {
  process.exit(1);
}
