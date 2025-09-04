'use client'

import Dashboard from '@/components/dashboard';
import { getServiceOrders } from '@/lib/data';

export default function Home() {
  const initialOrders = getServiceOrders();

  return (
      <Dashboard initialOrders={initialOrders} />
  );
}
