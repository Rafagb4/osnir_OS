
'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Check, User, Phone, Mail, MapPin, AlignLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/types';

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

export default function NewClientPage() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      clientType: 'fisica',
      name: '',
      cpf: '',
      cnpj: '',
      mobile: '',
      phone: '',
      email: '',
      address: '',
      number: '',
      neighborhood: '',
      state: '',
      city: '',
      cep: '',
      notes: '',
    },
  });
  
  const clientType = form.watch('clientType');

  const handleSubmit = (values: ClientFormValues) => {
    try {
      const newClient: Client = {
        ...values,
        id: `C-${Date.now()}`,
      };

      const existingClientsRaw = localStorage.getItem('clients');
      const existingClients = existingClientsRaw ? JSON.parse(existingClientsRaw) : [];
      const updatedClients = [newClient, ...existingClients];
      localStorage.setItem('clients', JSON.stringify(updatedClients));
      window.dispatchEvent(new Event('storage'));

      toast({
        title: 'Sucesso!',
        description: 'Novo cliente adicionado.',
      });
      router.push('/clients');
    } catch (error) {
      console.error("Failed to save new client:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar o novo cliente.",
      });
    }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-grow">
          <header className="flex items-center justify-between bg-primary h-14 px-4 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-primary/90">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6">Adicionar Cliente</h1>
            <Button type="submit" variant="ghost" size="icon" className="hover:bg-primary/90">
              <Check />
            </Button>
          </header>

          <Tabs defaultValue="fisica" className="w-full mt-6" onValueChange={(value) => form.setValue('clientType', value as 'fisica' | 'juridica')}>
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
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!form.watch('state')}>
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
