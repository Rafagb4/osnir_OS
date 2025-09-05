
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { ServiceOrder, ServiceOrderItem } from '@/lib/types';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, MoreVertical, Minus, Trash2, X, Wrench, Box, List } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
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


const itemSchema = z.object({
  description: z.string().min(1, 'A descrição é obrigatória.'),
  quantity: z.coerce.number().min(1, 'A quantidade deve ser pelo menos 1.'),
  price: z.coerce.number().min(0, 'O preço não pode ser negativo.'),
});

const formSchema = z.object({
  id: z.string(),
  customerName: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.'),
  customerPhone: z.string().min(10, 'O número de telefone parece muito curto.'),
  status: z.enum(['Aberta', 'Agendada', 'Em Progresso', 'Concluída', 'Finalizado', 'Em Orçamento']),
  createdAt: z.string(),
  deliveryDate: z.string().optional(),
  equipments: z.string().min(1, 'Equipamentos é obrigatório.'),
  reportedDefects: z.string().optional(),
  description: z.string().min(10, 'Forneça um relatório técnico detalhado.'), // Laudo Técnico
  notes: z.string().optional(), // Garantia
  items: z.array(itemSchema).min(1, 'Pelo menos um item de serviço é necessário.'),
  discount: z.coerce.number().min(0, 'O desconto não pode ser negativo.').default(0),
  serviceType: z.string(),
  location: z.string(),
  urgency: z.enum(['Baixa', 'Média', 'Alta']),
});

type EditOrderFormValues = z.infer<typeof formSchema>;
type ItemFormValues = z.infer<typeof itemSchema>;


