import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { HomeIcon, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: "WG Diesel",
  description: 'Gerenciador de Ordens de Serviço',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased', "bg-background")}>
        <div className="flex">
            <SidebarProvider>
            <Sidebar className="border-r no-print" variant="sidebar" collapsible="icon">
                <SidebarHeader>
                <div className="flex items-center gap-2 p-2 justify-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:py-4">
                    <Wrench className="w-7 h-7 text-primary transition-all duration-300" />
                    <h1 className="text-xl font-headline font-bold text-foreground group-data-[collapsible=icon]:hidden whitespace-nowrap">WG Diesel</h1>
                </div>
                </SidebarHeader>
                <SidebarContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                    <SidebarMenuButton href="/" isActive tooltip={{children: 'Dashboard'}}>
                        <HomeIcon />
                        <span className="group-data-[collapsible=icon]:hidden">Dashboard</span>
                    </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <main className="flex-1">
              {children}
            </main>
            </SidebarProvider>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
