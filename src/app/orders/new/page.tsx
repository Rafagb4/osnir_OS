'use client';

import type { ServiceOrder } from '@/lib/types';
import ServiceOrderForm from '@/components/service-order-form';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewOrderPage() {
  const { toast } = useToast();
  const router = useRouter();

  const handleAddOrder = (newOrderData: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: ServiceOrder = {
      ...newOrderData,
      id: `OS-${String(Date.now()).slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Aberta',
    };
    
    try {
      const existingOrdersRaw = localStorage.getItem('serviceOrders');
      const existingOrders = existingOrdersRaw ? JSON.parse(existingOrdersRaw) : [];
      const updatedOrders = [newOrder, ...existingOrders];
      localStorage.setItem('serviceOrders', JSON.stringify(updatedOrders));
      window.dispatchEvent(new Event('storage'));

      toast({
        title: 'Sucesso!',
        description: 'Nova ordem de serviço foi criada.',
      });
      router.push('/orders');
    } catch (error) {
      console.error("Failed to save new order:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar a nova ordem de serviço.",
      });
    }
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