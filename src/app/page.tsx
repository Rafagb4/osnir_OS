
'use client'

import { useState, useEffect, useCallback } from 'react';
import type { ServiceOrder } from '@/lib/types';
import Dashboard from '@/components/dashboard';
import { getServiceOrders } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(() => {
    try {
      const savedOrders = localStorage.getItem('serviceOrders');
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders));
      } else {
        const initialOrders = getServiceOrders();
        setOrders(initialOrders);
        localStorage.setItem('serviceOrders', JSON.stringify(initialOrders));
      }
    } catch (error) {
        console.error("Failed to load or parse orders:", error);
        // Fallback to initial data if local storage is corrupt
        const initialOrders = getServiceOrders();
        setOrders(initialOrders);
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    window.addEventListener('storage', loadOrders);
    return () => {
      window.removeEventListener('storage', loadOrders);
    };
  }, [loadOrders]);
  
  if (loading) {
    return (
        <div className="p-6">
            <Skeleton className="h-10 w-32 mb-4 ml-auto" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
            </div>
            <Skeleton className="h-48 w-full" />
        </div>
    )
  }

  return (
      <Dashboard initialOrders={orders} />
  );
}
