
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Building, Download, Upload, Info, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';

export default function SettingsPage() {
  const { toast } = useToast();

  const handleBackup = () => {
    try {
      const dataToBackup: { [key: string]: any } = {};
      const keys = ['serviceOrders', 'clients', 'products', 'services', 'companyData'];

      keys.forEach(key => {
        const item = localStorage.getItem(key);
        if (item) {
          dataToBackup[key] = JSON.parse(item);
        }
      });

      if (Object.keys(dataToBackup).length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhum dado encontrado",
          description: "Não há dados para fazer backup.",
        });
        return;
      }
      
      dataToBackup.backupDate = new Date().toISOString();

      const blob = new Blob([JSON.stringify(dataToBackup, null, 2)], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const date = new Date().toISOString().split('T')[0];
      const backupFileName = `backup-wg-diesel-${date}.bkp`;
      a.download = backupFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Backup realizado com sucesso!",
        description: `O arquivo ${backupFileName} foi salvo.`,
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

        let dataRestored = false;
        Object.keys(restoredData).forEach(key => {
           if (key !== 'backupDate') {
              const itemData = restoredData[key];
              if (itemData) {
                localStorage.setItem(key, JSON.stringify(itemData));
                dataRestored = true;
              }
           }
        });

        if (dataRestored) {
          window.dispatchEvent(new Event('storage'));
          toast({
            title: "Backup restaurado com sucesso!",
            description: "Os dados do aplicativo foram atualizados.",
          });
        } else {
          throw new Error("Nenhum dado válido encontrado no arquivo de backup.");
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
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };


  return (
    <div className="bg-gray-100 font-sans flex flex-col min-h-screen">
      <main className="flex-grow p-4 space-y-6">
        <Card className="p-4">
           <h2 className="text-sm font-semibold mb-3 text-primary select-none">Perfil</h2>
            <Link href="/settings/company" className="flex items-center space-x-4 p-2 -m-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="p-2 bg-blue-100 rounded-full">
                    <Building className="text-blue-600" />
                </div>
                <div className="flex-grow">
                <p className="font-semibold text-base leading-tight">Dados da Empresa</p>
                <p className="text-gray-600 text-sm leading-tight">Gerencie as informações da sua empresa.</p>
                </div>
                <ChevronRight className="text-gray-400" />
            </Link>
        </Card>

        <Card className="p-4">
          <h2 className="text-sm font-semibold mb-3 text-primary select-none">Geral</h2>
          <div className="flex flex-col space-y-4">
            <div className="flex items-start space-x-4 p-2 -m-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer" onClick={handleBackup}>
                <div className="p-2 bg-green-100 rounded-full">
                    <Upload className="text-green-600" />
                </div>
                <div>
                <p className="font-semibold text-base leading-tight">Fazer Backup</p>
                <p className="text-gray-600 text-sm leading-tight">Salve todos os dados do aplicativo em um arquivo.</p>
                </div>
            </div>
            <div className="flex items-start space-x-4 p-2 -m-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer" onClick={() => document.getElementById('restoreInput')?.click()}>
                <div className="p-2 bg-orange-100 rounded-full">
                    <Download className="text-orange-600" />
                </div>
                <div>
                <p className="font-semibold text-base leading-tight">Restaurar Backup</p>
                <p className="text-gray-600 text-sm leading-tight">Carregue um arquivo de backup para restaurar os dados.</p>
                <input type="file" id="restoreInput" accept=".bkp,.json" className="hidden" onChange={handleRestore} />
                </div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="text-sm font-semibold mb-3 text-primary select-none">Sobre</h2>
          <div className="flex items-start space-x-4">
            <div className="p-2 bg-gray-100 rounded-full">
              <Info className="text-gray-600" />
            </div>
            <div>
              <p className="font-semibold text-base leading-tight">Versão do App</p>
              <p className="text-gray-600 text-sm leading-tight">2.19.1130</p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
