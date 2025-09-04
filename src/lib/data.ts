import type { ServiceOrder, Technician } from './types';

const serviceOrders: ServiceOrder[] = [
  {
    id: '3062',
    customerName: 'Costa Guindastes',
    customerPhone: 'N/A',
    serviceType: 'Manutenção Corretiva',
    location: 'N/A',
    description: 'Reparo das molas do potenciômetro reserva do carrinho de travamento e destravamento do pistão',
    urgency: 'Medium',
    status: 'Finalizado',
    createdAt: new Date('2025-08-27T10:00:00Z').toISOString(),
    equipments: 'Não especificado',
    items: [
      {
        description: 'Mão De Obra Dos Itens Relacionados',
        quantity: 1,
        price: 400,
      }
    ],
    discount: 0,
    notes: 'Peça na mão',
    technicianId: 'T-001',
    scheduledTime: new Date('2023-10-27T14:00:00Z').toISOString(),
  },
  {
    id: '1001',
    customerName: 'John Doe',
    customerPhone: '555-1234',
    serviceType: 'Plumbing',
    location: '123 Main St, Anytown, USA',
    description: 'Leaky faucet in the kitchen.',
    urgency: 'High',
    status: 'Open',
    createdAt: new Date('2023-10-26T10:00:00Z').toISOString(),
    equipments: 'Kitchen Sink',
    items: [{ description: 'Labor', quantity: 1, price: 100 }],
    discount: 0,
    notes: 'N/A',
  },
  {
    id: '1002',
    customerName: 'Jane Smith',
    customerPhone: '555-5678',
    serviceType: 'Electrical',
    location: '456 Oak Ave, Anytown, USA',
    description: 'Power outlet not working in the living room.',
    urgency: 'Medium',
    status: 'Scheduled',
    technicianId: 'T-002',
    scheduledTime: new Date('2023-10-27T14:00:00Z').toISOString(),
    createdAt: new Date('2023-10-26T11:30:00Z').toISOString(),
    equipments: 'Wall Outlet',
    items: [{ description: 'Labor', quantity: 1, price: 75 }],
    discount: 0,
    notes: 'N/A',
  },
];

const technicians: Technician[] = [
  {
    id: 'T-001',
    name: 'Wesley/Frank/Wilson',
    availability: 'Mon-Fri 9am-5pm',
    skills: ['Plumbing', 'Appliance Repair', 'Manutenção Corretiva'],
    location: 'Anytown, USA',
  },
  {
    id: 'T-002',
    name: 'Sarah Wilson',
    availability: 'Mon-Sat 8am-6pm',
    skills: ['Electrical', 'HVAC'],
    location: 'Anytown, USA',
  },
  {
    id: 'T-003',
    name: 'Chris Green',
    availability: 'Tue-Sat 10am-7pm',
    skills: ['HVAC', 'Plumbing'],
    location: 'Anytown, USA',
  },
];

export const getServiceOrders = (): ServiceOrder[] => serviceOrders;
export const getTechnicians = (): Technician[] => technicians;
export const getServiceOrderById = (id: string): ServiceOrder | undefined => serviceOrders.find(o => o.id === id);
