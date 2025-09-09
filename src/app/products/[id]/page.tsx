
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Check, MoreVertical, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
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

const productSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória.'),
  category: z.string().min(1, 'Categoria é obrigatória.'),
  unit: z.string(),
  purchasePrice: z.coerce.number().default(0),
  salePrice: z.coerce.number().default(0),
  notes: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const id = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  const loadProductFromStorage = useCallback(() => {
    if (!id) return;
    const savedProductsRaw = localStorage.getItem('products');
    if (savedProductsRaw) {
      const savedProducts = JSON.parse(savedProductsRaw) as Product[];
      const foundProduct = savedProducts.find(p => p.id === id);
      if (foundProduct) {
        setProduct(foundProduct);
        form.reset(foundProduct);
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: 'Produto não encontrado.' });
        router.push('/products');
      }
    }
  }, [id, form, router, toast]);

  useEffect(() => {
    loadProductFromStorage();
  }, [id, loadProductFromStorage]);

  const purchasePrice = form.watch('purchasePrice');
  const salePrice = form.watch('salePrice');
  const profit = (salePrice || 0) - (purchasePrice || 0);
  const profitMargin = salePrice > 0 ? (profit / salePrice) * 100 : 0;

  const handleSubmit = (values: ProductFormValues) => {
    try {
      const savedProductsRaw = localStorage.getItem('products');
      const savedProducts = savedProductsRaw ? JSON.parse(savedProductsRaw) as Product[] : [];
      const updatedProducts = savedProducts.map(p => 
        p.id === id ? { ...p, ...values } : p
      );
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      window.dispatchEvent(new Event('storage'));
      toast({ title: 'Sucesso!', description: 'Produto atualizado.' });
      router.push('/products');
    } catch (error) {
      console.error("Failed to save product:", error);
      toast({ variant: "destructive", title: "Erro ao Salvar", description: "Não foi possível salvar o produto." });
    }
  };

  const handleDelete = () => {
    if (!id) return;
    try {
      let savedProducts = JSON.parse(localStorage.getItem('products') || '[]') as Product[];
      savedProducts = savedProducts.filter(p => p.id !== id);
      localStorage.setItem('products', JSON.stringify(savedProducts));
      window.dispatchEvent(new Event('storage'));
      toast({ title: "Excluído!", description: "O produto foi excluído com sucesso." });
      router.push('/products');
    } catch (error) {
      console.error("Failed to delete product:", error);
      toast({ variant: "destructive", title: "Erro ao Excluir", description: "Não foi possível excluir o produto." });
    }
  };

  if (!product) {
    return <div className="p-8">Carregando...</div>;
  }

  return (
    <div className="bg-white font-sans flex flex-col min-h-screen">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-grow">
          <header className="flex items-center justify-between bg-blue-600 h-14 px-3 sm:px-6 text-white shrink-0">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-blue-700">
              <ArrowLeft />
            </Button>
            <h1 className="font-semibold text-lg leading-6 ml-2">Editar Produto</h1>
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
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente o produto.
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
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                     <FormControl>
                       <Select onValueChange={field.onChange} value={field.value}>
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
                       <Select onValueChange={field.onChange} value={field.value}>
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
        </form>
      </Form>
    </div>
  );
}
