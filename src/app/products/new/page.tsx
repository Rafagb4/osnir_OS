
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';

const productSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória.'),
  category: z.string().min(1, 'Categoria é obrigatória.'),
  unit: z.string(),
  purchasePrice: z.coerce.number().default(0),
  salePrice: z.coerce.number().default(0),
  notes: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function AddProductPage() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      description: '',
      category: '',
      unit: 'UNIDADE - UNID',
      purchasePrice: 0,
      salePrice: 0,
      notes: '',
    },
  });
  
  const purchasePrice = form.watch('purchasePrice');
  const salePrice = form.watch('salePrice');
  const profit = salePrice - purchasePrice;
  const profitMargin = salePrice > 0 ? (profit / salePrice) * 100 : 0;


  const handleSubmit = (values: ProductFormValues) => {
    try {
      const newProduct: Product = {
        ...values,
        id: `P-${Date.now()}`,
      };

      const existingProductsRaw = localStorage.getItem('products');
      const existingProducts = existingProductsRaw ? JSON.parse(existingProductsRaw) : [];
      const updatedProducts = [newProduct, ...existingProducts];
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      window.dispatchEvent(new Event('storage'));

      toast({
        title: 'Sucesso!',
        description: 'Novo produto adicionado.',
      });
      router.push('/products');
    } catch (error) {
      console.error("Failed to save new product:", error);
      toast({
        variant: "destructive",
        title: "Erro ao Salvar",
        description: "Não foi possível salvar o novo produto.",
      });
    }
  };

  return (
    <div className="bg-white font-sans flex flex-col min-h-screen">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-grow">
          <header className="flex items-center justify-between bg-blue-600 h-14 px-3 sm:px-6 text-white shrink-0">
            <div className="flex items-center">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-blue-700">
                  <ArrowLeft />
                </Button>
                <h1 className="font-semibold text-lg leading-6 ml-2">Adicionar Produto</h1>
            </div>
          </header>

          <main className="p-4 max-w-md mx-auto flex-grow w-full pb-20">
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
                name="category"
                render={({ field }) => (
                  <FormItem>
                     <FormControl>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                         <SelectTrigger>
                           <SelectValue placeholder="Categoria" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="Geral">Geral</SelectItem>
                           <SelectItem value="Peças">Peças</SelectItem>
                           <SelectItem value="Óleos">Óleos</SelectItem>
                         </SelectContent>
                       </Select>
                     </FormControl>
                     <FormMessage className="text-xs" />
                     <p className="text-xs text-gray-500 mt-0.5">Obrigatório*</p>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs text-gray-500 font-normal">Unidade de Venda</FormLabel>
                    <FormControl>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UNIDADE - UNID">UNIDADE - UNID</SelectItem>
                          <SelectItem value="KG - KG">KG - KG</SelectItem>
                          <SelectItem value="LITRO - L">LITRO - L</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs text-gray-500 font-normal">Preço de Compra</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.01" {...field} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="salePrice"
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

              <p className="text-primary text-sm text-center pt-2">
                Lucro: {profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} / {profitMargin.toFixed(2)}%
              </p>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea placeholder="Observações / Informações Adicionais" rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </main>
           <Button type="submit" size="icon" className="fixed bottom-6 right-6 bg-teal-400 hover:bg-teal-500 text-black rounded-full w-14 h-14 shadow-lg">
                <Check className="h-6 w-6" />
           </Button>
        </form>
      </Form>
    </div>
  );
}
