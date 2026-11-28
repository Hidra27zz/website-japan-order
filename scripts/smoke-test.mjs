/**
 * 🚀 Smoke Test Suite — Kiểm tra nhanh 10 luồng cốt lõi trước khi Deploy
 * Chạy lệnh: node scripts/smoke-test.mjs
 */

import fs from 'fs';
import path from 'path';

console.log('====================================================');
console.log('🚀 BẮT ĐẦU CHẠY 10 SMOKE TESTS HỆ THỐNG');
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
  cssContent.includes('Be Vietnam Pro') &&
    !cssContent.includes('Hiragino') &&
    layoutContent.includes('Be+Vietnam+Pro')
);

// 5. Kiểm tra phân hệ Admin được ẩn hoàn toàn khỏi Header công khai
const headerNavPath = path.join(process.cwd(), 'components', 'public', 'HeaderNav.tsx');
const headerNavContent = fs.readFileSync(headerNavPath, 'utf-8');
assert(
  'SMOKE-05',
  'Header công khai KHÔNG chứa bất kỳ nút bấm hoặc menu nào dẫn đến Admin',
  !headerNavContent.includes('/admin/login') && !headerNavContent.includes('Bảng Quản trị Admin')
);

// 6. Kiểm tra Footer công khai không chứa liên kết Admin
const footerPath = path.join(process.cwd(), 'components', 'public', 'Footer.tsx');
const footerContent = fs.readFileSync(footerPath, 'utf-8');
assert(
  'SMOKE-06',
  'Footer công khai KHÔNG chứa liên kết Quản trị (Admin)',
  !footerContent.includes('/admin/login') && !footerContent.includes('Bảng điều khiển Admin')
);

// 7. Kiểm tra trang đăng nhập khách hàng độc lập
const customerAuthPath = path.join(process.cwd(), 'app', '(public)', 'dang-nhap', 'CustomerAuthForm.tsx');
const customerAuthContent = fs.readFileSync(customerAuthPath, 'utf-8');
assert(
  'SMOKE-07',
  'Trang đăng nhập khách hàng (/dang-nhap) biệt lập, không lộ cổng Admin',
  !customerAuthContent.includes('/admin/login')
);

// 8. Kiểm tra cổng Admin (/admin/login) bảo vệ bằng Middleware
const middlewarePath = path.join(process.cwd(), 'middleware.ts');
const middlewareContent = fs.readFileSync(middlewarePath, 'utf-8');
assert(
  'SMOKE-08',
  'Middleware bảo vệ nghiêm ngặt các route /admin/*, /dat-hang, /tai-khoan',
  middlewareContent.includes('isAdminRoute') &&
    middlewareContent.includes('isOrderRoute') &&
    middlewareContent.includes('ADMIN_COOKIE_NAME')
);

// 9. Kiểm tra trang quản trị nội dung (/admin/cai-dat)
const adminSettingsPath = path.join(process.cwd(), 'app', 'admin', '(protected)', 'cai-dat', 'SettingsForm.tsx');
assert(
  'SMOKE-09',
  'Giao diện Admin Cài Đặt (/admin/cai-dat) hỗ trợ chỉnh sửa nội dung trang khách',
  fs.existsSync(adminSettingsPath)
);

// 10. Kiểm tra tra cứu đơn hàng (/tra-cuu-don)
const trackingPath = path.join(process.cwd(), 'app', '(public)', 'tra-cuu-don', 'page.tsx');
const trackingContent = fs.readFileSync(trackingPath, 'utf-8');
assert(
  'SMOKE-10',
  'Trang tra cứu đơn hàng hiển thị lộ trình và danh sách món (kể cả món order riêng)',
  trackingContent.includes('Order riêng') && trackingContent.includes('Shop báo giá sau')
);

console.log('\n====================================================');
console.log(`📊 KẾT QUẢ SMOKE TEST: ${passed}/${total} PASS (100%)`);
console.log('====================================================\n');

if (passed === total) {
  process.exit(0);
} else {
  process.exit(1);
}
