'use client';
import { useState, useEffect } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, Pencil } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';

const InfoRow = ({ label, value }: { label: string; value: string | null }) => (
    <div>
        <p className="text-primary font-semibold text-sm mb-1">{label}</p>
        <p className="text-gray-700 text-sm">{value || '-'}</p>
    </div>
);

const InfoGrid = ({ label1, value1, label2, value2 }: { label1: string, value1: string, label2: string, value2: string }) => (
     <div className="grid grid-cols-2 gap-4">
        <div>
            <p className="text-primary font-semibold text-sm mb-1">{label1}</p>
            <p className="text-gray-700 text-sm">{value1}</p>
        </div>
        <div>
            <p className="text-primary font-semibold text-sm mb-1">{label2}</p>
            <p className="text-gray-700 text-sm">{value2}</p>
        </div>
    </div>
);

const initialCompanyData = {
    name: 'WG Diesel E Direção Hidráulica',
    owners: 'Wesley/Frank/Wilson',
    logoUrl: 'https://i.imgur.com/J1yJO3s.png',
    cnpj: '41.142.956/0001-05',
    ie: null,
    phone: null,
    mobile: '(35) 98854-1060',
    email: 'wesleyasw@hotmail.com',
    website: null,
    cep: '37.026-430',
    neighborhood: 'Jd Andere',
    address: 'Vereador Pedro Júlio, 30',
    city: 'Varginha',
    state: 'MG',
};

export default function CompanyDataPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [companyData, setCompanyData] = useState(initialCompanyData);
    const [newLogoUrl, setNewLogoUrl] = useState('');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const savedLogo = localStorage.getItem('companyLogoUrl');
        if (savedLogo) {
            const logoUrl = JSON.parse(savedLogo);
            setCompanyData(prev => ({...prev, logoUrl}));
            setNewLogoUrl(logoUrl);
        }
    }, []);

    const handleSaveLogo = () => {
        try {
            localStorage.setItem('companyLogoUrl', JSON.stringify(newLogoUrl));
            setCompanyData(prev => ({...prev, logoUrl: newLogoUrl}));
            window.dispatchEvent(new Event('storage'));
            toast({
                title: 'Sucesso!',
                description: 'A logo da empresa foi atualizada.',
            });
        } catch (error) {
            console.error('Failed to save logo:', error);
            toast({
                variant: 'destructive',
                title: 'Erro',
                description: 'Não foi possível salvar a nova logo.',
            });
        }
    }

    if (!isClient) return null;

    return (
        <div className="bg-white font-sans text-gray-800 flex flex-col min-h-screen">
             <header className="bg-blue-600 flex items-center px-4 h-14 text-white shadow-md shrink-0">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="text-white hover:bg-blue-700 hover:text-white -ml-2">
                    <ArrowLeft />
                    <span className="sr-only">Voltar</span>
                </Button>
                <h1 className="font-semibold text-lg leading-none ml-2 select-none">Dados da Empresa</h1>
            </header>
            <main className="px-6 pt-6 pb-20 max-w-lg mx-auto w-full">
                <section className="text-center mb-6">
                    <h2 className="font-bold text-xl leading-tight mb-1">{companyData.name}</h2>
                    <p className="text-gray-600 text-sm mb-4">{companyData.owners}</p>
                    <div className="relative inline-block">
                        <Avatar className="border-4 border-primary w-28 h-28">
                            <AvatarImage src={companyData.logoUrl} alt="Logo da empresa" data-ai-hint="company logo" />
                            <AvatarFallback className="text-2xl font-bold">WG</AvatarFallback>
                        </Avatar>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button aria-label="Editar logomarca" size="icon" className="absolute bottom-0 right-0 -mb-2 -mr-2 bg-teal-400 hover:bg-teal-500 rounded-full h-8 w-8 shadow-md">
                                    <Pencil className="text-black h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Alterar Logomarca</DialogTitle>
                                    <DialogDescription>
                                        Cole a URL da nova imagem da logomarca. A imagem será atualizada em todo o aplicativo.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="logo-url" className="text-right">
                                            URL
                                        </Label>
                                        <Input
                                            id="logo-url"
                                            value={newLogoUrl}
                                            onChange={(e) => setNewLogoUrl(e.target.value)}
                                            className="col-span-3"
                                            placeholder="https://exemplo.com/logo.png"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="secondary">Cancelar</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                        <Button onClick={handleSaveLogo}>Salvar</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <p className="text-gray-600 text-xs mt-2">Logomarca</p>
                </section>

                <Separator className="mb-6" />

                <section className="space-y-4 mb-6">
                    <InfoGrid label1="CNPJ" value1={companyData.cnpj} label2="Inscrição Estadual" value2={companyData.ie || '-'} />
                    <InfoRow label="Telefone" value={companyData.phone} />
                    <InfoRow label="Celular" value={companyData.mobile} />
                    <InfoRow label="Email" value={companyData.email} />
                    <InfoRow label="Site" value={companyData.website} />
                </section>

                <Separator className="mb-6" />

                <section className="space-y-4">
                    <InfoGrid label1="CEP" value1={companyData.cep} label2="Bairro" value2={companyData.neighborhood} />
                    <InfoRow label="Endereço" value={companyData.address} />
                    <InfoRow label="Cidade / Estado" value={`${companyData.city} / ${companyData.state}`} />
                </section>
            </main>

            <Button aria-label="Editar Dados" size="icon" className="fixed bottom-6 right-6 bg-teal-400 hover:bg-teal-500 rounded-full h-14 w-14 shadow-lg">
                <Pencil className="text-black" />
            </Button>
        </div>
    );
}
