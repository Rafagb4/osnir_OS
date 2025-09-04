'use client';
import { useParams } from 'next/navigation';
import { getServiceOrderById, getTechnicians } from '@/lib/data';
import { useEffect, useState } from 'react';
import type { ServiceOrder, Technician } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Printer, Share2, ArrowLeft } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';

export default function ServiceOrderPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (id) {
      const foundOrder = getServiceOrderById(id);
      setOrder(foundOrder || null);
      const allTechnicians = getTechnicians();
      setTechnicians(allTechnicians);
    }
  }, [id]);

  if (!isClient) {
    return <div className="p-8">Carregando...</div>; // Or a skeleton loader
  }
  
  if (!order) {
    return <div className="p-8">Ordem de Serviço não encontrada</div>;
  }

  const assignedTechnician = technicians.find(t => t.id === order.technicianId);

  const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal - order.discount;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Ordem de Serviço #${order.id}`,
        text: `Veja os detalhes da Ordem de Serviço #${order.id}`,
        url: window.location.href,
      })
        .then(() => console.log('Successful share'))
        .catch((error) => console.log('Error sharing', error));
    } else {
      alert('A função de compartilhamento não é suportada neste navegador.');
    }
  };

  return (
    <div className="bg-background min-h-screen">
       <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Ordem de Serviço</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleShare} className="text-primary-foreground border-primary-foreground/50 hover:bg-primary/80 hover:text-primary-foreground">
            <Share2 className="mr-2 h-4 w-4" />
            Compartilhar
          </Button>
          <Button variant="outline" onClick={handlePrint} className="text-primary-foreground border-primary-foreground/50 hover:bg-primary/80 hover:text-primary-foreground">
            <Printer className="mr-2 h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </header>

      <main className="p-4 md:p-8">
        <Card className="max-w-4xl mx-auto p-4 sm:p-8 print-container">
            <CardHeader className="p-0">
                 {/* Company Header */}
                <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-4">
                        <Image src="https://i.imgur.com/J1yJO3s.png" alt="WG Logo" width={100} height={100} data-ai-hint="mechanic logo"/>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">WG Diesel E Direção Hidráulica</h2>
                            <p className="text-sm text-muted-foreground">Wesley/Frank/Wilson</p>
                            <p className="text-sm text-muted-foreground">Vereador Pedro Júlio, 30, Jd Andere, Varginha - MG</p>
                            <p className="text-sm text-muted-foreground">(35) 98854-1060 / wesleyasw@hotmail.com</p>
                            <p className="text-sm text-muted-foreground">CNPJ: 41142956000105</p>
                        </div>
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-wider">ORDEM DE SERVIÇO</h1>
                </div>

                 {/* Order Info */}
                <div className="flex justify-end mb-4">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-b py-2">
                        <span className="font-semibold">Número da OS:</span><span>#{order.id}</span>
                        <span className="font-semibold">Data:</span><span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        <span className="font-semibold">Status:</span><span className="font-bold">{order.status}</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                {/* Client Data */}
                <div className="mb-4">
                    <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Dados do Cliente</div>
                    <div className="border border-t-0 p-2 rounded-b-md">{order.customerName}</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Data</div>
                        <div className="border border-t-0 p-2 rounded-b-md">{new Date(order.createdAt).toLocaleDateString()}</div>
                    </div>
                     <div>
                        <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Equipamentos</div>
                        <div className="border border-t-0 p-2 rounded-b-md">{order.equipments}</div>
                    </div>
                </div>
               
                {/* Laudo Tecnico */}
                <div className="mb-4">
                    <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Laudo Técnico</div>
                    <div className="border border-t-0 p-2 rounded-b-md min-h-[60px]">{order.description}</div>
                </div>

                {/* Services */}
                <div className="mb-4">
                    <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Serviços Prestados</div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[10%]">Item</TableHead>
                                <TableHead>Descrição</TableHead>
                                <TableHead className="text-right">Quantidade</TableHead>
                                <TableHead className="text-right">Preço</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {order.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{item.description}</TableCell>
                                    <TableCell className="text-right">{item.quantity}</TableCell>
                                    <TableCell className="text-right">{item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                                    <TableCell className="text-right">{(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="flex justify-end border-t mt-[-1px]">
                         <div className="w-1/3 grid grid-cols-2 gap-x-4 p-2 font-bold bg-gray-100">
                             <span>Total de Serviços</span>
                             <span className="text-right">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                         </div>
                    </div>
                </div>

                {/* Totals */}
                 <div className="flex justify-end mb-8">
                    <div className="w-1/3">
                        <div className="grid grid-cols-2">
                           <span className="p-1">Subtotal</span><span className="text-right p-1">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                           <span className="p-1">Descontos</span><span className="text-right p-1 text-red-600">{order.discount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                           <Separator className="col-span-2 my-1" />
                           <span className="font-bold p-1">Total</span><span className="font-bold text-right p-1">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                    </div>
                </div>

                {/* Warranty/Notes */}
                <div className="mb-16">
                    <div className="border p-2 rounded-t-md bg-gray-100 font-bold">Garantia</div>
                    <div className="border border-t-0 p-2 rounded-b-md">OBS.: {order.notes}</div>
                </div>

                {/* Signatures */}
                <div className="flex justify-around items-center text-center">
                    <div className="w-1/3">
                        <Separator />
                        <p className="mt-2 text-sm">{assignedTechnician ? assignedTechnician.name : 'Assinatura do Técnico'}</p>
                    </div>
                    <div className="w-1/3">
                        <Separator />
                        <p className="mt-2 text-sm">Assinatura do Cliente</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
