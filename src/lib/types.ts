export type ServiceOrderStatus = 'Open' | 'Scheduled' | 'In Progress' | 'Completed';
export type ServiceOrderUrgency = 'High' | 'Medium' | 'Low';

export type ServiceOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  location: string;
  description: string;
  urgency: ServiceOrderUrgency;
  status: ServiceOrderStatus;
  technicianId?: string;
  scheduledTime?: string;
  createdAt: string;
};

export type Technician = {
  id: string;
  name: string;
  availability: string;
  skills: string[];
  location: string;
};
