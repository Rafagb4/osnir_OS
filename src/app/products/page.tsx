
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Product } from '@/lib/types';
import { getProducts } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Plus, Box } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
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
  
  return (
    <div className="bg-white font-sans text-black min-h-screen">
       <main className="pb-20">
        <ul className="divide-y divide-gray-300">
          {products.map((product) => (
            <li key={product.id}>
              <Link href={`/products/${product.id}`} className="flex justify-between items-center px-3 py-3 hover:bg-gray-50 active:bg-gray-100">
                <div>
                  <p className="text-base leading-tight">{product.description}</p>
                  <div className="flex items-center text-gray-500 text-xs mt-0.5 select-none">
                    <Box className="mr-1.5 h-4 w-4" />
                    <span>{product.category}</span>
                  </div>
                </div>
                <span className="text-base font-normal">
                  {product.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              </Link>
            </li>
          ))}
           {products.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <p>Nenhum produto encontrado.</p>
              </div>
            )}
        </ul>
      </main>

      <Button
        aria-label="Adicionar produto"
        size="icon"
        className="fixed bottom-6 right-6 bg-teal-400 hover:bg-teal-500 text-black rounded-full w-14 h-14 shadow-lg"
        onClick={() => router.push('/products/new')}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
