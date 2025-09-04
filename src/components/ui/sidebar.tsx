'use client';

import {
  Home,
  ClipboardList,
  Users,
  Box,
  Wrench,
  Tag,
  Settings,
  Star,
  Share2,
  Menu,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from './button';

const NavLink = ({ href, icon: Icon, children }: { href: string; icon: React.ElementType; children: React.ReactNode }) => {
  const pathname = usePathname();
  const isActive = pathname === href || (href === "/orders" && pathname.startsWith("/order"));

  return (
    <Link href={href} className={cn(
        "flex items-center gap-3 text-black font-semibold text-base px-3 py-2 rounded-md",
        isActive ? "bg-[#D6E4FF] text-[#0D6EFD]" : "hover:bg-gray-100"
    )}>
      <Icon className={cn("text-lg", isActive ? "text-[#0D6EFD]" : "")} />
      {children}
    </Link>
  );
};


export default function Sidebar() {
  return (
    <aside className="w-72 flex-col bg-white border-r border-gray-200 hidden md:flex">
      <div className="bg-[#0D6EFD] relative flex flex-col items-center justify-center py-6 px-4">
        <Image
          alt="Logo WG Diesel E Direção"
          className="rounded-full w-20 h-20 object-cover"
          height="80"
          src="https://i.imgur.com/J1yJO3s.png"
          width="80"
          data-ai-hint="mechanic logo"
        />
        <h1 className="text-white font-semibold text-lg mt-3 z-10">
          WG Diesel E Direção
        </h1>
        <p className="text-white text-sm mt-1 z-10">
          wesleyasw@hotmail.com
        </p>
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <svg className="w-full h-full" fill="none" preserveAspectRatio="none" viewBox="0 0 288 192" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0H288L192 192H0V0Z" fill="#0B5ED7"></path>
          </svg>
        </div>
      </div>
      <div className="flex flex-col flex-grow">
        <nav className="flex flex-col px-4 py-3 space-y-1">
          <NavLink href="/" icon={Home}>Home</NavLink>
          <NavLink href="/orders" icon={ClipboardList}>Ordens de Serviço</NavLink>
        </nav>
        <div className="px-4 mt-6 mb-2 text-gray-500 text-sm font-normal select-none">
          Cadastros
        </div>
        <nav className="flex flex-col px-4 space-y-1">
           <NavLink href="#" icon={Users}>Clientes</NavLink>
           <NavLink href="#" icon={Box}>Produtos</NavLink>
           <NavLink href="#" icon={Wrench}>Serviços</NavLink>
           <NavLink href="#" icon={Tag}>Categorias</NavLink>
        </nav>
        <div className="mt-auto">
            <div className="border-t border-gray-200 mt-6"></div>
            <nav className="flex flex-col px-4 py-3 space-y-1">
                <NavLink href="#" icon={Settings}>Configurações</NavLink>
                <NavLink href="#" icon={Star}>Avalie-nos</NavLink>
                <NavLink href="#" icon={Share2}>Convide seus amigos</NavLink>
            </nav>
        </div>
      </div>
    </aside>
  );
}

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 flex flex-col">
        <div className="bg-[#0D6EFD] relative flex flex-col items-center justify-center py-6 px-4">
          <Image
            alt="Logo WG Diesel E Direção"
            className="rounded-full w-20 h-20 object-cover"
            height="80"
            src="https://i.imgur.com/J1yJO3s.png"
            width="80"
            data-ai-hint="mechanic logo"
          />
          <h1 className="text-white font-semibold text-lg mt-3 z-10">
            WG Diesel E Direção
          </h1>
          <p className="text-white text-sm mt-1 z-10">
            wesleyasw@hotmail.com
          </p>
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <svg className="w-full h-full" fill="none" preserveAspectRatio="none" viewBox="0 0 288 192" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0H288L192 192H0V0Z" fill="#0B5ED7"></path>
            </svg>
          </div>
        </div>
        <div className="flex flex-col flex-grow">
          <nav className="flex flex-col px-4 py-3 space-y-1">
            <NavLink href="/" icon={Home}>Home</NavLink>
            <NavLink href="/orders" icon={ClipboardList}>Ordens de Serviço</NavLink>
          </nav>
          <div className="px-4 mt-6 mb-2 text-gray-500 text-sm font-normal select-none">
            Cadastros
          </div>
          <nav className="flex flex-col px-4 space-y-1">
            <NavLink href="#" icon={Users}>Clientes</NavLink>
            <NavLink href="#" icon={Box}>Produtos</NavLink>
            <NavLink href="#" icon={Wrench}>Serviços</NavLink>
            <NavLink href="#" icon={Tag}>Categorias</NavLink>
          </nav>
          <div className="mt-auto">
              <div className="border-t border-gray-200 mt-6"></div>
              <nav className="flex flex-col px-4 py-3 space-y-1">
                  <NavLink href="#" icon={Settings}>Configurações</NavLink>
                  <NavLink href="#" icon={Star}>Avalie-nos</NavLink>
                  <NavLink href="#" icon={Share2}>Convide seus amigos</NavLink>
              </nav>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}