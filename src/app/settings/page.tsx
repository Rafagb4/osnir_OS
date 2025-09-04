'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Building, Download, Upload, Info } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const { toast } = useToast();

  const handleBackup = () => {
    try {
      const orders = localStorage.getItem('serviceOrders');
      const technicians = localStorage.getItem('technicians');
      
      if (!orders || !technicians) {
        toast({
          variant: "destructive",
          title: "Nenhum dado encontrado",
          description: "Não há dados para fazer backup.",
        });
        return;
      }

      const backupData = {
        serviceOrders: JSON.parse(orders),
        technicians: JSON.parse(technicians),
        backupDate: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const date = new Date().toISOString().split('T')[0];
      a.download = `backup-wg-diesel-${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Backup realizado com sucesso!",
        description: `O arquivo backup-wg-diesel-${date}.json foi salvo.`,
      });

    } catch (error) {
      console.error("Erro no backup:", error);
      toast({
        variant: "destructive",
        title: "Erro no Backup",
        description: "Ocorreu um erro ao tentar criar o arquivo de backup.",
      });
    }
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error("Ocorreu um erro ao ler o arquivo.");
        }
        const restoredData = JSON.parse(text);

        if (restoredData.serviceOrders && restoredData.technicians) {
          localStorage.setItem('serviceOrders', JSON.stringify(restoredData.serviceOrders));
          localStorage.setItem('technicians', JSON.stringify(restoredData.technicians));
          window.dispatchEvent(new Event('storage')); // Notifica outras abas/componentes
          toast({
            title: "Backup restaurado com sucesso!",
            description: "Os dados do aplicativo foram atualizados.",
          });
        } else {
          throw new Error("Formato de arquivo de backup inválido.");
        }
      } catch (error) {
        console.error("Erro ao restaurar:", error);
        const errorMessage = error instanceof Error ? error.message : "Um erro desconhecido ocorreu.";
        toast({
          variant: "destructive",
          title: "Erro ao Restaurar",
          description: errorMessage,
        });
      } finally {
        // Reset file input
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };


  return (
    <div className="bg-white font-sans flex flex-col min-h-screen">
       <header className="bg-blue-600 flex items-center px-4 h-14 text-white shadow-md shrink-0">
         <Button variant="ghost" size="icon" asChild className="text-white hover:bg-blue-700 hover:text-white -ml-2">
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
        <h1 className="font-semibold text-lg leading-none ml-2 select-none">Configurações</h1>
      </header>

      <main className="flex-grow px-5 pt-5 pb-20">
        <section className="mb-7">
          <h2 className="text-cyan-400 text-sm font-semibold mb-3 select-none">Perfil</h2>
          <div className="flex items-start space-x-4">
            <div className="pt-1">
              <Building className="text-black text-lg" />
            </div>
            <div>
              <p className="font-semibold text-base leading-tight mb-1 cursor-default">Dados da Empresa</p>
              <p className="text-gray-600 text-sm leading-tight cursor-default">Gerencie as informações da sua empresa, elas serão utilizadas para compor a OS.</p>
            </div>
          </div>
        </section>

        <section className="mb-7">
          <h2 className="text-cyan-400 text-sm font-semibold mb-3 select-none">Geral</h2>
          <div className="flex items-start space-x-4 mb-5 cursor-pointer" onClick={handleBackup}>
            <div className="pt-1">
              <Upload className="text-black text-lg" />
            </div>
            <div>
              <p className="font-semibold text-base leading-tight mb-1">Fazer Backup</p>
              <p className="text-gray-600 text-sm leading-tight">Salve os dados do aplicativo um local seguro e recupere quando precisar.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4 cursor-pointer" onClick={() => document.getElementById('restoreInput')?.click()}>
             <div className="pt-1">
              <Download className="text-black text-lg" />
            </div>
            <div>
              <p className="font-semibold text-base leading-tight mb-1">Restaurar Backup</p>
              <p className="text-gray-600 text-sm leading-tight">Para restaurar o backup, selecione o arquivo de backup no seu dispositivo.</p>
              <input type="file" id="restoreInput" accept=".json" className="hidden" onChange={handleRestore} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-cyan-400 text-sm font-semibold mb-3 select-none">Sobre</h2>
          <div className="flex items-start space-x-4">
            <div className="pt-1">
              <Info className="text-black text-lg" />
            </div>
            <div>
              <p className="font-semibold text-base leading-tight mb-1 cursor-default">Versão do App</p>
              <p className="text-gray-600 text-sm leading-tight cursor-default">2.19.1130</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}