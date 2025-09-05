
'use client';

import {
  Home,
  ClipboardList,
  Users,
  Box,
  Wrench,
  Tag,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useSidebar } from '@/hooks/use-sidebar';
import { useState, useEffect } from 'react';

const NavLink = ({ href, icon: Icon, children, onClick }: { href: string; icon: React.ElementType; children: React.ReactNode, onClick?: () => void; }) => {
  const pathname = usePathname();
  const isActive = pathname === href || 
                 (href === "/orders" && pathname.startsWith("/order")) || 
                 (href === "/products" && pathname.startsWith("/products")) ||
                 (href === "/services" && pathname.startsWith("/services")) ||
                 (href === "/settings" && pathname.startsWith("/settings")) || 
                 (href === "/clients/new" && pathname.startsWith("/clients"));

  return (
    <Link href={href} onClick={onClick} className={cn(
        "flex items-center gap-3 text-black font-semibold text-base px-3 py-2 rounded-md",
        isActive ? "bg-[#D6E4FF] text-[#0D6EFD]" : "hover:bg-gray-100"
    )}>
      <Icon className={cn("text-lg", isActive ? "text-[#0D6EFD]" : "")} />
      {children}
    </Link>
  );
};

const defaultLogo = 'https://i.imgur.com/J1yJO3s.png';

function SidebarContent() {
  const { close } = useSidebar();
  const [logoUrl, setLogoUrl] = useState(defaultLogo);
  const [companyData, setCompanyData] = useState({ name: 'WG Diesel E Direção', email: 'wesleyasw@hotmail.com' });

  useEffect(() => {
    const updateCompanyData = () => {
      const savedDataRaw = localStorage.getItem('companyData');
      if (savedDataRaw) {
        const savedData = JSON.parse(savedDataRaw);
        setLogoUrl(savedData.logoUrl || defaultLogo);
        setCompanyData({ name: savedData.name, email: savedData.email });
      } else {
        setLogoUrl(defaultLogo);
      }
    };

    updateCompanyData();

    window.addEventListener('storage', updateCompanyData);
    return () => {
      window.removeEventListener('storage', updateCompanyData);
    };
  }, []);

  return (
    <>
      <div className="bg-[#0D6EFD] relative flex flex-col items-center justify-center py-6 px-4">
        <Image
          alt="Logo da Empresa"
          className="w-20 h-20 object-contain z-10 rounded-full border-2 border-white"
          height="80"
          src={logoUrl}
          width="80"
          data-ai-hint="company logo"
        />
        <h1 className="text-white font-semibold text-lg mt-3 z-10 text-center">
          {companyData.name}
        </h1>
        <p className="text-white text-sm mt-1 z-10">
          {companyData.email}
        </p>
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <svg className="w-full h-full" fill="none" preserveAspectRatio="none" viewBox="0 0 288 192" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0H288L192 192H0V0Z" fill="#0B5ED7"></path>
          </svg>
        </div>
      </div>
      <div className="flex flex-col flex-grow">
        <nav className="flex flex-col px-4 py-3 space-y-1">
          <NavLink href="/" icon={Home} onClick={close}>Home</NavLink>
          <NavLink href="/orders" icon={ClipboardList} onClick={close}>Ordens de Serviço</NavLink>
        </nav>
        <div className="px-4 mt-6 mb-2 text-gray-500 text-sm font-normal select-none">
          Cadastros
        </div>
        <nav className="flex flex-col px-4 space-y-1">
           <NavLink href="/clients/new" icon={Users} onClick={close}>Clientes</NavLink>
           <NavLink href="/products" icon={Box} onClick={close}>Produtos</NavLink>
           <NavLink href="/services" icon={Wrench} onClick={close}>Serviços</NavLink>
           <NavLink href="#" icon={Tag} onClick={close}>Categorias</NavLink>
        </nav>
        <div className="mt-auto">
            <div className="border-t border-gray-200 mt-6"></div>
            <nav className="flex flex-col px-4 py-3 space-y-1">
                <NavLink href="/settings" icon={Settings} onClick={close}>Configurações</NavLink>
            </nav>
        </div>
      </div>
    </>
  )
}

export function MobileSidebar() {
  const { isOpen, close } = useSidebar();
  return (
    <Sheet open={isOpen} onOpenChange={close}>
      <SheetContent side="left" className="p-0 flex flex-col w-72">
        <SheetHeader>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Navegação principal do aplicativo
          </SheetDescription>
        </SheetHeader>
        <SidebarContent />
      </SheetContent>
    </Sheet>
  )
}
