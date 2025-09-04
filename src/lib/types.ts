export type ServiceOrderStatus = 'Open' | 'Scheduled' | 'In Progress' | 'Completed' | 'Finalizado';
export type ServiceOrderUrgency = 'High' | 'Medium' | 'Low';

export type ServiceOrderItem = {
  description: string;
  quantity: number;
  price: number;
};

export type ServiceOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  location: string;
  description: string; // Laudo Tecnico
  urgency: ServiceOrderUrgency;
  status: ServiceOrderStatus;
  technicianId?: string;
  scheduledTime?: string;
  createdAt: string;
  equipments: string;
  items: ServiceOrderItem[];
  discount: number;
  notes: string; // Garantia / OBS
};

export type Technician = {
  id: string;
  name: string;
  availability: string;
  skills: string[];
  location: string;
};
