import fs from 'fs';
import path from 'path';
import type { Product, OrderBatch, Customer } from '@/types';
import {
  FALLBACK_PRODUCTS,
  FALLBACK_BATCHES,
  FALLBACK_CUSTOMERS,
} from '@/lib/fallback-data';

const PRIMARY_DATA_DIR = path.join(process.cwd(), 'data');
const TMP_DATA_DIR = '/tmp/mise-data';

function resolveReadPath(filename: string): string | null {
  const tmpFile = path.join(TMP_DATA_DIR, filename);
  if (fs.existsSync(tmpFile)) return tmpFile;

  const primaryFile = path.join(PRIMARY_DATA_DIR, filename);
  if (fs.existsSync(primaryFile)) return primaryFile;

  return null;
}

function writeJsonFile(filename: string, data: unknown): void {
  const payload = JSON.stringify(data, null, 2);

  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(PRIMARY_DATA_DIR, filename), payload, 'utf-8');
    // Keep /tmp copy in sync if it exists so reads always see latest
    const tmpFile = path.join(TMP_DATA_DIR, filename);
    if (fs.existsSync(tmpFile)) {
      fs.writeFileSync(tmpFile, payload, 'utf-8');
    }
    return;
  } catch {
    // Fallback to /tmp on read-only filesystems (e.g. Vercel serverless)
  }

  try {
    if (!fs.existsSync(TMP_DATA_DIR)) {
      fs.mkdirSync(TMP_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(TMP_DATA_DIR, filename), payload, 'utf-8');
  } catch (err) {
    console.error(`Error writing local data (${filename}):`, err);
  }
}

function readCollection<T>(filename: string, seed: T[]): T[] {
  try {
    const filePath = resolveReadPath(filename);
    if (filePath) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // Fallback to seed
  }
  return [...seed];
}

// --- Products ---
export function getLocalProducts(): Product[] {
  return readCollection<Product>('products.json', FALLBACK_PRODUCTS);
}

export function upsertLocalProduct(
  input: Omit<Product, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Product {
  const list = getLocalProducts();
  const now = new Date().toISOString();

  if (input.id) {
    const idx = list.findIndex((p) => p.id === input.id);
    if (idx >= 0) {
      const updated: Product = {
        ...list[idx],
        ...input,
        id: list[idx].id,
        updated_at: now,
      };
      list[idx] = updated;
      writeJsonFile('products.json', list);
      return updated;
    }
  }

  const created: Product = {
    ...input,
    id: input.id || `prod-${Date.now()}`,
    created_at: now,
    updated_at: now,
  };
  list.unshift(created);
  writeJsonFile('products.json', list);
  return created;
}

export function deleteLocalProduct(id: string): boolean {
  const list = getLocalProducts();
  const next = list.filter((p) => p.id !== id);
  if (next.length === list.length) return false;
  writeJsonFile('products.json', next);
  return true;
}

// --- Batches ---
export function getLocalBatches(): OrderBatch[] {
  return readCollection<OrderBatch>('batches.json', FALLBACK_BATCHES);
}

export function upsertLocalBatch(
  input: Omit<OrderBatch, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): OrderBatch {
  const list = getLocalBatches();
  const now = new Date().toISOString();

  if (input.id) {
    const idx = list.findIndex((b) => b.id === input.id);
    if (idx >= 0) {
      const updated: OrderBatch = {
        ...list[idx],
        ...input,
        id: list[idx].id,
        updated_at: now,
      };
      list[idx] = updated;
      writeJsonFile('batches.json', list);
      return updated;
    }
  }

  const created: OrderBatch = {
    ...input,
    id: input.id || `batch-${Date.now()}`,
    created_at: now,
    updated_at: now,
  };
  list.unshift(created);
  writeJsonFile('batches.json', list);
  return created;
}

export function deleteLocalBatch(id: string): boolean {
  const list = getLocalBatches();
  const next = list.filter((b) => b.id !== id);
  if (next.length === list.length) return false;
  writeJsonFile('batches.json', next);
  return true;
}

// --- Customers ---
export function getLocalCustomers(): Customer[] {
  return readCollection<Customer>('customers.json', FALLBACK_CUSTOMERS);
}

export function updateLocalCustomer(id: string, patch: Partial<Customer>): boolean {
  const list = getLocalCustomers();
  const idx = list.findIndex((c) => c.id === id);
  if (idx < 0) return false;
  list[idx] = { ...list[idx], ...patch, updated_at: new Date().toISOString() };
  writeJsonFile('customers.json', list);
  return true;
}

export function deleteLocalCustomer(id: string): boolean {
  const list = getLocalCustomers();
  const next = list.filter((c) => c.id !== id);
  if (next.length === list.length) return false;
  writeJsonFile('customers.json', next);
  return true;
}
