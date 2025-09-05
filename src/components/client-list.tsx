
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Client } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { User, Search, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';

type ClientListProps = {
  onSelectClient: (client: Client) => void;
};

export default function ClientList({ onSelectClient }: ClientListProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const loadData = useCallback(() => {
    const savedClients = localStorage.getItem('clients');
    if (savedClients) {
      setClients(JSON.parse(savedClients));
    }
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('storage', loadData);
    };
  }, [loadData]);

  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full relative">
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Buscar cliente..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <ScrollArea className="flex-grow -mr-4 pr-4">
        <ul className="divide-y divide-gray-200">
          {filteredClients.map((client) => (
            <li
              key={client.id}
              className="flex justify-between items-center px-2 py-3 cursor-pointer hover:bg-gray-50"
              onClick={() => onSelectClient(client)}
            >
              <div>
                <p className="text-sm font-medium leading-tight">{client.name}</p>
                <div className="flex items-center text-gray-500 text-xs mt-0.5 select-none">
                  <User className="mr-1.5 h-4 w-4" />
                  <span>{client.cpf || client.cnpj || 'Não informado'}</span>
                </div>
              </div>
            </li>
          ))}
          {filteredClients.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <p>Nenhum cliente encontrado.</p>
            </div>
          )}
        </ul>
      </ScrollArea>
       <Button
        aria-label="Cadastrar Cliente"
        className="absolute bottom-4 right-4 bg-green-500 hover:bg-green-600 text-white rounded-full px-5 py-2 h-auto shadow-md text-base font-semibold select-none"
        onClick={() => router.push('/clients/new')}
      >
        <Plus className="h-5 w-5" />
        Cadastrar
      </Button>
    </div>
  );
}
