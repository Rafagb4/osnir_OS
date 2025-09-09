
'use client';

import type { ServiceOrder, Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardList, Users, Wrench, Box, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type DashboardProps = {
  orders: ServiceOrder[];
  products: Product[];
};

const StatCard = ({ icon: Icon, value, label, color, bgColor, href }: { icon: React.ElementType, value: string | number, label: string, color: string, bgColor: string, href?: string }) => {
    const cardContent = (
         <Card className="shadow hover:shadow-lg transition-shadow">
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

    if (href) {
        return <Link href={href}>{cardContent}</Link>;
    }

    return cardContent;
};

export default function Dashboard({ orders, products }: DashboardProps) {
  
  const totalOrders = orders.length;
  const totalCustomers = new Set(orders.map(o => o.customerName)).size;
  const totalServices = orders.reduce((acc, order) => acc + order.items.filter(i => i.type === 'service').length, 0);
  const totalProducts = products.length;

  const statusSummary = orders.reduce((acc, order) => {
    const status = order.status;
    if (!acc[status]) {
      acc[status] = { count: 0, value: 0 };
    }
    acc[status].count++;
    acc[status].value += order.items.reduce((total, item) => total + item.price * item.quantity, 0) - (order.discount || 0);
    return acc;
  }, {} as Record<string, { count: number, value: number }>);


  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="p-6">
         <div className="flex justify-end mb-4">
          <Button asChild>
            <Link href="/orders/new">
                <Plus className='mr-2 h-4 w-4'/>
                Nova OS
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard icon={ClipboardList} value={totalOrders} label="OS" color="text-white" bgColor="bg-teal-700" href="/orders" />
          <StatCard icon={Users} value={totalCustomers} label="Clientes" color="text-white" bgColor="bg-blue-500" href="/clients" />
          <StatCard icon={Wrench} value={totalServices} label="Serviços" color="text-white" bgColor="bg-orange-400" href="/services" />
          <StatCard icon={Box} value={totalProducts} label="Produtos" color="text-white" bgColor="bg-red-500" href="/products" />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold px-4 py-3 text-gray-700">Ordens de Serviço por Status</TableHead>
                <TableHead className="text-center">Qtd.</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(statusSummary).map(([status, data]) => (
                <TableRow key={status}>
                  <TableCell className="px-4 py-3">{status}</TableCell>
                  <TableCell className="px-4 py-3 text-center">{data.count}</TableCell>
                  <TableCell className="px-4 py-3 text-right">{data.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-6 text-center">
            <Button asChild variant="outline">
                <Link href="/orders">Ver todas as Ordens</Link>
            </Button>
        </div>
      </main>
    </div>
  );
}
