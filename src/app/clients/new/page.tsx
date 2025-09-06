
'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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

const InputField = ({
  icon: Icon,
  name,
  placeholder,
  control,
  required = false,
  type = 'text',
}: {
  icon?: React.ElementType;
  name: keyof ClientFormValues;
  placeholder: string;
  control: any;
  required?: boolean;
  type?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <div className="flex items-center gap-3">
          <div className="w-6 text-center">
            {Icon && <Icon className="text-gray-500" />}
          </div>
          <div className="flex flex-col w-full">
            <FormControl>
              <Input type={type} placeholder={placeholder} {...field} />
            </FormControl>
            <FormMessage className="text-xs" />
            {required && <span className="text-xs text-gray-500 mt-1">Obrigatório*</span>}
          </div>
        </div>
      </FormItem>
    )}
  />
);

export default function AddClientPage() {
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
    // Apenas o nome é obrigatório, então a validação do Zod já cuida disso.
    // Se o nome não for fornecido, a submissão falhará e a mensagem de erro será exibida.
    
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
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <header className="flex items-center justify-between bg-primary h-14 px-4 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-primary/90">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6">Adicionar Cliente</h1>
            <Button type="submit" variant="ghost" size="icon" className="hover:bg-primary/90">
              <Check />
            </Button>
          </header>

          <Tabs defaultValue="fisica" className="w-full mt-6 px-4" onValueChange={(value) => form.setValue('clientType', value as 'fisica' | 'juridica')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="fisica" className="text-xs uppercase tracking-widest">Pessoa Física</TabsTrigger>
              <TabsTrigger value="juridica" className="text-xs uppercase tracking-widest">Pessoa Jurídica</TabsTrigger>
            </TabsList>
            
            <main className="mt-6 px-2 pb-6 max-w-md mx-auto w-full">
                <div className="flex flex-col gap-4">
                  <InputField icon={User} name="name" placeholder={clientType === 'fisica' ? 'Nome do Cliente' : 'Razão Social'} control={form.control} required />
                  
                  {clientType === 'fisica' ? (
                      <InputField name="cpf" placeholder="CPF" control={form.control} />
                  ) : (
                      <InputField name="cnpj" placeholder="CNPJ" control={form.control} />
                  )}

                  <InputField icon={Phone} name="mobile" placeholder="Celular" control={form.control} />
                  <InputField name="phone" placeholder="Telefone" control={form.control} />
                  <InputField icon={Mail} name="email" placeholder="Email" control={form.control} type="email" />
                  <InputField icon={MapPin} name="address" placeholder="Endereço" control={form.control} />

                  <div className="flex gap-3">
                     <FormField
                        control={form.control}
                        name="number"
                        render={({ field }) => (
                          <FormItem className="w-1/3"><FormControl><Input placeholder="Número" {...field} /></FormControl><FormMessage /></FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="neighborhood"
                        render={({ field }) => (
                          <FormItem className="flex-1"><FormControl><Input placeholder="Bairro" {...field} /></FormControl><FormMessage /></FormItem>
                        )}
                      />
                  </div>

                  <div className="flex gap-3">
                     <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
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
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                           <FormItem className="flex-1">
                              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!form.watch('state')}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Cidade" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {/* Cidades seriam carregadas aqui com base no estado */}
                                    <SelectItem value="varginha">Varginha</SelectItem>
                                </SelectContent>
                              </Select>
                           </FormItem>
                        )}
                      />
                  </div>
                  
                  <InputField name="cep" placeholder="CEP" control={form.control} />

                  <InputField icon={AlignLeft} name="notes" placeholder="Observações" control={form.control} />
                </div>
            </main>
          </Tabs>
        </form>
      </Form>
    </div>
  );
}
