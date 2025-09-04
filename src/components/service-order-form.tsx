'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ServiceOrder } from '@/lib/types';
import { PlusCircle, Trash2 } from 'lucide-react';

const formSchema = z.object({
  customerName: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.'),
  customerPhone: z.string().min(10, 'O número de telefone parece muito curto.'),
  serviceType: z.string().min(3, 'O tipo de serviço é obrigatório.'),
  location: z.string().min(5, 'A localização é obrigatória.'),
  description: z.string().min(10, 'Forneça uma descrição detalhada.'),
  urgency: z.enum(['Baixa', 'Média', 'Alta']),
  equipments: z.string().min(1, 'Equipamentos é obrigatório.'),
  items: z.array(z.object({
    description: z.string().min(1, 'A descrição é obrigatória.'),
    quantity: z.coerce.number().min(1, 'A quantidade deve ser pelo menos 1.'),
    price: z.coerce.number().min(0, 'O preço não pode ser negativo.'),
  })).min(1, 'Pelo menos um item de serviço é necessário.'),
  discount: z.coerce.number().min(0, 'O desconto não pode ser negativo.').default(0),
  notes: z.string().optional(),
});

type ServiceOrderFormProps = {
  onSubmit: (data: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => void;
};

export default function ServiceOrderForm({ onSubmit }: ServiceOrderFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      serviceType: '',
      location: '',
      description: '',
      urgency: 'Média',
      equipments: '',
      items: [{ description: '', quantity: 1, price: 0 }],
      discount: 0,
      notes: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });


  function onFormSubmit(values: z.infer<typeof formSchema>) {
    onSubmit(values);
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-6 pt-6">
        <FormField
          control={form.control}
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Cliente</FormLabel>
              <FormControl>
                <Input placeholder="João da Silva" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="customerPhone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefone do Cliente</FormLabel>
              <FormControl>
                <Input placeholder="(XX) 99999-9999" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="serviceType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Serviço</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Manutenção, Reparo" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="equipments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Equipamentos</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Trator, Carro" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Localização</FormLabel>
              <FormControl>
                <Input placeholder="Rua Principal, 123, Varginha" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Laudo Técnico (Descrição)</FormLabel>
              <FormControl>
                <Textarea placeholder="Descreva o problema em detalhes..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="urgency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Urgência</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o nível de urgência" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Baixa">Baixa</SelectItem>
                  <SelectItem value="Média">Média</SelectItem>
                  <SelectItem value="Alta">Alta</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div>
          <FormLabel>Serviços Prestados (Itens)</FormLabel>
          <div className="space-y-4 mt-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-4 items-end p-3 border rounded-md relative">
                <FormField
                  control={form.control}
                  name={`items.${index}.description`}
                  render={({ field }) => (
                    <FormItem className='flex-grow'>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Input placeholder="Descrição do serviço" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Quantidade</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.price`}
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Preço</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ description: '', quantity: 1, price: 0 })}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Adicionar Item
            </Button>
          </div>
        </div>

        <FormField
            control={form.control}
            name="discount"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Desconto (R$)</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas / Garantia</FormLabel>
              <FormControl>
                <Textarea placeholder="Adicione notas ou detalhes da garantia..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
            <Button type="submit">Criar Ordem</Button>
        </div>
      </form>
    </Form>
  );
}