export default function EditOrderPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const id = params.id as string;
  
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [isFabOpen, setIsFabOpen] = useState(false);

  const form = useForm<EditOrderFormValues>({
    resolver: zodResolver(formSchema),
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items"
  });
  
  const items = form.watch('items');
  const discount = form.watch('discount');
  const subtotal = (items || []).reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 0), 0);
  const total = subtotal - (discount || 0);

  const loadOrderFromStorage = useCallback(() => {
    const savedOrdersRaw = localStorage.getItem('serviceOrders');
    if (savedOrdersRaw) {
      const savedOrders = JSON.parse(savedOrdersRaw) as ServiceOrder[];
      const foundOrder = savedOrders.find(o => o.id === id);
      if (foundOrder) {
        setOrder(foundOrder);
        form.reset({
          ...foundOrder,
          deliveryDate: foundOrder.deliveryDate ? foundOrder.deliveryDate.split('T')[0] : '',
          createdAt: foundOrder.createdAt ? foundOrder.createdAt.split('T')[0] : '',
          status: foundOrder.status || 'Aberta',
        });
      }
    }
  }, [id, form]);

  useEffect(() => {
    if (id) {
      loadOrderFromStorage();
    }
  }, [id, loadOrderFromStorage]);
  
  const handleSave = (values: EditOrderFormValues) => {
    try {
      const savedOrdersRaw = localStorage.getItem('serviceOrders');
      const savedOrders = savedOrdersRaw ? JSON.parse(savedOrdersRaw) as ServiceOrder[] : [];
      
      const updatedOrders = savedOrders.map(o => {
        if (o.id === id) {
          return {
            ...o, 
            ...values,
            deliveryDate: values.deliveryDate ? new Date(values.deliveryDate).toISOString() : o.deliveryDate,
            createdAt: values.createdAt ? new Date(values.createdAt).toISOString() : o.createdAt,
          };
        }
        return o;
      });

      localStorage.setItem('serviceOrders', JSON.stringify(updatedOrders));
      window.dispatchEvent(new Event('storage'));

      toast({
        title: 'Sucesso!',
        description: 'Ordem de serviço foi atualizada.',
      });
      router.push('/orders');
    } catch (error) {
       console.error("Failed to save order:", error);
       toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar a ordem de serviço.",
      });
    }
  };

  const handleDelete = () => {
    try {
        const savedOrdersRaw = localStorage.getItem('serviceOrders');
        let savedOrders = savedOrdersRaw ? JSON.parse(savedOrdersRaw) as ServiceOrder[] : [];
        savedOrders = savedOrders.filter(o => o.id !== id);
        localStorage.setItem('serviceOrders', JSON.stringify(savedOrders));
        window.dispatchEvent(new Event('storage'));
        toast({
            title: "Excluída!",
            description: "A ordem de serviço foi excluída com sucesso."
        });
        router.push('/orders');
    } catch (error) {
        console.error("Failed to delete order:", error);
        toast({
            variant: "destructive",
            title: "Erro ao Excluir",
            description: "Não foi possível excluir a ordem de serviço.",
        });
    }
  };
  
  const handleItemSubmit = (data: ItemFormValues) => {
    if (editingItemIndex !== null) {
      update(editingItemIndex, data);
    } else {
      append(data);
    }
    setEditingItemIndex(null);
    setIsItemDialogOpen(false);
  };
  
  const handleAddNewItem = () => {
    setEditingItemIndex(null);
    setIsFabOpen(false);
    setIsItemDialogOpen(true);
  };
  
  const handleEditItem = (index: number) => {
    setEditingItemIndex(index);
    setIsItemDialogOpen(true);
  };

  if (!order) {
    return <div className="p-8">Carregando Ordem de Serviço...</div>;
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSave)}>
        <header className="flex items-center justify-between bg-blue-600 px-3 sm:px-4 py-3 text-white">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="text-white hover:bg-blue-700 hover:text-white">
                <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg sm:text-xl leading-none select-none">
            Ordem de Serviço
            </h1>
            <div className="flex items-center space-x-2">
            <Button type="submit" variant="ghost" className="text-white hover:bg-blue-700 hover:text-white font-semibold text-sm sm:text-base leading-none select-none">
                SALVAR
            </Button>
            <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white hover:bg-blue-700 hover:text-white">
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
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente a ordem de serviço.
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

        <Tabs defaultValue="resumo" className="w-full">
            <TabsList className="w-full justify-around rounded-none border-b">
                <TabsTrigger value="resumo" className="text-xs sm:text-sm uppercase tracking-widest">RESUMO</TabsTrigger>
                <TabsTrigger value="items" className="text-xs sm:text-sm uppercase tracking-widest">ITENS</TabsTrigger>
                <TabsTrigger value="detalhes" className="text-xs sm:text-sm uppercase tracking-widest">DETALHES</TabsTrigger>
            </TabsList>
            
            <main className="px-4 sm:px-6 py-4 space-y-4 max-w-2xl mx-auto pb-24">
                 <TabsContent value="resumo">
                    <div className="space-y-4">
                        <FormField control={form.control} name="customerName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Cliente</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="status" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Status</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Aberta">Aberta</SelectItem>
                                        <SelectItem value="Agendada">Agendada</SelectItem>
                                        <SelectItem value="Em Progresso">Em Progresso</SelectItem>
                                        <SelectItem value="Concluída">Concluída</SelectItem>
                                        <SelectItem value="Finalizado">Finalizado</SelectItem>
                                        <SelectItem value="Em Orçamento">Em Orçamento</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField control={form.control} name="createdAt" render={({ field }) => (
                            <FormItem className="w-44">
                                <FormLabel>Data da OS</FormLabel>
                                <FormControl><Input type="date" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <div className="space-y-2 mt-6">
                            <div className="flex justify-between font-semibold text-gray-900">
                                <span>SubTotal</span>
                                <span>{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                            <FormField control={form.control} name="discount" render={({ field }) => (
                               <div className="flex justify-between font-semibold text-gray-900 items-center">
                                    <span>Descontos</span>
                                    <Input type="number" step="0.01" {...field} className="w-28 text-right" />
                                </div>
                            )}/>
                            <hr className="border-t border-gray-300 my-2" />
                             <div className="flex justify-between text-teal-500 font-semibold text-lg tracking-wide">
                                <span>TOTAL</span>
                                <span>{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                        </div>

                    </div>
                </TabsContent>

                <TabsContent value="items" className="p-0 -mx-4 sm:-mx-6">
                     <div className="divide-y divide-gray-200">
                         {fields.map((field, index) => (
                         <section key={field.id} className="flex justify-between items-center px-4 py-4" onClick={() => handleEditItem(index)}>
                            <div>
                                <p className="font-bold text-sm">{field.description}</p>
                                <p className="text-base">{field.quantity} x {field.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                            <div className="flex items-center">
                                <p className="font-bold text-base mr-3">
                                    {(field.quantity * field.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                                <Button
                                    type="button"
                                    aria-label={`Remover ${field.description}`}
                                    variant="destructive"
                                    size="icon"
                                    className="rounded-full w-7 h-7"
                                    onClick={(e) => { e.stopPropagation(); remove(index); }}
                                >
                                    <Minus className="h-4 w-4" />
                                </Button>
                            </div>
                        </section>
                        ))}
                     </div>
                      <div className="fixed bottom-6 right-6 flex flex-col items-center gap-2">
                        {isFabOpen && (
                          <div className="flex flex-col items-center gap-3 transition-all duration-300">
                             <Button
                                type="button"
                                className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100"
                                size="icon"
                                onClick={handleAddNewItem}
                              >
                                <List/>
                              </Button>
                              <Button
                                type="button"
                                className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100"
                                size="icon"
                                onClick={handleAddNewItem}
                              >
                                <Box/>
                              </Button>
                              <Button
                                type="button"
                                className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100"
                                size="icon"
                                onClick={handleAddNewItem}
                              >
                                <Wrench/>
                              </Button>
                          </div>
                        )}
                        <button
                            type="button"
                            aria-label="Adicionar item"
                            className="bg-teal-400 hover:bg-teal-500 active:bg-teal-600 text-black rounded-full w-14 h-14 flex items-center justify-center shadow-lg transition-transform duration-200"
                            onClick={() => setIsFabOpen(!isFabOpen)}
                        >
                            {isFabOpen ? <X className="text-2xl" /> : <Plus className="text-2xl" />}
                        </button>
                      </div>
                </TabsContent>

                <TabsContent value="detalhes">
                    <Card>
                        <CardContent className="p-6 space-y-4">
                             <FormField control={form.control} name="deliveryDate" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Data de Entrega</FormLabel>
                                    <FormControl><Input type="date" {...field} className="w-44"/></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="equipments" render={({ field }) => (
                                <FormItem><FormLabel>Equipamentos</FormLabel><FormControl><Textarea rows={3} placeholder="Equipamentos" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="reportedDefects" render={({ field }) => (
                                <FormItem><FormLabel>Defeitos Relatados</FormLabel><FormControl><Textarea rows={3} placeholder="Defeitos relatados pelo cliente" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem><FormLabel>Relatório Técnico</FormLabel><FormControl><Textarea rows={3} placeholder="Relatório técnico detalhado" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="notes" render={({ field }) => (
                                <FormItem><FormLabel>Garantia / Observações</FormLabel><FormControl><Textarea rows={3} placeholder="Detalhes da garantia e outras observações" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </CardContent>
                    </Card>
                </TabsContent>
            </main>
        </Tabs>
      </form>
       {isItemDialogOpen && <ItemDialog
        isOpen={isItemDialogOpen}
        onOpenChange={setIsItemDialogOpen}
        onSubmit={handleItemSubmit}
        defaultValues={editingItemIndex !== null ? items[editingItemIndex] : undefined}
      />}
    </Form>
  );
}


// Item Dialog Component
type ItemDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: ItemFormValues) => void;
  defaultValues?: ItemFormValues;
}

function ItemDialog({ isOpen, onOpenChange, onSubmit, defaultValues }: ItemDialogProps) {
  const itemForm = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: defaultValues || { description: '', quantity: 1, price: 0 },
  });
  
  useEffect(() => {
    itemForm.reset(defaultValues || { description: '', quantity: 1, price: 0 });
  }, [defaultValues, itemForm]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{defaultValues ? 'Editar Item' : 'Adicionar Novo Item'}</DialogTitle>
        </DialogHeader>
        <Form {...itemForm}>
            <form onSubmit={itemForm.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={itemForm.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Descrição</FormLabel>
                            <FormControl><Input placeholder="Descrição do item" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={itemForm.control}
                    name="quantity"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Quantidade</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={itemForm.control}
                    name="price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço Unitário</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                    <Button type="submit">Salvar Item</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
