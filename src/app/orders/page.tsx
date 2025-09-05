
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ServiceOrder, Technician } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, FileText, Send, Trash } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { getServiceOrders, getTechnicians } from '@/lib/data';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function ServiceOrderListItem({ order, onToggle, isOpen, onDelete }: { order: ServiceOrder; onToggle: () => void; isOpen: boolean; onDelete: (id: string) => void; }) {
  const router = useRouter();
  const total = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) - (order.discount || 0);
  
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
        <div className="flex justify-center space-x-4 action-buttons">
          <Button aria-label="Editar" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" asChild>
            <Link href={`/order/${order.id}/edit`}>
                <Pencil className="text-lg" />
            </Link>
          </Button>
          <Button aria-label="PDF" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" onClick={() => router.push(`/order/${order.id}`)}>
             <FileText className="text-lg" />
          </Button>
          <Button aria-label="Enviar" className="bg-blue-600 rounded-md p-3 text-white shadow-md hover:bg-blue-700" size="icon" onClick={handleShare}>
            <Send className="text-lg" />
          </Button>
           <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button aria-label="Excluir" variant="destructive" className="rounded-md p-3 text-white shadow-md" size="icon">
                  <Trash className="text-lg" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso irá excluir permanentemente a ordem de serviço
                    e remover seus dados de nossos servidores.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(order.id)}>Excluir</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
      )}
    </section>
  );
}

export default function AllOrdersPage() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const loadData = useCallback(() => {
    const savedOrders = localStorage.getItem('serviceOrders');
    const savedTechnicians = localStorage.getItem('technicians');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      const initialOrders = getServiceOrders();
       localStorage.setItem('serviceOrders', JSON.stringify(initialOrders));
      setOrders(initialOrders);
    }
    if (savedTechnicians) {
      setTechnicians(JSON.parse(savedTechnicians));
    } else {
      setTechnicians(getTechnicians());
    }
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('storage', loadData);
    };
  }, [loadData]);

  const saveData = (newOrders: ServiceOrder[]) => {
    localStorage.setItem('serviceOrders', JSON.stringify(newOrders));
    setOrders(newOrders);
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteOrder = (id: string) => {
    try {
      const updatedOrders = orders.filter(o => o.id !== id);
      saveData(updatedOrders);
      toast({
        title: 'Sucesso!',
        description: 'Ordem de serviço excluída.',
      });
    } catch (error) {
      console.error("Failed to delete order:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Excluir",
        description: "Não foi possível excluir a ordem de serviço.",
      });
    }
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
            onDelete={handleDeleteOrder}
          />
        ))}
        {orders.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p>Nenhuma ordem de serviço encontrada.</p>
          </div>
        )}
      </main>

      <button
        aria-label="Nova OS"
        className="fixed bottom-6 right-6 bg-teal-400 text-black font-mono font-semibold rounded-lg px-5 py-3 flex items-center space-x-2 shadow-lg hover:bg-teal-500 focus:outline-none"
        onClick={() => router.push('/orders/new')}
      >
        <span className="text-2xl font-extrabold select-none">+</span>
        <span className="select-none">Nova OS</span>
      </button>
    </div>
  );
}
