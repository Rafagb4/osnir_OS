'use client';

import { useState } from 'react';
import type { ServiceOrder, Technician, ServiceOrderStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ServiceOrderCard from './service-order-card';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import ServiceOrderForm from './service-order-form';
import ScheduleSuggestions from './schedule-suggestions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';

type DashboardProps = {
  initialOrders: ServiceOrder[];
  initialTechnicians: Technician[];
};

const STATUSES: ServiceOrderStatus[] = ['Aberta', 'Agendada', 'Em Progresso', 'Concluída', 'Finalizado'];

export default function Dashboard({ initialOrders, initialTechnicians }: DashboardProps) {
  const [orders, setOrders] = useState<ServiceOrder[]>(initialOrders);
  const [technicians] = useState<Technician[]>(initialTechnicians);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();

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

  const handleUpdateOrder = (updatedOrder: ServiceOrder) => {
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    toast({
      title: 'Ordem Atualizada',
      description: `Ordem de serviço ${updatedOrder.id} foi atualizada.`,
    });
  };
  
  return (
    <div className="flex flex-col h-full bg-background">
      <header className="flex items-center justify-between p-4 md:p-6 border-b bg-card">
        <h1 className="text-2xl font-headline font-bold">Painel de Ordens de Serviço</h1>
        <div className="flex items-center gap-2">
          <ScheduleSuggestions orders={orders.filter(o => o.status === 'Aberta')} technicians={technicians} />
          
          <Sheet open={isFormOpen} onOpenChange={setIsFormOpen}>
            <SheetTrigger asChild>
              <Button>
                <PlusCircle />
                <span>Nova Ordem</span>
              </Button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-2xl w-full">
              <SheetHeader>
                <SheetTitle className="font-headline">Criar Ordem de Serviço</SheetTitle>
                <SheetDescription>
                  Preencha os detalhes para criar uma nova ordem de serviço.
                </SheetDescription>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-8rem)]">
                <div className="pr-6">
                 <ServiceOrderForm onSubmit={handleAddOrder} />
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <Tabs defaultValue="Aberta" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 mb-4">
            {STATUSES.map(status => (
              <TabsTrigger key={status} value={status}>{status}</TabsTrigger>
            ))}
          </TabsList>

          {STATUSES.map(status => (
            <TabsContent key={status} value={status}>
              <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {orders
                  .filter(o => o.status === status)
                  .map(order => (
                    <ServiceOrderCard key={order.id} order={order} technicians={technicians} onUpdateOrder={handleUpdateOrder} />
                  ))}
              </div>
              {orders.filter(o => o.status === status).length === 0 && (
                 <div className="text-center py-16 text-muted-foreground">
                    <p>Nenhuma ordem de serviço {status.toLowerCase()} encontrada.</p>
                 </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
