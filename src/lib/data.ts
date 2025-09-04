import type { ServiceOrder, Technician } from './types';

const serviceOrders: ServiceOrder[] = [
  {
    id: 'SO-1001',
    customerName: 'John Doe',
    customerPhone: '555-1234',
    serviceType: 'Plumbing',
    location: '123 Main St, Anytown, USA',
    description: 'Leaky faucet in the kitchen.',
    urgency: 'High',
    status: 'Open',
    createdAt: new Date('2023-10-26T10:00:00Z').toISOString(),
  },
  {
    id: 'SO-1002',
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
  },
  {
    id: 'SO-1003',
    customerName: 'Peter Jones',
    customerPhone: '555-8765',
    serviceType: 'HVAC',
    location: '789 Pine Ln, Anytown, USA',
    description: 'AC unit is making a loud noise.',
    urgency: 'High',
    status: 'In Progress',
    technicianId: 'T-003',
    scheduledTime: new Date('2023-10-26T13:00:00Z').toISOString(),
    createdAt: new Date('2023-10-26T09:00:00Z').toISOString(),
  },
  {
    id: 'SO-1004',
    customerName: 'Mary Williams',
    customerPhone: '555-4321',
    serviceType: 'Appliance Repair',
    location: '321 Maple Dr, Anytown, USA',
    description: 'Refrigerator is not cooling.',
    urgency: 'Low',
    status: 'Completed',
    technicianId: 'T-001',
    scheduledTime: new Date('2023-10-25T15:00:00Z').toISOString(),
    createdAt: new Date('2023-10-24T16:00:00Z').toISOString(),
  },
    {
    id: 'SO-1005',
    customerName: 'David Brown',
    customerPhone: '555-5555',
    serviceType: 'Plumbing',
    location: '555 Elm St, Anytown, USA',
    description: 'Clogged drain in the bathroom.',
    urgency: 'Medium',
    status: 'Open',
    createdAt: new Date('2023-10-27T08:00:00Z').toISOString(),
  },
];

const technicians: Technician[] = [
  {
    id: 'T-001',
    name: 'Mike Miller',
    availability: 'Mon-Fri 9am-5pm',
    skills: ['Plumbing', 'Appliance Repair'],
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
