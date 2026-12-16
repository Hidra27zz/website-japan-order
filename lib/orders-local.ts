import fs from 'fs';
import path from 'path';
import type { Order } from '@/types';

const PRIMARY_DATA_DIR = path.join(process.cwd(), 'data');
const TMP_DATA_DIR = '/tmp/mise-data';
const ORDERS_FILENAME = 'orders.json';

function resolveOrdersReadPath(): string | null {
  const tmpFile = path.join(TMP_DATA_DIR, ORDERS_FILENAME);
  if (fs.existsSync(tmpFile)) return tmpFile;

  const primaryFile = path.join(PRIMARY_DATA_DIR, ORDERS_FILENAME);
  if (fs.existsSync(primaryFile)) return primaryFile;

  return null;
}

function writeOrdersFile(orders: Order[]): void {
  const payload = JSON.stringify(orders, null, 2);

  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(PRIMARY_DATA_DIR, ORDERS_FILENAME), payload, 'utf-8');
    const tmpFile = path.join(TMP_DATA_DIR, ORDERS_FILENAME);
    if (fs.existsSync(tmpFile)) {
      fs.writeFileSync(tmpFile, payload, 'utf-8');
    }
    return;
  } catch {
    // Fallback to /tmp on read-only filesystems (e.g. Vercel)
  }

  try {
    if (!fs.existsSync(TMP_DATA_DIR)) {
      fs.mkdirSync(TMP_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(TMP_DATA_DIR, ORDERS_FILENAME), payload, 'utf-8');
  } catch (err) {
    console.error('Error saving local orders:', err);
  }
}

export const SEED_DEMO_ORDERS: Order[] = [
  {
    id: '1',
    code: 'DH2026-0008',
    customer_id: 'c1',
    auth_user_id: 'seed-user-1',
    batch_id: 'b1',
    customer_name: 'Nguyễn Phương Linh',
    customer_phone: '0901234567',
    customer_zalo: '0901234567',
    items: [{ product_id: '1', name: 'Nước thần SK-II 230ml', qty: 1, price_vnd: 4250000 }],
    subtotal: 4250000,
    shipping_fee: 30000,
    total: 4280000,
    deposit: 2000000,
    status: 'new',
    admin_note: 'Giao giờ hành chính Quận 1',
    source: 'web',
    created_at: '2026-11-28T08:00:00.000Z',
    updated_at: '2026-11-28T08:00:00.000Z',
  },
  {
    id: '2',
    code: 'DH2026-0007',
    customer_id: 'c2',
    auth_user_id: 'seed-user-2',
    batch_id: 'b1',
    customer_name: 'Trần Minh Quân',
    customer_phone: '0988776655',
    customer_zalo: '0988776655',
    items: [{ product_id: '3', name: 'Matcha Marukyu Aoarashi', qty: 2, price_vnd: 460000 }],
    subtotal: 920000,
    shipping_fee: 30000,
    total: 950000,
    deposit: 500000,
    status: 'deposited',
    admin_note: 'Khách quen đặt qua Zalo',
    source: 'zalo',
    created_at: '2026-11-28T07:00:00.000Z',
    updated_at: '2026-11-28T07:00:00.000Z',
  },
  {
    id: '3',
    code: 'DH2026-0006',
    customer_id: 'c3',
    auth_user_id: 'seed-user-3',
    batch_id: 'b1',
    customer_name: 'Lê Thuỳ Dung',
    customer_phone: '0912345678',
    customer_zalo: '0912345678',
    items: [
      { product_id: '6', name: 'Ấm Hario Buono Kettle', qty: 1, price_vnd: 790000 },
      { product_id: '2', name: 'Kem chống nắng Anessa', qty: 1, price_vnd: 540000 },
    ],
    subtotal: 1330000,
    shipping_fee: 30000,
    total: 1360000,
    deposit: 1360000,
    status: 'ordered',
    admin_note: 'Đã mua tại Ginza',
    source: 'web',
    created_at: '2026-11-28T06:00:00.000Z',
    updated_at: '2026-11-28T06:00:00.000Z',
  },
];

export function readLocalUserOrders(): Order[] {
  try {
    const filePath = resolveOrdersReadPath();
    if (filePath) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Order[]) : [];
    }
  } catch {
    // Ignore file read errors
  }
  return [];
}

/**
 * Trả về toàn bộ đơn hàng cho Admin (gộp đơn tạo mới và seed demo nếu chưa khởi tạo file).
 */
export function readAllLocalOrdersForAdmin(): Order[] {
  const filePath = resolveOrdersReadPath();
  if (filePath) {
    return readLocalUserOrders();
  }
  return [...SEED_DEMO_ORDERS];
}

export function appendLocalUserOrder(order: Order): void {
  try {
    const existing = readAllLocalOrdersForAdmin();
    existing.unshift(order);
    writeOrdersFile(existing);
  } catch (err) {
    console.error('Error saving local order:', err);
  }
}

export function updateLocalUserOrder(orderId: string, patch: Partial<Order>): boolean {
  try {
    const existing = readAllLocalOrdersForAdmin();
    const idx = existing.findIndex((o) => o.id === orderId);
    if (idx < 0) return false;
    existing[idx] = { ...existing[idx], ...patch, updated_at: new Date().toISOString() };
    writeOrdersFile(existing);
    return true;
  } catch {
    return false;
  }
}

export function deleteLocalOrder(orderId: string): boolean {
  try {
    const existing = readAllLocalOrdersForAdmin();
    const next = existing.filter((o) => o.id !== orderId);
    if (next.length === existing.length) return false;
    writeOrdersFile(next);
    return true;
  } catch {
    return false;
  }
}
