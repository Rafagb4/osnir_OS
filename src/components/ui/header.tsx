
'use client'

import { useSidebar } from '@/hooks/use-sidebar';
import { Menu, ArrowLeft, Search } from 'lucide-react';
import { Button } from './button';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

function getTitle(pathname: string): string {
    if (pathname === '/') return 'Home';
    if (pathname.startsWith('/orders/new')) return 'Nova Ordem de Serviço';
    if (pathname.startsWith('/order/') && pathname.endsWith('/edit')) return 'Editar Ordem de Serviço';
    if (pathname.startsWith('/order/')) return 'Detalhes da Ordem de Serviço';
    if (pathname.startsWith('/orders')) return 'Ordens de Serviço';
    if (pathname.startsWith('/products/new')) return 'Adicionar Produto';
    if (pathname.startsWith('/products')) return 'Produtos';
    if (pathname.startsWith('/services/new')) return 'Adicionar Serviço';
    if (pathname.startsWith('/services')) return 'Serviços';
    if (pathname.startsWith('/settings/company')) return 'Dados da Empresa';
    if (pathname.startsWith('/settings')) return 'Configurações';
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

    // These pages have their own custom header with a back button
    const hasCustomHeader = pathname.startsWith('/settings/company') || (pathname.startsWith('/order/') && pathname.endsWith('/edit')) || pathname.startsWith('/order/OS-') || pathname.startsWith('/products/new') || pathname.startsWith('/clients/new') || pathname.startsWith('/services/new');

    if (hasCustomHeader) {
        return null;
    }
    
    const showBackButton = pathname.startsWith('/settings') || pathname.startsWith('/orders/new');
    const showSearchButton = pathname.startsWith('/products') || pathname.startsWith('/services');

    return (
        <header className="bg-blue-600 flex items-center px-4 h-14 text-white shadow-md shrink-0">
            {showBackButton ? (
                 <Button variant="ghost" size="icon" asChild className="text-white hover:bg-blue-700 hover:text-white -ml-2">
                    <Link href="/orders">
                      <ArrowLeft />
                    </Link>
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
