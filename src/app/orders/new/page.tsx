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
    <div>
       <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Nova Ordem de Serviço</h1>
        </div>
      </header>
      <main className="p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
            <ServiceOrderForm onSubmit={handleAddOrder} />
        </div>
      </main>
    </div>
  );
}
