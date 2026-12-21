import React from 'react';
import { getOrders } from '@/lib/queries';
import { OrdersTableClient } from './OrdersTableClient';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  return <OrdersTableClient initialOrders={orders} />;
}
