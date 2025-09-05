
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Service } from '@/lib/types';
import { getServices } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const router = useRouter();

  const loadData = useCallback(() => {
    const savedServices = localStorage.getItem('services');
    if (savedServices) {
      setServices(JSON.parse(savedServices));
    } else {
      const initialServices = getServices();
      setServices(initialServices);
      localStorage.setItem('services', JSON.stringify(initialServices));
    }
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('storage', loadData);
    };
  }, [loadData]);
  
  return (
    <div className="bg-white font-sans text-black min-h-screen">
       <main className="pb-20">
        <ul className="divide-y divide-gray-300">
          {services.map((service) => (
            <li key={service.id} className="flex justify-between items-center px-4 py-3 text-base text-black">
              <span>{service.description}</span>
              <span>
                {service.price > 0 ? service.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}
              </span>
            </li>
          ))}
           {services.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <p>Nenhum serviço encontrado.</p>
              </div>
            )}
        </ul>
      </main>

      <Button
        aria-label="Adicionar"
        className="fixed bottom-4 right-4 bg-teal-400 hover:bg-teal-500 text-black rounded-full px-5 py-2 h-auto shadow-md text-base font-semibold select-none"
        onClick={() => router.push('/services/new')}
      >
        <Plus className="h-5 w-5" />
        Adicionar
      </Button>
    </div>
  );
}
