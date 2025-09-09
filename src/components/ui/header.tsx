
'use client'

import { useSidebar } from '@/hooks/use-sidebar';
import { Menu, ArrowLeft, Search } from 'lucide-react';
import { Button } from './button';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

function getTitle(pathname: string): string {
    if (pathname === '/') return 'Home';
    if (pathname.startsWith('/orders/new')) return 'Nova Ordem de Serviço';
    if (pathname.startsWith('/orders/')) return 'Editar Ordem de Serviço';
    if (pathname.startsWith('/order/')) return 'Detalhes da Ordem de Serviço';
    if (pathname.startsWith('/products/new')) return 'Adicionar Produto';
    if (pathname.startsWith('/products/')) return 'Editar Produto';
    if (pathname.startsWith('/products')) return 'Produtos';
    if (pathname.startsWith('/services/new')) return 'Adicionar Serviço';
    if (pathname.startsWith('/services/')) return 'Editar Serviço';
    if (pathname.startsWith('/services')) return 'Serviços';
    if (pathname.startsWith('/settings/company')) return 'Dados da Empresa';
    if (pathname.startsWith('/settings')) return 'Configurações';
    if (pathname.startsWith('/clients/new')) return 'Adicionar Cliente';
    if (pathname.startsWith('/clients/')) return 'Editar Cliente';
    if (pathname.startsWith('/clients')) return 'Clientes';
    return 'WG Diesel';
}


export default function Header() {
    const { toggle } = useSidebar();
    const pathname = usePathname();
    const router = useRouter();
    const title = getTitle(pathname);

    const handleBack = () => {
        router.back();
    }

    const hasCustomHeader = new Set([
      '/settings/company',
      '/products/new',
      '/clients/new',
      '/services/new',
    ]).has(pathname) || 
    pathname.startsWith('/order/') ||
    pathname.startsWith('/orders/') ||
    pathname.startsWith('/clients/') ||
    pathname.startsWith('/products/') ||
    pathname.startsWith('/services/')


    if (hasCustomHeader) {
        return null;
    }
    
    const showBackButton = pathname.startsWith('/settings');
    const showSearchButton = pathname.startsWith('/products') || pathname.startsWith('/services') || pathname.startsWith('/clients');

    return (
        <header className="bg-blue-600 flex items-center px-4 h-14 text-white shadow-md shrink-0">
            {showBackButton ? (
                 <Button variant="ghost" size="icon" onClick={handleBack} className="text-white hover:bg-blue-700 hover:text-white -ml-2">
                    <ArrowLeft />
                  </Button>
            ) : (
                <Button variant="ghost" size="icon" onClick={toggle} className="text-white hover:bg-blue-700 hover:text-white -ml-2">
                    <Menu />
                    <span className="sr-only">Toggle Menu</span>
                </Button>
            )}
            <h1 className="font-semibold text-lg leading-none ml-2 select-none">{title}</h1>
            {showSearchButton && (
                 <Button variant="ghost" size="icon" className="ml-auto text-white hover:bg-blue-700 hover:text-white">
                    <Search />
                    <span className="sr-only">Buscar</span>
                 </Button>
            )}
        </header>
    )
}
