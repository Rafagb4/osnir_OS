
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { Service } from '@/lib/types';

const serviceSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória.'),
  price: z.coerce.number().min(0, "O preço não pode ser negativo.").default(0),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

export default function AddServicePage() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      description: '',
      price: 0,
    },
  });

  const handleSubmit = (values: ServiceFormValues) => {
    try {
      const newService: Service = {
        ...values,
        id: `S-${Date.now()}`,
      };

      const existingServicesRaw = localStorage.getItem('services');
      const existingServices = existingServicesRaw ? JSON.parse(existingServicesRaw) : [];
      const updatedServices = [newService, ...existingServices];
      localStorage.setItem('services', JSON.stringify(updatedServices));
      window.dispatchEvent(new Event('storage'));

      toast({
        title: 'Sucesso!',
        description: 'Novo serviço adicionado.',
      });
      router.push('/services');
    } catch (error) {
      console.error("Failed to save new service:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar o novo serviço.",
      });
    }
  };

  return (
    <div className="bg-white font-sans flex flex-col min-h-screen">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <header className="flex items-center justify-between bg-blue-600 h-14 px-3 sm:px-6 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-blue-700">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6">Adicionar Serviço</h1>
            <Button type="submit" variant="ghost" size="icon" className="hover:bg-blue-700">
              <Check />
            </Button>
          </header>

          <main className="p-4 max-w-md mx-auto">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Descrição" {...field} />
                    </FormControl>
                     <FormMessage className="text-xs" />
                    <p className="text-xs text-gray-500 mt-0.5">Obrigatório*</p>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs text-gray-500 font-normal">Preço de Venda</FormLabel>
                    <FormControl>
                         <Input type="number" step="0.01" {...field} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </main>
        </form>
      </Form>
    </div>
  );
}
