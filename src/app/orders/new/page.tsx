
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
    try {
      const existingOrdersRaw = localStorage.getItem('serviceOrders');
      const existingOrders = existingOrdersRaw ? JSON.parse(existingOrdersRaw) as ServiceOrder[] : [];

      // Find the highest numeric ID and increment it
      const maxId = existingOrders.reduce((max, order) => {
        const orderIdNum = parseInt(order.id.replace('OS-', ''), 10);
        return !isNaN(orderIdNum) && orderIdNum > max ? orderIdNum : max;
      }, 0);
      
      const newId = (maxId > 0 ? maxId + 1 : 1001).toString();

      const newOrder: ServiceOrder = {
        ...newOrderData,
        id: newId,
        createdAt: new Date().toISOString(),
        status: 'Aberta',
      };
      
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
       <header className="bg-blue-600 flex items-center px-4 h-14 border-b border-gray-200 no-print shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-white hover:bg-blue-700 hover:text-white -ml-2">
            <Link href="/orders">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-lg font-semibold text-white">Nova Ordem de Serviço</h1>
        </div>
      </header>
       <main className="flex-1 overflow-y-auto">
        <ServiceOrderForm 
            onSubmit={handleAddOrder} 
            submitButtonText="CRIAR"
        />
      </main>
    </div>
  );
}
