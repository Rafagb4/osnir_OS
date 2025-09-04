'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { ServiceOrder } from '@/lib/types';
import { getServiceOrderById as getInitialOrderById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Printer, Share2, ArrowLeft, Edit } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';

const defaultLogo = 'https://i.imgur.com/J1yJO3s.png';

export default function ServiceOrderPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [logoUrl, setLogoUrl] = useState(defaultLogo);
  const [isClient, setIsClient] = useState(false);
  
  const loadData = useCallback(() => {
    if (id) {
      const savedOrdersRaw = localStorage.getItem('serviceOrders');
      if (savedOrdersRaw) {
        const savedOrders = JSON.parse(savedOrdersRaw) as ServiceOrder[];
        const foundOrder = savedOrders.find(o => o.id === id);
        if (foundOrder) {
          setOrder(foundOrder);
        } else {
           setOrder(getInitialOrderById(id) || null);
        }
      } else {
         setOrder(getInitialOrderById(id) || null);
      }
    }
    
    const companyDataRaw = localStorage.getItem('companyData');
    if (companyDataRaw) {
        const companyData = JSON.parse(companyDataRaw);
        if (companyData.logoUrl) {
            setLogoUrl(companyData.logoUrl);
        } else {
            setLogoUrl(defaultLogo);
        }
    } else {
        setLogoUrl(defaultLogo);
    }
  }, [id]);


  useEffect(() => {
    setIsClient(true);
    loadData();

    window.addEventListener('storage', loadData);

    return () => {
        window.removeEventListener('storage', loadData);
    }
  }, [id, loadData]);

  if (!isClient) {
    return <div className="p-8">Carregando...</div>;
  }
  
  if (!order) {
    return <div className="p-8">Ordem de Serviço não encontrada</div>;
  }

  const assignedTechnician = order.technicianId ? { name: 'Wesley/Frank/Wilson' } : null;

  const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal - (order.discount || 0);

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
    <div className="bg-gray-100 min-h-screen">
       <header className="p-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" asChild>
            <Link href="/orders">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold text-gray-800">Detalhes da OS</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
             <Link href={`/order/${order.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
             </Link>
          </Button>
          <Button variant="outline" onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Compartilhar
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </header>

      <main className="p-4 md:p-8">
        <Card className="max-w-4xl mx-auto p-4 sm:p-8 print-container bg-white">
            <CardHeader className="p-0">
                 {/* Company Header */}
                <div className="flex justify-between items-start pb-3 mb-3 border-b">
                    <Image src={logoUrl} alt="WG Diesel Logo" width={80} height={80} className="object-contain" data-ai-hint="mechanic mascot logo"/>
                    <div className="text-right">
                        <h2 className="text-sm font-bold text-gray-800">WG Diesel E Direção Hidráulica</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">Wesley/Frank/Wilson</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Vereador Pedro Júlio, 30, Jd Andere, Varginha - MG</p>
                        <p className="text-xs text-muted-foreground mt-0.5">(35) 98854-1060 / wesleyasw@hotmail.com</p>
                        <p className="text-xs text-muted-foreground mt-0.5">CNPJ: 41142956000105</p>
                    </div>
                </div>

                <div className="text-center font-bold text-sm tracking-wide border-b py-1 mb-3">
                    <h1>ORDEM DE SERVIÇO</h1>
                </div>

                {/* Order and Client Info */}
                <div className="flex text-xs">
                    <div className="flex-1 pr-4 border-r">
                        <div className="border-b pb-1 mb-1">
                            <p className="font-bold">Dados do Cliente</p>
                            <p className="font-normal mt-1">{order.customerName}</p>
                        </div>
                         <div className="border-b pb-1 mb-1 mt-2">
                            <p className="font-bold">Equipamentos</p>
                            <p className="font-normal mt-1">{order.equipments}</p>
                        </div>
                        <div className="mt-2">
                            <p className="font-bold">Laudo Técnico</p>
                            <p className="font-normal mt-1">{order.description}</p>
                        </div>
                    </div>
                    <div className="w-48 pl-4">
                       <table className="w-full text-xs">
                          <tbody>
                            <tr>
                              <td className="font-bold pb-1">Número da OS</td>
                              <td className="text-right pb-1">#{order.id}</td>
                            </tr>
                             <tr>
                              <td className="font-bold py-1 border-t">Data</td>
                              <td className="text-right py-1 border-t">{new Date(order.createdAt).toLocaleDateString()}</td>
                            </tr>
                            <tr>
                              <td className="font-bold py-1 border-t">Status</td>
                              <td className="text-right py-1 border-t font-bold">{order.status}</td>
                            </tr>
                             <tr>
                              <td className="font-bold pt-2 border-t">Subtotal</td>
                              <td className="text-right pt-2 border-t">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                            <tr>
                              <td className="font-bold py-1 border-t text-red-600">Descontos</td>
                              <td className="text-right py-1 border-t text-red-600">{(order.discount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                             <tr>
                              <td className="font-bold pt-1 border-t">Total</td>
                              <td className="font-bold text-right pt-1 border-t">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                          </tbody>
                        </table>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0 mt-4">
                {/* Services */}
                <div className="mb-4">
                    <div className="border-b-2 font-bold mb-1">Serviços Prestados</div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[10%] h-8 text-xs">Item</TableHead>
                                <TableHead className="h-8 text-xs">Descrição</TableHead>
                                <TableHead className="text-right h-8 text-xs">Qtd.</TableHead>
                                <TableHead className="text-right h-8 text-xs">Preço Unit.</TableHead>
                                <TableHead className="text-right h-8 text-xs">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {order.items.map((item, index) => (
                                <TableRow key={index} className='text-xs'>
                                    <TableCell className="py-1">{index + 1}</TableCell>
                                    <TableCell className="py-1">{item.description}</TableCell>
                                    <TableCell className="text-right py-1">{item.quantity}</TableCell>
                                    <TableCell className="text-right py-1">{item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                                    <TableCell className="text-right py-1">{(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                
                {/* Warranty/Notes */}
                <div className="text-xs mt-8">
                    <div className="font-bold">Garantia</div>
                    <p className="mt-1">OBS.: {order.notes}</p>
                </div>

                {/* Signatures */}
                <div className="flex justify-around items-center text-center mt-20 text-xs">
                    <div className="w-1/3 pt-1 border-t">
                        <p className="mt-1">{assignedTechnician ? assignedTechnician.name : 'Assinatura do Técnico'}</p>
                    </div>
                    <div className="w-1/3 pt-1 border-t">
                        <p className="mt-1">Assinatura do Cliente</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
