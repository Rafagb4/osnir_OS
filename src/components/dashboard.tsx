'use client';

import type { ServiceOrder } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardList, Users, Wrench, Box, Menu, Plus } from 'lucide-react';
import Link from 'next/link';

type DashboardProps = {
  initialOrders: ServiceOrder[];
};

const StatCard = ({ icon: Icon, value, label, color, bgColor }: { icon: React.ElementType, value: string | number, label: string, color: string, bgColor: string }) => (
    <Card className="shadow">
      <CardContent className="flex items-center space-x-4 p-4">
        <div className={`flex items-center justify-center w-10 h-10 rounded-full ${bgColor} ${color}`}>
          <Icon className="text-lg" />
        </div>
        <div>
          <p className="font-semibold text-gray-800 text-sm leading-none">{value}</p>
          <p className="text-gray-500 text-xs leading-tight">{label}</p>
        </div>
      </CardContent>
    </Card>
);

export default function Dashboard({ initialOrders }: DashboardProps) {
  
  const totalOrders = initialOrders.length;
  const totalCustomers = new Set(initialOrders.map(o => o.customerName)).size;
  const totalServices = initialOrders.reduce((acc, order) => acc + order.items.length, 0);

  const statusSummary = initialOrders.reduce((acc, order) => {
    const status = order.status;
    if (!acc[status]) {
      acc[status] = { count: 0, value: 0 };
    }
    acc[status].count++;
    acc[status].value += order.items.reduce((total, item) => total + item.price * item.quantity, 0) - order.discount;
    return acc;
  }, {} as Record<string, { count: number, value: number }>);


  return (
    <div className="bg-background min-h-screen">
      <header className="bg-primary flex items-center px-4 h-14 text-white shadow-md">
        <button aria-label="Menu" className="text-white text-xl mr-4">
          <Menu />
        </button>
        <h1 className="font-semibold text-lg leading-none">Home</h1>
         <div className="ml-auto">
          <Button variant="outline" size="sm" asChild className='text-primary-foreground border-primary-foreground/50 hover:bg-primary/80 hover:text-primary-foreground'>
            <Link href="/orders/new">
                <Plus className='mr-2 h-4 w-4'/>
                Nova OS
            </Link>
          </Button>
        </div>
      </header>

      <main className="p-4 max-w-md mx-auto">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <StatCard icon={ClipboardList} value={totalOrders} label="OS" color="text-white" bgColor="bg-teal-700" />
          <StatCard icon={Users} value={totalCustomers} label="Clientes" color="text-white" bgColor="bg-blue-500" />
          <StatCard icon={Wrench} value={totalServices} label="Serviços" color="text-white" bgColor="bg-orange-400" />
          <StatCard icon={Box} value="N/A" label="Produtos" color="text-white" bgColor="bg-red-500" />
        </div>

        <div className="bg-card rounded-lg shadow border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold px-4 py-2">Ordens de Serviço por Status</TableHead>
                <TableHead></TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(statusSummary).map(([status, data]) => (
                <TableRow key={status}>
                  <TableCell className="px-4 py-2">{status}</TableCell>
                  <TableCell className="px-4 py-2 text-center w-12">{data.count}</TableCell>
                  <TableCell className="px-4 py-2 text-right w-32">{data.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-6 text-center">
            <Button asChild>
                <Link href="/orders">Ver todas as Ordens</Link>
            </Button>
        </div>
      </main>
    </div>
  );
}
