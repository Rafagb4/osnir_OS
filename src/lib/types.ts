
export type ServiceOrderStatus = 'Aberta' | 'Agendada' | 'Em Progresso' | 'Concluída' | 'Finalizado' | 'Em Orçamento';
export type ServiceOrderUrgency = 'Alta' | 'Média' | 'Baixa';

export type ServiceOrderItem = {
  id: string;
  type: 'service' | 'product';
  description: string;
  quantity: number;
  price: number;
};

export type ServiceOrder = {
  id: string;
  clientId?: string;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  location: string;
  description: string; // Laudo Tecnico (Relatório Técnico)
  urgency: ServiceOrderUrgency;
  status: ServiceOrderStatus;
  technicianId?: string;
  scheduledTime?: string;
  createdAt: string; // Data de Recebimento
  deliveryDate?: string; // Data de Entrega
  equipments: string; // Veículo
  plate?: string;
  km?: string;
  reportedDefects?: string; // Defeitos Relatados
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

export type Product = {
  id: string;
  description: string;
  category: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  notes?: string;
};

export type Service = {
  id: string;
  description: string;
  price: number;
};

export type Client = {
  id: string;
  clientType: 'fisica' | 'juridica';
  name: string;
  cpf?: string;
  cnpj?: string;
  mobile?: string;
  phone?: string;
  email?: string;
  address?: string;
  number?: string;
  neighborhood?: string;
  state?: string;
  city?: string;
  notes?: string;
  cep?: string;
};
    
