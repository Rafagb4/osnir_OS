
'use client'

import { useState, useEffect, useCallback } from 'react';
import type { ServiceOrder } from '@/lib/types';
import Dashboard from '@/components/dashboard';
import { getServiceOrders } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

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
        const initialOrders = getServiceOrders();
        setOrders(initialOrders);
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
        loadOrders();
        window.addEventListener('storage', loadOrders);
        return () => {
          window.removeEventListener('storage', loadOrders);
        };
    }
  }, [isClient, loadOrders]);
  
  if (loading || !isClient) {
    return (
        <div className="p-6">
            <div className="flex justify-end mb-4">
              <Skeleton className="h-10 w-24" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
            </div>
            <Skeleton className="h-64 w-full" />
             <div className="mt-6 text-center">
                <Skeleton className="h-10 w-40 mx-auto" />
            </div>
        </div>
    )
  }

  return (
      <Dashboard initialOrders={orders} />
  );
}
