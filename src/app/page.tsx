'use client'

import { useState, useEffect, useCallback } from 'react';
import type { ServiceOrder } from '@/lib/types';
import Dashboard from '@/components/dashboard';
import { getServiceOrders } from '@/lib/data';

export default function Home() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);

  const loadOrders = useCallback(() => {
    const savedOrders = localStorage.getItem('serviceOrders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      const initialOrders = getServiceOrders();
      setOrders(initialOrders);
      localStorage.setItem('serviceOrders', JSON.stringify(initialOrders));
    }
  }, []);

  useEffect(() => {
    loadOrders();
    window.addEventListener('storage', loadOrders);
    return () => {
      window.removeEventListener('storage', loadOrders);
    };
  }, [loadOrders]);

  return (
      <Dashboard initialOrders={orders} />
  );
}