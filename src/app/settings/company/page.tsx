
'use client';
import { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Pencil, Upload } from "lucide-react";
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
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';


const COMPANY_DATA_KEY = 'companyData';

const companySchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    owners: z.string().optional(),
    logoUrl: z.string().url('URL da logo inválida'),
    cnpj: z.string().optional(),
    ie: z.string().optional(),
    phone: z.string().optional(),
    mobile: z.string().optional(),
    email: z.string().email('Email inválido').optional(),
    website: z.string().url('URL do site inválida').optional().or(z.literal('')),
    cep: z.string().optional(),
    neighborhood: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
});

type CompanyData = z.infer<typeof companySchema>;

const initialCompanyData: CompanyData = {
    name: 'WG Diesel E Direção Hidráulica',
    owners: 'Wesley/Frank/Wilson',
    logoUrl: 'https://i.imgur.com/J1yJO3s.png',
    cnpj: '41.142.956/0001-05',
    ie: '',
    phone: '',
    mobile: '(35) 98854-1060',
    email: 'wesleyasw@hotmail.com',
    website: '',
    cep: '37.026-430',
    neighborhood: 'Jd Andere',
    address: 'Vereador Pedro Júlio, 30, Jd Andere, Varginha - MG',
    city: 'Varginha',
    state: 'MG',
};

const InfoRow = ({ label, value }: { label: string; value: string | null | undefined }) => (
    <div>
        <p className="text-primary font-semibold text-sm mb-1">{label}</p>
        <p className="text-gray-700 text-sm">{value || '-'}</p>
    </div>
);

const InfoGrid = ({ label1, value1, label2, value2 }: { label1: string, value1: string | null | undefined, label2: string, value2: string | null | undefined }) => (
     <div className="grid grid-cols-2 gap-4">
        <div>
            <p className="text-primary font-semibold text-sm mb-1">{label1}</p>
            <p className="text-gray-700 text-sm">{value1 || '-'}</p>
        </div>
        <div>
            <p className="text-primary font-semibold text-sm mb-1">{label2}</p>
            <p className="text-gray-700 text-sm">{value2 || '-'}</p>
        </div>
    </div>
);


export default function CompanyDataPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [companyData, setCompanyData] = useState<CompanyData>(initialCompanyData);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const form = useForm<CompanyData>({
      resolver: zodResolver(companySchema),
      defaultValues: companyData,
    });

    useEffect(() => {
        setIsClient(true);
        const savedData = localStorage.getItem(COMPANY_DATA_KEY);
        const data = savedData ? JSON.parse(savedData) : initialCompanyData;
        setCompanyData(data);
        form.reset(data);
        setLogoPreview(data.logoUrl);
    }, [form]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveLogo = () => {
        if (logoPreview) {
            try {
                const updatedData = { ...companyData, logoUrl: logoPreview };
                localStorage.setItem(COMPANY_DATA_KEY, JSON.stringify(updatedData));
                setCompanyData(updatedData);
                window.dispatchEvent(new Event('storage'));
                toast({
                    title: 'Sucesso!',
                    description: 'A logo da empresa foi atualizada.',
                });
            } catch (error) {
                console.error('Failed to save logo:', error);
                const errorMessage = error instanceof DOMException && error.name === 'QuotaExceededError'
                    ? 'A imagem é muito grande. Por favor, escolha uma imagem menor (até 2-4MB).'
                    : 'Não foi possível salvar a nova logo.';
                toast({
                    variant: 'destructive',
                    title: 'Erro',
                    description: errorMessage,
                });
            }
        }
    };
    
    const handleFormSubmit = (values: CompanyData) => {
        try {
            const updatedData = { ...values, logoUrl: companyData.logoUrl };
            localStorage.setItem(COMPANY_DATA_KEY, JSON.stringify(updatedData));
            setCompanyData(updatedData);
            window.dispatchEvent(new Event('storage'));
            toast({
                title: 'Sucesso!',
                description: 'Os dados da empresa foram atualizados.',
            });
            setIsEditOpen(false);
        } catch (error) {
             console.error('Failed to save data:', error);
             toast({
                variant: 'destructive',
                title: 'Erro',
                description: 'Não foi possível salvar os dados da empresa.',
            });
        }
    };

    const handleResetDialog = () => {
        setLogoPreview(companyData.logoUrl);
    };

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
                        <Dialog onOpenChange={(open) => !open && handleResetDialog()}>
                            <DialogTrigger asChild>
                                <Button aria-label="Editar logomarca" size="icon" className="absolute bottom-0 right-0 -mb-2 -mr-2 bg-teal-400 hover:bg-teal-500 rounded-full h-8 w-8 shadow-md">
                                    <Pencil className="text-black h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Alterar Logomarca</DialogTitle>
                                    <DialogDescription>
                                        Selecione um novo arquivo de imagem para usar como logomarca.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                   <div className="flex flex-col items-center gap-4">
                                        <Avatar className="w-24 h-24 border">
                                            {logoPreview && <AvatarImage src={logoPreview} alt="Pré-visualização da logo"/>}
                                            <AvatarFallback>WG</AvatarFallback>
                                        </Avatar>
                                        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                                            <Upload className="mr-2 h-4 w-4" />
                                            Selecionar Imagem
                                        </Button>
                                        <Input
                                            id="logo-file"
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/png, image/jpeg, image/gif, image/webp"
                                            onChange={handleFileChange}
                                            className="hidden"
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
                    <InfoGrid label1="CNPJ" value1={companyData.cnpj} label2="Inscrição Estadual" value2={companyData.ie} />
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

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogTrigger asChild>
                    <Button aria-label="Editar Dados" size="icon" className="fixed bottom-6 right-6 bg-teal-400 hover:bg-teal-500 rounded-full h-14 w-14 shadow-lg">
                        <Pencil className="text-black" />
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Editar Dados da Empresa</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Nome da Empresa</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="owners" render={({ field }) => (
                                <FormItem><FormLabel>Proprietários</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="cnpj" render={({ field }) => (
                                <FormItem><FormLabel>CNPJ</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="ie" render={({ field }) => (
                                <FormItem><FormLabel>Inscrição Estadual</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem><FormLabel>Telefone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="mobile" render={({ field }) => (
                                <FormItem><FormLabel>Celular</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="website" render={({ field }) => (
                                <FormItem><FormLabel>Site</FormLabel><FormControl><Input type="url" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="cep" render={({ field }) => (
                                <FormItem><FormLabel>CEP</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem><FormLabel>Endereço</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="neighborhood" render={({ field }) => (
                                <FormItem><FormLabel>Bairro</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="city" render={({ field }) => (
                                <FormItem><FormLabel>Cidade</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></Form-Item>
                            )}/>
                            <FormField control={form.control} name="state" render={({ field }) => (
                                <FormItem><FormLabel>Estado</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">Cancelar</Button>
                                </DialogClose>
                                <Button type="submit">Salvar Alterações</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    