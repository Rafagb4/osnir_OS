'use client'

import { useSidebar } from '@/hooks/use-sidebar';
import { Menu } from 'lucide-react';
import { Button } from './button';
import { usePathname } from 'next/navigation';

function getTitle(pathname: string): string {
    if (pathname === '/') return 'Home';
    if (pathname.startsWith('/orders')) return 'Ordens de Serviço';
    if (pathname.startsWith('/order/')) return 'Detalhes da Ordem de Serviço';
    return 'WG Diesel';
}


export default function Header() {
    const { toggle } = useSidebar();
    const pathname = usePathname();
    const title = getTitle(pathname);

    return (
        <header className="bg-blue-600 flex items-center px-4 h-14 text-white shadow-md shrink-0">
            <Button variant="ghost" size="icon" onClick={toggle} className="text-white hover:bg-blue-700 hover:text-white -ml-2">
                <Menu />
                <span className="sr-only">Toggle Menu</span>
            </Button>
            <h1 className="font-semibold text-lg leading-none ml-2 select-none">{title}</h1>
        </header>
    )
}
