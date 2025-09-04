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
  Phone,
  Settings
} from 'lucide-react';
import type { ServiceOrder, Technician, ServiceOrderUrgency, ServiceOrderStatus } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import React from 'react';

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
  'In Progress': <Clock className="text-orange-500 animate-spin-slow" />,
  Completed: <CheckCircle2 className="text-green-500" />,
};

export default function ServiceOrderCard({ order, technicians, onUpdateOrder }: ServiceOrderCardProps) {

  React.useEffect(() => {
    // Add a custom animation for the spinning clock icon
    const styleId = 'spin-slow-animation';
    if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
        @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
            animation: spin-slow 3s linear infinite;
        }
        `;
        document.head.appendChild(style);
    }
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
                <CardDescription>{order.id}</CardDescription>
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
            {statusIcons[order.status]}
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
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">Details</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-headline">Order Details: {order.id}</DialogTitle>
              <DialogDescription>
                Full information for service order.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2"><User size={16}/> <strong>{order.customerName}</strong></div>
              <div className="flex items-center gap-2"><Phone size={16}/> <a href={`tel:${order.customerPhone}`} className="text-primary hover:underline">{order.customerPhone}</a></div>
              <div className="flex items-center gap-2"><MapPin size={16}/> {order.location}</div>
              <Separator />
              <div className="flex items-center gap-2"><Settings size={16}/> {order.serviceType}</div>
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{order.description}</p>
              <div className="flex items-center gap-2">
                {urgencyIcons[order.urgency]} Urgency: <span className="font-bold">{order.urgency}</span>
              </div>
              <div className="flex items-center gap-2">
                {statusIcons[order.status]} Status: <span className="font-bold">{order.status}</span>
              </div>
              {assignedTechnician && (
                <div className="flex items-center gap-2"><User size={16} className="text-primary"/> Assigned to: <span className="font-bold text-primary">{assignedTechnician.name}</span></div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        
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
