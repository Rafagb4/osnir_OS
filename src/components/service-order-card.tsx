'use client';

import {
  Flame,
  AlertTriangle,
  ArrowDownCircle,
  Calendar,
  CheckCircle2,
  CircleDot,
  Clock,
  User,
  MapPin,
  Settings,
  Printer,
  ChevronRight
} from 'lucide-react';
import type { ServiceOrder, Technician, ServiceOrderUrgency, ServiceOrderStatus } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';

type ServiceOrderCardProps = {
  order: ServiceOrder;
  technicians: Technician[];
  onUpdateOrder: (order: ServiceOrder) => void;
};

const urgencyIcons: Record<ServiceOrderUrgency, React.ReactNode> = {
  High: <Flame className="text-destructive" />,
  Medium: <AlertTriangle className="text-accent" />,
  Low: <ArrowDownCircle className="text-muted-foreground" />,
};

const urgencyColors: Record<ServiceOrderUrgency, string> = {
  High: 'bg-destructive/10 text-destructive-foreground border-destructive/20',
  Medium: 'bg-accent/10 text-accent-foreground border-accent/20',
  Low: 'bg-muted/50 text-muted-foreground border-border',
};

const statusIcons: Record<ServiceOrderStatus, React.ReactNode> = {
  Open: <CircleDot className="text-blue-500" />,
  Scheduled: <Calendar className="text-yellow-500" />,
  'In Progress': <Clock className="text-orange-500" />,
  Completed: <CheckCircle2 className="text-green-500" />,
  Finalizado: <CheckCircle2 className="text-green-700" />,
};


export default function ServiceOrderCard({ order, technicians, onUpdateOrder }: ServiceOrderCardProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);


  const handleAssignTechnician = (technicianId: string) => {
    onUpdateOrder({ ...order, technicianId, status: 'Scheduled' });
  };
  
  const assignedTechnician = technicians.find(t => t.id === order.technicianId);

  return (
    <Card className="flex flex-col hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline text-lg">{order.customerName}</CardTitle>
                <CardDescription>OS #{order.id}</CardDescription>
            </div>
            <Badge variant="outline" className={`flex items-center gap-2 ${urgencyColors[order.urgency]}`}>
              {urgencyIcons[order.urgency]}
              <span className="font-semibold">{order.urgency}</span>
            </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Settings size={16} />
          <span>{order.serviceType}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin size={16} />
          <span>{order.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
            {isClient && order.status === 'In Progress' ? <Clock className="text-orange-500 animate-spin" style={{animationDuration: '3s'}} /> : statusIcons[order.status]}
            <span className="font-medium">{order.status}</span>
        </div>
        {assignedTechnician && (
            <div className="flex items-center gap-2 text-sm pt-2">
                <User size={16} className="text-primary"/>
                <span className="font-medium text-primary">{assignedTechnician.name}</span>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/order/${order.id}`}>
            Details <ChevronRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        
        {order.status === 'Open' && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm">Assign</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {technicians.map(tech => (
                <DropdownMenuItem key={tech.id} onSelect={() => handleAssignTechnician(tech.id)}>
                  {tech.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardFooter>
    </Card>
  );
}
