'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Lightbulb, Loader2 } from 'lucide-react';
import { getScheduleSuggestions } from '@/app/actions';
import type { ServiceOrder, Technician } from '@/lib/types';
import type { SuggestOptimalSchedulesOutput } from '@/ai/flows/suggest-optimal-schedules';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';

type ScheduleSuggestionsProps = {
  orders: ServiceOrder[];
  technicians: Technician[];
};

export default function ScheduleSuggestions({ orders, technicians }: ScheduleSuggestionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestOptimalSchedulesOutput | null>(null);
  const { toast } = useToast();

  const handleFetchSuggestions = async () => {
    if (orders.length === 0) {
        toast({
            variant: "destructive",
            title: "Nenhuma Ordem Aberta",
            description: "Não há ordens de serviço abertas para agendar.",
        });
        return;
    }

    setIsLoading(true);
    setSuggestions(null);

    const input = {
      serviceOrders: orders.map(o => ({
        orderId: o.id,
        serviceType: o.serviceType,
        location: o.location,
        urgency: o.urgency,
        description: o.description,
      })),
      technicians: technicians.map(t => ({
        technicianId: t.id,
        availability: t.availability,
        skills: t.skills,
        location: t.location,
      })),
    };

    const result = await getScheduleSuggestions(input);
    if (result.success) {
      setSuggestions(result.data);
    } else {
        toast({
            variant: "destructive",
            title: "Erro",
            description: result.error,
        });
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-accent/10 text-accent-foreground border-accent/20 hover:bg-accent/20">
          <Lightbulb />
          <span>Sugerir Agendamentos</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Sugestões de Agendamento por IA</DialogTitle>
          <DialogDescription>
            Agendamentos otimizados sugeridos pela IA com base na disponibilidade, habilidades e localização do técnico.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Button onClick={handleFetchSuggestions} disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4"/>}
                {isLoading ? 'Gerando...' : 'Gerar Sugestões'}
            </Button>
        </div>
        
        {suggestions && (
          <div className="mt-4 max-h-[50vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID da Ordem</TableHead>
                  <TableHead>Técnico Designado</TableHead>
                  <TableHead>Hora de Início</TableHead>
                  <TableHead>Notas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suggestions.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{s.orderId}</TableCell>
                    <TableCell>{technicians.find(t=>t.id === s.technicianId)?.name || s.technicianId}</TableCell>
                    <TableCell>{new Date(s.startTime).toLocaleString('pt-BR')}</TableCell>
                    <TableCell>{s.notes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {!isLoading && !suggestions && (
            <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Pronto para Otimizar!</AlertTitle>
                <AlertDescription>
                    Clique no botão "Gerar Sugestões" para obter recomendações de agendamento com tecnologia de IA para seus pedidos em aberto.
                </AlertDescription>
            </Alert>
        )}
      </DialogContent>
    </Dialog>
  );
}
