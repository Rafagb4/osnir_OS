
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Check, MoreVertical, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/types';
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

const clientSchema = z.object({
  clientType: z.enum(['fisica', 'juridica']),
  name: z.string().min(1, 'Nome é obrigatório.'),
  cpf: z.string().optional(),
  cnpj: z.string().optional(),
  mobile: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email inválido.').optional().or(z.literal('')),
  address: z.string().optional(),
  number: z.string().optional(),
  neighborhood: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  cep: z.string().optional(),
  notes: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

export default function EditClientPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const id = params.id as string;
  const [client, setClient] = useState<Client | null>(null);

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
  });

  const loadClientFromStorage = useCallback(() => {
    if (!id) return;
    const savedClientsRaw = localStorage.getItem('clients');
    if (savedClientsRaw) {
      const savedClients = JSON.parse(savedClientsRaw) as Client[];
      const foundClient = savedClients.find(c => c.id === id);
      if (foundClient) {
        setClient(foundClient);
        form.reset(foundClient);
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: 'Cliente não encontrado.' });
        router.push('/clients');
      }
    }
  }, [id, form, router, toast]);

  useEffect(() => {
    loadClientFromStorage();
  }, [id, loadClientFromStorage]);
  
  const clientType = form.watch('clientType');

  const handleSubmit = (values: ClientFormValues) => {
    try {
      const savedClientsRaw = localStorage.getItem('clients');
      const savedClients = savedClientsRaw ? JSON.parse(savedClientsRaw) as Client[] : [];
      const updatedClients = savedClients.map(c => 
        c.id === id ? { ...c, ...values } : c
      );
      localStorage.setItem('clients', JSON.stringify(updatedClients));
      window.dispatchEvent(new Event('storage'));
      toast({ title: 'Sucesso!', description: 'Cliente atualizado.' });
      router.push('/clients');
    } catch (error) {
      console.error("Failed to save client:", error);
      toast({ variant: "destructive", title: "Erro ao Salvar", description: "Não foi possível salvar o cliente." });
    }
  };

  const handleDelete = () => {
    if (!id) return;
    try {
      let savedClients = JSON.parse(localStorage.getItem('clients') || '[]') as Client[];
      savedClients = savedClients.filter(c => c.id !== id);
      localStorage.setItem('clients', JSON.stringify(savedClients));
      window.dispatchEvent(new Event('storage'));
      toast({ title: "Excluído!", description: "O cliente foi excluído com sucesso." });
      router.push('/clients');
    } catch (error) {
      console.error("Failed to delete client:", error);
      toast({ variant: "destructive", title: "Erro ao Excluir", description: "Não foi possível excluir o cliente." });
    }
  };
  
  if (!client) {
      return <div className="p-8">Carregando...</div>;
  }

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-grow">
          <header className="flex items-center justify-between bg-primary h-14 px-4 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-primary/90">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6">Editar Cliente</h1>
            <div className="flex items-center">
              <Button type="submit" variant="ghost" className="hover:bg-primary/90 font-semibold px-4">
                Salvar
              </Button>
              <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="hover:bg-primary/90">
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
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente o cliente.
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

          <Tabs value={clientType} className="w-full mt-6" onValueChange={(value) => form.setValue('clientType', value as 'fisica' | 'juridica')}>
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto px-4">
              <TabsTrigger value="fisica" className="text-xs uppercase tracking-widest">Pessoa Física</TabsTrigger>
              <TabsTrigger value="juridica" className="text-xs uppercase tracking-widest">Pessoa Jurídica</TabsTrigger>
            </TabsList>
            
            <main className="mt-6 px-4 pb-6 max-w-md mx-auto w-full flex-grow">
                <div className="flex flex-col gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Nome</FormLabel>
                      <FormControl><Input placeholder={clientType === 'fisica' ? 'Nome do Cliente' : 'Razão Social'} {...field} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}/>
                  
                  {clientType === 'fisica' ? (
                      <FormField control={form.control} name="cpf" render={({ field }) => (<FormItem><FormControl><Input placeholder="CPF" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  ) : (
                      <FormField control={form.control} name="cnpj" render={({ field }) => (<FormItem><FormControl><Input placeholder="CNPJ" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  )}

                  <FormField control={form.control} name="mobile" render={({ field }) => (<FormItem><FormControl><Input placeholder="Celular" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  <FormField control={form.control} name="phone" render={({ field }) => (<FormItem><FormControl><Input placeholder="Telefone" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormControl><Input type="email" placeholder="Email" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  <FormField control={form.control} name="address" render={({ field }) => (<FormItem><FormControl><Input placeholder="Endereço" {...field} /></FormControl><FormMessage /></FormItem>)}/>

                  <div className="flex gap-3">
                     <FormField control={form.control} name="number" render={({ field }) => (
                          <FormItem className="w-1/3"><FormControl><Input placeholder="Número" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                      <FormField control={form.control} name="neighborhood" render={({ field }) => (
                          <FormItem className="flex-1"><FormControl><Input placeholder="Bairro" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                  </div>

                  <div className="flex gap-3">
                     <FormField control={form.control} name="state" render={({ field }) => (
                           <FormItem className="w-1/3">
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="AC">AC</SelectItem><SelectItem value="AL">AL</SelectItem><SelectItem value="AP">AP</SelectItem><SelectItem value="AM">AM</SelectItem>
                                    <SelectItem value="BA">BA</SelectItem><SelectItem value="CE">CE</SelectItem><SelectItem value="DF">DF</SelectItem><SelectItem value="ES">ES</SelectItem>
                                    <SelectItem value="GO">GO</SelectItem><SelectItem value="MA">MA</SelectItem><SelectItem value="MT">MT</SelectItem><SelectItem value="MS">MS</SelectItem>
                                    <SelectItem value="MG">MG</SelectItem><SelectItem value="PA">PA</SelectItem><SelectItem value="PB">PB</SelectItem><SelectItem value="PR">PR</SelectItem>
                                    <SelectItem value="PE">PE</SelectItem><SelectItem value="PI">PI</SelectItem><SelectItem value="RJ">RJ</SelectItem><SelectItem value="RN">RN</SelectItem>
                                    <SelectItem value="RS">RS</SelectItem><SelectItem value="RO">RO</SelectItem><SelectItem value="RR">RR</SelectItem><SelectItem value="SC">SC</SelectItem>
                                    <SelectItem value="SP">SP</SelectItem><SelectItem value="SE">SE</SelectItem><SelectItem value="TO">TO</SelectItem>
                                </SelectContent>
                              </Select>
                           </FormItem>
                        )}/>
                      <FormField control={form.control} name="city" render={({ field }) => (
                           <FormItem className="flex-1">
                              <Select onValueChange={field.onChange} value={field.value} disabled={!form.watch('state')}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Cidade" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {/* Cidades seriam carregadas aqui com base no estado */}
                                    <SelectItem value="varginha">Varginha</SelectItem>
                                </SelectContent>
                              </Select>
                           </FormItem>
                        )}/>
                  </div>
                  
                  <FormField control={form.control} name="cep" render={({ field }) => (<FormItem><FormControl><Input placeholder="CEP" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormControl><Textarea placeholder="Observações" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                </div>
            </main>
          </Tabs>
        </form>
      </Form>
    </div>
  );
}
