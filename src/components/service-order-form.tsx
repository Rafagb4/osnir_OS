
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ServiceOrder, ServiceOrderItem, Product, Service, Client } from '@/lib/types';
import { Plus, Minus, X, Wrench, Box, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import ProductList from './product-list';
import ServiceList from './service-list';
import ClientList from './client-list';
import { useRouter } from 'next/navigation';


const itemSchema = z.object({
  id: z.string(),
  type: z.enum(['service', 'product']),
  description: z.string().min(1, 'A descrição é obrigatória.'),
  quantity: z.coerce.number().min(1, 'A quantidade deve ser pelo menos 1.'),
  price: z.coerce.number().min(0, 'O preço não pode ser negativo.'),
});

const formSchema = z.object({
  clientId: z.string().optional(),
  customerName: z.string().min(1, 'O nome do cliente é obrigatório.'),
  customerPhone: z.string().optional(),
  status: z.enum(['Aberta', 'Agendada', 'Em Progresso', 'Concluída', 'Finalizado', 'Em Orçamento']),
  createdAt: z.string(),
  deliveryDate: z.string().optional(),
  equipments: z.string().optional(),
  reportedDefects: z.string().optional(),
  description: z.string().optional(), // Laudo Técnico
  notes: z.string().optional(), // Garantia
  items: z.array(itemSchema),
  discount: z.coerce.number().min(0, 'O desconto não pode ser negativo.').default(0),
  serviceType: z.string().optional(),
  location: z.string().optional(),
  urgency: z.enum(['Baixa', 'Média', 'Alta']),
});

type EditOrderFormValues = z.infer<typeof formSchema>;
type ItemFormValues = z.infer<typeof itemSchema>;


export type ServiceOrderFormProps = {
  onSubmit: (data: Omit<ServiceOrder, 'id' | 'createdAt' | 'status'>) => void;
  initialData?: ServiceOrder | null;
  isNew: boolean;
  hideSubmitButton?: boolean;
};

export type ServiceOrderFormHandle = {
  submit: () => void;
};

const ServiceOrderForm = forwardRef<ServiceOrderFormHandle, ServiceOrderFormProps>(
  ({ onSubmit, initialData, isNew, hideSubmitButton = false }, ref) => {
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [isProductListOpen, setIsProductListOpen] = useState(false);
  const [isServiceListOpen, setIsServiceListOpen] = useState(false);
  const [isClientListOpen, setIsClientListOpen] = useState(false);
  const [isDiscountDialogOpen, setIsDiscountDialogOpen] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('resumo');
  const router = useRouter();


  const form = useForm<EditOrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      serviceType: '',
      location: '',
      description: '',
      urgency: 'Média',
      equipments: '',
      items: [],
      discount: 0,
      notes: '',
      status: 'Aberta',
      createdAt: new Date().toISOString().split('T')[0],
      deliveryDate: '',
      reportedDefects: '',
    },
  });
  
  useImperativeHandle(ref, () => ({
    submit: () => {
      form.handleSubmit(onFormSubmit)();
    }
  }));

  useEffect(() => {
    if (initialData) {
      form.reset({
        ...initialData,
        deliveryDate: initialData.deliveryDate ? initialData.deliveryDate.split('T')[0] : '',
        createdAt: initialData.createdAt ? initialData.createdAt.split('T')[0] : '',
        status: initialData.status || 'Aberta',
      });
    } else if (isNew) {
      form.reset({
        customerName: '',
        customerPhone: '',
        serviceType: '',
        location: '',
        description: '',
        urgency: 'Média',
        equipments: '',
        items: [],
        discount: 0,
        notes: '',
        status: 'Aberta',
        createdAt: new Date().toISOString().split('T')[0],
        deliveryDate: '',
        reportedDefects: '',
      });
    }
  }, [initialData, isNew, form]);

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items"
  });
  
  const items = form.watch('items');
  const discount = form.watch('discount');
  
  const servicesTotal = (items || []).filter(i => i.type === 'service').reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 0), 0);
  const productsTotal = (items || []).filter(i => i.type === 'product').reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 0), 0);
  const subtotal = servicesTotal + productsTotal;
  const total = subtotal - (discount || 0);


  const handleItemSubmit = (data: ItemFormValues) => {
    const itemData = { ...data, id: data.id || `item-${Date.now()}` };
    if (editingItemIndex !== null) {
      update(editingItemIndex, itemData);
    } else {
      append(itemData);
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

  const handleSelectProduct = (product: Product) => {
    append({
      id: `item-${Date.now()}`,
      type: 'product',
      description: product.description,
      quantity: 1,
      price: product.salePrice,
    });
    setIsProductListOpen(false);
  };
  
  const handleSelectService = (service: Service) => {
    append({
      id: `item-${Date.now()}`,
      type: 'service',
      description: service.description,
      quantity: 1,
      price: service.price,
    });
    setIsServiceListOpen(false);
  };

  const handleSelectClient = (client: Client) => {
    form.setValue('clientId', client.id);
    form.setValue('customerName', client.name);
    form.setValue('customerPhone', client.mobile || client.phone || '');
    setIsClientListOpen(false);
  };


  const onFormSubmit = (values: EditOrderFormValues) => {
    const dataToSubmit = {
      ...values,
      items: values.items.map(item => ({
        ...item,
        type: item.type || 'service', // Ensure type is set
      })),
    };
    onSubmit(dataToSubmit);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="flex flex-col h-full">
        <Tabs defaultValue="resumo" className="w-full flex-1" onValueChange={setActiveTab}>
            <TabsList className="w-full justify-around rounded-none border-b">
                <TabsTrigger value="resumo" className="text-xs sm:text-sm uppercase tracking-widest">RESUMO</TabsTrigger>
                <TabsTrigger value="items" className="text-xs sm:text-sm uppercase tracking-widest">ITENS</TabsTrigger>
                <TabsTrigger value="detalhes" className="text-xs sm:text-sm uppercase tracking-widest">DETALHES</TabsTrigger>
            </TabsList>
            
            <div className="px-4 sm:px-6 py-4 space-y-4 max-w-2xl mx-auto pb-24 h-full overflow-y-auto">
                 <TabsContent value="resumo">
                    <div className="space-y-4">
                        <FormField control={form.control} name="customerName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Cliente</FormLabel>
                                <FormControl>
                                  <div className="relative w-full">
                                    <Input {...field} placeholder="Selecione um cliente" onClick={() => setIsClientListOpen(true)} readOnly/>
                                     <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                  </div>
                                </FormControl>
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
                        <div className="space-y-2 mt-6">
                            <div className="flex justify-between font-medium text-gray-700">
                                <span>SubTotal</span>
                                <span>{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                            <div className="flex justify-between font-medium text-gray-700">
                                <span>Produtos</span>
                                <span>{productsTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                            <div className="flex justify-between font-medium text-gray-700">
                                <span>Serviços</span>
                                <span>{servicesTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                             {discount > 0 && (
                                <div className="flex justify-between font-medium text-red-600">
                                    <span>Desconto Aplicado</span>
                                    <span>- {discount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                            )}
                            
                            <hr className="border-t border-gray-300 my-2" />
                            
                             <div className="flex justify-between text-teal-500 font-semibold text-lg tracking-wide">
                                <span>TOTAL</span>
                                <span>{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>

                        </div>
                         <div className="mt-4 flex justify-end">
                            <Button type="button" variant="outline" className="uppercase" onClick={() => setIsDiscountDialogOpen(true)}>
                                {discount > 0 ? 'Editar Desconto' : 'Aplicar Desconto'}
                            </Button>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="items" className="p-0 -mx-4 sm:-mx-6">
                     <div className="divide-y divide-gray-200">
                         {fields.map((field, index) => (
                         <section key={field.id} className="flex justify-between items-center px-4 py-4 cursor-pointer" onClick={() => handleEditItem(index)}>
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
                        {fields.length === 0 && (
                            <div className="text-center py-10 text-gray-500">
                                <p>Nenhum item adicionado ainda.</p>
                                <p className="text-sm">Use o botão '+' para começar.</p>
                            </div>
                        )}
                     </div>
                </TabsContent>

                <TabsContent value="detalhes">
                    <Card>
                        <CardContent className="p-6 space-y-4">
                             <div className="flex gap-4">
                                <FormField control={form.control} name="createdAt" render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormLabel>Data da OS</FormLabel>
                                        <FormControl><Input type="date" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="deliveryDate" render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormLabel>Data de Entrega</FormLabel>
                                        <FormControl><Input type="date" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             </div>
                            <FormField control={form.control} name="equipments" render={({ field }) => (
                                <FormItem><FormLabel>Equipamentos</FormLabel><FormControl><Textarea rows={3} placeholder="Descreva o veículo, placa, km, motorista, etc." {...field} /></FormControl><FormMessage /></FormItem>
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
            </div>
        </Tabs>

        {activeTab === 'items' && (
            <div className="fixed bottom-6 right-6 flex flex-col items-center gap-2 z-50">
                {isFabOpen && (
                    <div className="flex flex-col items-center gap-3 transition-all duration-300">
                        <Button
                            type="button"
                            className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100"
                            size="icon"
                            onClick={handleAddNewItem}
                        >
                            <Plus/>
                        </Button>
                        <Button
                        type="button"
                        className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100"
                        size="icon"
                        onClick={() => { setIsServiceListOpen(true); setIsFabOpen(false); }}
                        >
                        <Wrench/>
                        </Button>
                        <Button 
                            type="button" 
                            className="rounded-full w-12 h-12 bg-white text-gray-700 shadow-md hover:bg-gray-100" 
                            size="icon"
                            onClick={() => { setIsProductListOpen(true); setIsFabOpen(false); }}
                        >
                            <Box/>
                        </Button>
                    </div>
                )}
                <Button
                    type="button"
                    aria-label="Adicionar item"
                    className="bg-teal-400 hover:bg-teal-500 active:bg-teal-600 text-black rounded-full w-14 h-14 flex items-center justify-center shadow-lg transition-transform duration-200"
                    onClick={() => setIsFabOpen(!isFabOpen)}
                >
                    {isFabOpen ? <X className="text-2xl" /> : <Plus className="text-2xl" />}
                </Button>
            </div>
        )}

        {!hideSubmitButton && (
          <div className="bg-white border-t p-4 mt-auto">
              <Button type="submit" className="w-full" size="lg">
                  {isNew ? "CRIAR" : "SALVAR ALTERAÇÕES"}
              </Button>
          </div>
        )}

       {isItemDialogOpen && <ItemDialog
        isOpen={isItemDialogOpen}
        onOpenChange={setIsItemDialogOpen}
        onSubmit={handleItemSubmit}
        defaultValues={editingItemIndex !== null ? items[editingItemIndex] : undefined}
      />}

       <Dialog open={isClientListOpen} onOpenChange={setIsClientListOpen}>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
          <DialogHeader>
              <DialogTitle>Selecionar Cliente</DialogTitle>
          </DialogHeader>
          <ClientList onSelectClient={handleSelectClient} />
        </DialogContent>
      </Dialog>

       <Dialog open={isProductListOpen} onOpenChange={setIsProductListOpen}>
          <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Selecionar Produto</DialogTitle>
            </DialogHeader>
            <ProductList onSelectProduct={handleSelectProduct} />
          </DialogContent>
       </Dialog>

       <Dialog open={isServiceListOpen} onOpenChange={setIsServiceListOpen}>
           <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
              <DialogHeader>
                  <DialogTitle>Selecionar Serviço</DialogTitle>
              </DialogHeader>
              <ServiceList onSelectService={handleSelectService} />
            </DialogContent>
       </Dialog>

       <DiscountDialog
          isOpen={isDiscountDialogOpen}
          onOpenChange={setIsDiscountDialogOpen}
          defaultValue={discount}
          onSubmit={(newDiscount) => {
              form.setValue('discount', newDiscount);
              setIsDiscountDialogOpen(false);
          }}
       />
    </form>
    </Form>
  );
});
ServiceOrderForm.displayName = 'ServiceOrderForm';
export default ServiceOrderForm;


type ItemDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: ItemFormValues) => void;
  defaultValues?: ItemFormValues;
}

function ItemDialog({ isOpen, onOpenChange, onSubmit, defaultValues }: ItemDialogProps) {
  const itemForm = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: defaultValues || { id: '', type: 'service', description: '', quantity: 1, price: 0 },
  });
  
  useEffect(() => {
    itemForm.reset(defaultValues || { id: '', type: 'service', description: '', quantity: 1, price: 0 });
  }, [defaultValues, itemForm]);

  const handleManualSubmit = (data: ItemFormValues) => {
    onSubmit({ ...data, type: 'service' }); // Manually added items are services
    itemForm.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{defaultValues ? 'Editar Item' : 'Adicionar Novo Item'}</DialogTitle>
        </DialogHeader>
        <Form {...itemForm}>
            <form onSubmit={itemForm.handleSubmit(handleManualSubmit)} className="space-y-4">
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

const discountSchema = z.object({
    discount: z.coerce.number().min(0, 'O desconto não pode ser negativo.'),
});
type DiscountFormValues = z.infer<typeof discountSchema>;

type DiscountDialogProps = {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onSubmit: (discount: number) => void;
    defaultValue: number;
};

function DiscountDialog({ isOpen, onOpenChange, onSubmit, defaultValue }: DiscountDialogProps) {
    const form = useForm<DiscountFormValues>({
        resolver: zodResolver(discountSchema),
        defaultValues: { discount: defaultValue },
    });
    
    useEffect(() => {
        form.reset({ discount: defaultValue });
    }, [defaultValue, form]);

    const handleSubmit = (data: DiscountFormValues) => {
        onSubmit(data.discount);
    };
    
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Aplicar Desconto</DialogTitle>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                         <FormField
                            control={form.control}
                            name="discount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Valor do Desconto (R$)</FormLabel>
                                    <FormControl>
                                        <Input type="number" step="0.01" {...field} autoFocus/>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancelar</Button>
                            </DialogClose>
                            <Button type="submit">Salvar Desconto</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

    