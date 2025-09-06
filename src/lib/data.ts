

import type { ServiceOrder, Technician, Product, Service } from './types';

const serviceOrders: ServiceOrder[] = [
  {
    id: '3062',
    clientId: 'C-1',
    customerName: 'Costa Guindastes',
    customerPhone: 'N/A',
    serviceType: 'Manutenção Corretiva',
    location: 'N/A',
    description: 'Reparo das molas do potenciômetro reserva do carrinho de travamento e destravamento do pistão',
    urgency: 'Média',
    status: 'Finalizado',
    createdAt: new Date('2025-08-27T10:00:00Z').toISOString(),
    equipments: 'Não especificado',
    items: [
      {
        id: 'item-1',
        type: 'service',
        description: 'Mão De Obra Dos Itens Relacionados',
        quantity: 1,
        price: 400,
      }
    ],
    discount: 0,
    notes: 'Peça na mão',
    technicianId: 'T-001',
    scheduledTime: new Date('2023-10-27T14:00:00Z').toISOString(),
    plate: 'ABC-1234',
    km: '150000',
    reportedDefects: 'Mola do potenciômetro quebrada.'
  },
  {
    id: '1001',
    clientId: 'C-2',
    customerName: 'João da Silva',
    customerPhone: '(35) 9999-1234',
    serviceType: 'Direção Hidráulica',
    location: 'Rua Principal, 123, Varginha, MG',
    description: 'Vazamento na mangueira da direção hidráulica.',
    urgency: 'Alta',
    status: 'Aberta',
    createdAt: new Date('2023-10-26T10:00:00Z').toISOString(),
    equipments: 'Caminhão Ford Cargo',
    items: [{ id: 'item-2', type: 'service', description: 'Mão de obra', quantity: 1, price: 100 }],
    discount: 0,
    notes: 'Cliente aguardando orçamento da peça.',
    plate: 'XYZ-9876',
    km: '250000',
    reportedDefects: 'Direção pesada e vazamento de fluído.'
  },
  {
    id: '1002',
    clientId: 'C-3',
    customerName: 'Maria Oliveira',
    customerPhone: '(35) 9888-5678',
    serviceType: 'Motor',
    location: 'Avenida do Contorno, 456, Varginha, MG',
    description: 'Motor falhando em baixa rotação.',
    urgency: 'Média',
    status: 'Agendada',
    technicianId: 'T-002',
    scheduledTime: new Date('2023-10-27T14:00:00Z').toISOString(),
    createdAt: new Date('2023-10-26T11:30:00Z').toISOString(),
    equipments: 'Trator Valtra',
    items: [{ id: 'item-3', type: 'service', description: 'Diagnóstico com scanner', quantity: 1, price: 150 }],
    discount: 0,
    notes: 'Verificar bicos injetores.',
    plate: 'TRT-2023',
    km: '5000h',
    reportedDefects: 'Motor sem força.'
  },
];

const technicians: Technician[] = [
  {
    id: 'T-001',
    name: 'Wesley/Frank/Wilson',
    availability: 'Seg-Sex 9h-17h',
    skills: ['Direção Hidráulica', 'Reparo de Motor', 'Manutenção Corretiva'],
    location: 'Varginha, MG',
  },
  {
    id: 'T-002',
    name: 'Carlos Pereira',
    availability: 'Seg-Sab 8h-18h',
    skills: ['Elétrica', 'Freios'],
    location: 'Varginha, MG',
  },
  {
    id: 'T-003',
    name: 'Antônio Costa',
    availability: 'Ter-Sab 10h-19h',
    skills: ['Freios', 'Direção Hidráulica'],
    location: 'Varginha, MG',
  },
];

const products: Product[] = [
  { id: 'P-001', description: '08 lâmpadas baú/02 lâmpadas do farol/04 lentes', category: 'Geral', unit: 'UNID', purchasePrice: 300, salePrice: 366.00 },
  { id: 'P-002', description: '6 Prisioneiros', category: 'Geral', unit: 'UNID', purchasePrice: 15, salePrice: 20.00 },
  { id: 'P-003', description: 'Abel de vedação', category: 'Geral', unit: 'UNID', purchasePrice: 0, salePrice: 0.00 },
  { id: 'P-004', description: 'Abracadeira de 3 canos injetores', category: 'Geral', unit: 'UNID', purchasePrice: 8, salePrice: 11.00 },
  { id: 'P-005', description: 'Abracadeira de mangueira', category: 'Geral', unit: 'UNID', purchasePrice: 3, salePrice: 4.50 },
  { id: 'P-006', description: 'ABRAÇADEIRA AÇO ROSCA SEM FIM 13X19X14', category: 'Geral', unit: 'UNID', purchasePrice: 5, salePrice: 7.00 },
];

const services: Service[] = [
    { id: 'S-001', description: 'Alinhamento Dianteiro', price: 60.00 },
    { id: 'S-002', description: 'Balanceamento De Roda', price: 60.00 },
    { id: 'S-003', description: 'Check Up Eletrônico', price: 120.00 },
    { id: 'S-004', description: 'Completar Óleo Diferencial', price: 20.00 },
    { id: 'S-005', description: 'Conferência E E Regulagem No Sistema Pneumático', price: 200.00 },
    { id: 'S-006', description: 'Conferência E Reparo Em Chicote Elétrico', price: 190.00 },
    { id: 'S-007', description: 'Destravamento E Limpeza Da Solenoide Da Bomba Injetora', price: 150.00 },
    { id: 'S-008', description: 'Destravamneto De Válvula', price: 50.00 },
    { id: 'S-009', description: 'Furação de suporte', price: 80.00 },
    { id: 'S-010', description: 'Guincho', price: 300.00 },
    { id: 'S-011', description: 'Instalação De Abraçadeira', price: 20.00 },
    { id: 'S-012', description: 'Isolar Mangueira Do Ar quente', price: 20.00 },
    { id: 'S-013', description: 'Içamento de motor', price: 0.00 },
];


export const getServiceOrders = (): ServiceOrder[] => serviceOrders.sort((a, b) => parseInt(b.id, 10) - parseInt(a.id, 10));
export const getTechnicians = (): Technician[] => technicians;
export const getServiceOrderById = (id: string): ServiceOrder | undefined => serviceOrders.find(o => o.id === id);
export const getProducts = (): Product[] => products;
export const getServices = (): Service[] => services;
