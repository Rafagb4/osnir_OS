
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback, useRef } from 'react';
import type { ServiceOrder } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MoreVertical, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ServiceOrderForm, { type ServiceOrderFormHandle } from '@/components/service-order-form';

export default function OrderPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const id = params.id as string;
  const isNewOrder = id === 'new';
  
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const formRef = useRef<ServiceOrderFormHandle>(null);

  const loadOrderFromStorage = useCallback(() => {
    if (isNewOrder) {
        setOrder(null); // Explicitly set to null for new orders
        return;
    }
    const savedOrdersRaw = localStorage.getItem('serviceOrders');
    if (savedOrdersRaw) {
      const savedOrders = JSON.parse(savedOrdersRaw) as ServiceOrder[];
      const foundOrder = savedOrders.find(o => o.id === id);
      if (foundOrder) {
        setOrder(foundOrder);
      } else {
        toast({
            variant: 'destructive',
            title: 'Erro',
            description: 'Ordem de serviço não encontrada.'
        });
        router.push('/orders');
      }
    }
  }, [id, isNewOrder, router, toast]);

  useEffect(() => {
    loadOrderFromStorage();
  }, [id, loadOrderFromStorage]);
  
  const handleSave = (values: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => {
    try {
      if (isNewOrder) {
        const existingOrdersRaw = localStorage.getItem('serviceOrders');
        const existingOrders = existingOrdersRaw ? JSON.parse(existingOrdersRaw) as ServiceOrder[] : [];

        const maxId = existingOrders.reduce((max, order) => {
            const orderIdNum = parseInt(order.id, 10);
            return !isNaN(orderIdNum) && orderIdNum > max ? orderIdNum : max;
        }, 1000); 

        const newId = (maxId + 1).toString();

        const newOrder: ServiceOrder = {
          ...values,
          id: newId,
          createdAt: new Date().toISOString(),
          status: values.status || 'Aberta',
        };
        
        const updatedOrders = [newOrder, ...existingOrders];
        localStorage.setItem('serviceOrders', JSON.stringify(updatedOrders));
        toast({
            title: 'Sucesso!',
            description: 'Nova ordem de serviço foi criada.',
        });

      } else { // Editing existing order
         const savedOrdersRaw = localStorage.getItem('serviceOrders');
         const savedOrders = savedOrdersRaw ? JSON.parse(savedOrdersRaw) as ServiceOrder[] : [];
      
         const updatedOrders = savedOrders.map(o => 
            o.id === id ? { ...o, ...values } : o
         );

         localStorage.setItem('serviceOrders', JSON.stringify(updatedOrders));
         toast({
            title: 'Sucesso!',
            description: 'Ordem de serviço foi atualizada.',
         });
      }

      window.dispatchEvent(new Event('storage'));
      router.push('/orders');

    } catch (error) {
       console.error("Failed to save order:", error);
       toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar a ordem de serviço.",
      });
    }
  };

  const handleDelete = () => {
    if (isNewOrder) return;
    try {
        const savedOrdersRaw = localStorage.getItem('serviceOrders');
        let savedOrders = savedOrdersRaw ? JSON.parse(savedOrdersRaw) as ServiceOrder[] : [];
        savedOrders = savedOrders.filter(o => o.id !== id);
        localStorage.setItem('serviceOrders', JSON.stringify(savedOrders));
        window.dispatchEvent(new Event('storage'));
        toast({
            title: "Excluída!",
            description: "A ordem de serviço foi excluída com sucesso."
        });
        router.push('/orders');
    } catch (error) {
        console.error("Failed to delete order:", error);
        toast({
            variant: "destructive",
            title: "Erro ao Excluir",
            description: "Não foi possível excluir a ordem de serviço.",
        });
    }
  };
  
  if (!isNewOrder && !order) {
    return <div className="p-8">Carregando Ordem de Serviço...</div>;
  }
  
  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="bg-blue-600 flex items-center justify-between px-3 sm:px-4 py-3 text-white shrink-0">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="text-white hover:bg-blue-700 hover:text-white">
              <ArrowLeft />
          </Button>
          <h1 className="font-semibold text-lg sm:text-xl leading-none select-none">
           {isNewOrder ? 'Nova Ordem de Serviço' : 'Editar Ordem de Serviço'}
          </h1>
          <div className="flex items-center space-x-1">
             <Button variant="ghost" onClick={() => formRef.current?.submit()} className="text-white hover:bg-blue-700 hover:text-white font-semibold px-4">
                Salvar
             </Button>
            {!isNewOrder && (
                <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-white hover:bg-blue-700 hover:text-white">
                                <MoreVertical />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Excluir</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente a ordem de serviço.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                                Excluir
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
          </div>
      </header>
       <main className="flex-1 overflow-y-auto">
          <ServiceOrderForm
            ref={formRef}
            onSubmit={handleSave}
            initialData={order}
            isNew={isNewOrder}
            hideSubmitButton
          />
       </main>
    </div>
  );
}

