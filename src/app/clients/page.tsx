
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Client } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const loadData = useCallback(() => {
    const savedClients = localStorage.getItem('clients');
    if (savedClients) {
      setClients(JSON.parse(savedClients).sort((a: Client, b: Client) => a.name.localeCompare(b.name)));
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
    <div className="bg-white font-sans text-black min-h-screen">
       <div className="p-4 sticky top-0 bg-white z-10 border-b">
         <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar cliente..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
       </div>
       <main className="pb-20">
        <ul className="divide-y divide-gray-300">
          {filteredClients.map((client) => (
            <li key={client.id}>
              <Link href={`/clients/${client.id}`} className="block px-4 py-3 hover:bg-gray-50 active:bg-gray-100">
                <p className="font-semibold text-gray-900">{client.name}</p>
              </Link>
            </li>
          ))}
           {filteredClients.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <p>Nenhum cliente encontrado.</p>
              </div>
            )}
        </ul>
      </main>

      <Button
        aria-label="Adicionar Cliente"
        className="fixed bottom-6 right-6 bg-teal-400 hover:bg-teal-500 text-black rounded-full w-14 h-14 shadow-lg"
        onClick={() => router.push('/clients/new')}
        size="icon"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
