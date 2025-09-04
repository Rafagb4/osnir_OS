'use client'

import { useSidebar } from '@/hooks/use-sidebar';
import { Menu } from 'lucide-react';
import { Button } from './button';

export default function Header() {
    const { toggle } = useSidebar();
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-6 lg:h-[60px]">
            <Button variant="ghost" size="icon" onClick={toggle}>
                <Menu />
                <span className="sr-only">Toggle Menu</span>
            </Button>
            <div className="w-full flex-1">
                {/* You can add a search bar or other header elements here */}
            </div>
        </header>
    )
}
