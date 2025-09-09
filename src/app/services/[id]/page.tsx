
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Check, MoreVertical, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Service } from '@/lib/types';
import { useEffect, useState, useCallback } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const serviceSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória.'),
  price: z.coerce.number().min(0, "O preço não pode ser negativo.").default(0),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

export default function EditServicePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const id = params.id as string;
  const [service, setService] = useState<Service | null>(null);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
  });

  const loadServiceFromStorage = useCallback(() => {
    if (!id) return;
    const savedServicesRaw = localStorage.getItem('services');
    if (savedServicesRaw) {
      const savedServices = JSON.parse(savedServicesRaw) as Service[];
      const foundService = savedServices.find(s => s.id === id);
      if (foundService) {
        setService(foundService);
        form.reset(foundService);
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: 'Serviço não encontrado.' });
        router.push('/services');
      }
    }
  }, [id, form, router, toast]);

  useEffect(() => {
    loadServiceFromStorage();
  }, [id, loadServiceFromStorage]);

  const handleSubmit = (values: ServiceFormValues) => {
    try {
      const savedServicesRaw = localStorage.getItem('services');
      const savedServices = savedServicesRaw ? JSON.parse(savedServicesRaw) as Service[] : [];
      const updatedServices = savedServices.map(s => 
        s.id === id ? { ...s, ...values } : s
      );
      localStorage.setItem('services', JSON.stringify(updatedServices));
      window.dispatchEvent(new Event('storage'));
      toast({ title: 'Sucesso!', description: 'Serviço atualizado.' });
      router.push('/services');
    } catch (error) {
      console.error("Failed to save service:", error);
      toast({ variant: "destructive", title: "Erro ao Salvar", description: "Não foi possível salvar o serviço." });
    }
  };

  const handleDelete = () => {
    if (!id) return;
    try {
      let savedServices = JSON.parse(localStorage.getItem('services') || '[]') as Service[];
      savedServices = savedServices.filter(s => s.id !== id);
      localStorage.setItem('services', JSON.stringify(savedServices));
      window.dispatchEvent(new Event('storage'));
      toast({ title: "Excluído!", description: "O serviço foi excluído com sucesso." });
      router.push('/services');
    } catch (error) {
      console.error("Failed to delete service:", error);
      toast({ variant: "destructive", title: "Erro ao Excluir", description: "Não foi possível excluir o serviço." });
    }
  };

  if (!service) {
    return <div className="p-8">Carregando...</div>;
  }

  return (
    <div className="bg-white font-sans flex flex-col min-h-screen">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <header className="flex items-center justify-between bg-blue-600 h-14 px-3 sm:px-6 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-blue-700">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6">Editar Serviço</h1>
            <div className="flex items-center">
              <Button type="submit" variant="ghost" className="hover:bg-blue-700 font-semibold px-4">
                Salvar
              </Button>
              <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="hover:bg-blue-700">
                            <MoreVertical />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Excluir</span>
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                    </DropdownMenuContent>
                </DropdownMenu>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente o serviço.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                            Excluir
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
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
