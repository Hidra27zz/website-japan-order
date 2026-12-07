import fs from 'fs';
import path from 'path';
import type { Order } from '@/types';

const ORDERS_FILE_PATH = path.join(process.cwd(), 'data', 'orders.json');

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
    if (fs.existsSync(ORDERS_FILE_PATH)) {
      const raw = fs.readFileSync(ORDERS_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Order[]) : [];
    }
  } catch {
    // Ignore file read errors
  }
  return [];
}

export function appendLocalUserOrder(order: Order): void {
  try {
    const dir = path.dirname(ORDERS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const existing = readLocalUserOrders();
    existing.unshift(order);
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(existing, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local order:', err);
  }
}

export function updateLocalUserOrder(orderId: string, patch: Partial<Order>): boolean {
  try {
    const existing = readLocalUserOrders();
    const idx = existing.findIndex((o) => o.id === orderId);
    if (idx < 0) return false;
    existing[idx] = { ...existing[idx], ...patch, updated_at: new Date().toISOString() };
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(existing, null, 2), 'utf-8');
    return true;
  } catch {
    return false;
  }
}
