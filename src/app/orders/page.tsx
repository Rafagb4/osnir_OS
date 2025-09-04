'use client';

import { useState } from 'react';
import type { ServiceOrder } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, FileText, Send } from 'lucide-react';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import ServiceOrderForm from '@/components/service-order-form';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getServiceOrders } from '@/lib/data';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function ServiceOrderListItem({ order, onToggle, isOpen }: { order: ServiceOrder; onToggle: () => void; isOpen: boolean; }) {
  const router = useRouter();
  const total = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) - order.discount;

  const handlePrint = () => {
     router.push(`/order/${order.id}`);
     setTimeout(() => window.print(), 500); // Give page time to load
  };
  
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Ordem de Serviço #${order.id}`,
        text: `Veja os detalhes da Ordem de Serviço #${order.id}`,
        url: `${window.location.origin}/order/${order.id}`,
      })
        .catch((error) => console.log('Error sharing', error));
    } else {
      alert('A função de compartilhamento não é suportada neste navegador.');
    }
  };

  return (
    <section className="border-b border-gray-200 px-4 py-3 cursor-pointer select-text" onClick={onToggle}>
      <div className="flex justify-between mb-1">
        <p className="font-semibold text-gray-600">{order.customerName}</p>
        <p className="text-gray-500 text-sm">{new Date(order.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
      </div>
      <div className="flex justify-between mb-1">
        <p className="font-bold">#{order.id}</p>
        <p className="font-bold">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
      </div>
      <div className="flex justify-between mb-3">
        <p className="text-gray-500">Status</p>
        <p className="font-bold">{order.status}</p>
      </div>
      {isOpen && (
        <div className="flex justify-center space-x-8 action-buttons">
          <Button aria-label="Editar" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" asChild>
            <Link href={`/order/${order.id}`}>
                <Pencil className="text-lg" />
            </Link>
          </Button>
          <Button aria-label="PDF" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" onClick={() => router.push(`/order/${order.id}`)}>
             <FileText className="text-lg" />
          </Button>
          <Button aria-label="Enviar" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" onClick={handleShare}>
            <Send className="text-lg" />
          </Button>
        </div>
      )}
    </section>
  );
}


export default function AllOrdersPage() {
  const [orders, setOrders] = useState<ServiceOrder[]>(getServiceOrders());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const handleAddOrder = (newOrderData: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: ServiceOrder = {
      ...newOrderData,
      id: `OS-${Math.floor(Math.random() * 10000)}`,
      createdAt: new Date().toISOString(),
      status: 'Aberta',
    };
    setOrders(prev => [newOrder, ...prev]);
    setIsFormOpen(false);
    toast({
      title: 'Sucesso!',
      description: 'Nova ordem de serviço foi criada.',
    });
  };
  
  const handleToggle = (id: string) => {
    setOpenItemId(prevId => (prevId === id ? null : id));
  };
  
  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="pb-24">
        {orders.map(order => (
          <ServiceOrderListItem 
            key={order.id} 
            order={order} 
            isOpen={openItemId === order.id}
            onToggle={() => handleToggle(order.id)}
          />
        ))}
        {orders.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                <p>Nenhuma ordem de serviço encontrada.</p>
            </div>
        )}
      </main>

       <Sheet open={isFormOpen} onOpenChange={setIsFormOpen}>
            <SheetTrigger asChild>
                 <button
                    aria-label="Nova OS"
                    className="fixed bottom-6 right-6 bg-teal-400 text-black font-mono font-semibold rounded-lg px-5 py-3 flex items-center space-x-2 shadow-lg hover:bg-teal-500 focus:outline-none"
                    onClick={() => router.push('/orders/new')}
                >
                    <span className="text-2xl font-extrabold select-none">+</span>
                    <span className="select-none">Nova OS</span>
                </button>
            </SheetTrigger>
       </Sheet>

    </div>
  );
}
