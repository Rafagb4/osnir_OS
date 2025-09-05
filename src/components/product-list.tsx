
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Product } from '@/lib/types';
import { getProducts } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Box, Search, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';

type ProductListProps = {
  onSelectProduct: (product: Product) => void;
};

export default function ProductList({ onSelectProduct }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const loadData = useCallback(() => {
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      const initialProducts = getProducts();
      setProducts(initialProducts);
      localStorage.setItem('products', JSON.stringify(initialProducts));
    }
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('storage', loadData);
    };
  }, [loadData]);

  const filteredProducts = products.filter((product) =>
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full relative">
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Buscar produto..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <ScrollArea className="flex-grow -mr-4 pr-4">
        <ul className="divide-y divide-gray-200">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              className="flex justify-between items-center px-2 py-3 cursor-pointer hover:bg-gray-50"
              onClick={() => onSelectProduct(product)}
            >
              <div>
                <p className="text-sm font-medium leading-tight">{product.description}</p>
                <div className="flex items-center text-gray-500 text-xs mt-0.5 select-none">
                  <Box className="mr-1.5 h-4 w-4" />
                  <span>{product.category}</span>
                </div>
              </div>
              <span className="text-sm font-normal">
                {product.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </li>
          ))}
          {filteredProducts.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <p>Nenhum produto encontrado.</p>
            </div>
          )}
        </ul>
      </ScrollArea>
       <Button
        aria-label="Cadastrar Produto"
        className="absolute bottom-4 right-4 bg-green-500 hover:bg-green-600 text-white rounded-full px-5 py-2 h-auto shadow-md text-base font-semibold select-none"
        onClick={() => router.push('/products/new')}
      >
        <Plus className="h-5 w-5" />
        Cadastrar
      </Button>
    </div>
  );
}
