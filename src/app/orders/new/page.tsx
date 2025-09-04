'use client';

import { useState } from 'react';
import type { ServiceOrder } from '@/lib/types';
import ServiceOrderForm from '@/components/service-order-form';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewOrderPage() {
  const { toast } = useToast();
  const router = useRouter();

  const handleAddOrder = (newOrderData: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => {
    // In a real app, you'd save this to a database
    console.log("New order created:", newOrderData);
    toast({
      title: 'Sucesso!',
      description: 'Nova ordem de serviço foi criada.',
    });
    router.push('/');
  };
  
  return (
    <div className="h-screen bg-gray-100 flex flex-col">
       <header className="bg-white flex items-center px-6 h-16 border-b border-gray-200 no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/orders">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold">Nova Ordem de Serviço</h1>
        </div>
      </header>
      <main className="p-4 md:p-6 flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-sm">
            <ServiceOrderForm onSubmit={handleAddOrder} />
        </div>
      </main>
    </div>
  );
}
