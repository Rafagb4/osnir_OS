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
            title: "No Open Orders",
            description: "There are no open service orders to schedule.",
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
            title: "Error",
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
          <span>Suggest Schedules</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline">AI Schedule Suggestions</DialogTitle>
          <DialogDescription>
            Optimal schedules suggested by AI based on technician availability, skills, and location.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Button onClick={handleFetchSuggestions} disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4"/>}
                {isLoading ? 'Generating...' : 'Generate Suggestions'}
            </Button>
        </div>
        
        {suggestions && (
          <div className="mt-4 max-h-[50vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Assigned Technician</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suggestions.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{s.orderId}</TableCell>
                    <TableCell>{technicians.find(t=>t.id === s.technicianId)?.name || s.technicianId}</TableCell>
                    <TableCell>{new Date(s.startTime).toLocaleString()}</TableCell>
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
                <AlertTitle>Ready to Optimize!</AlertTitle>
                <AlertDescription>
                    Click the "Generate Suggestions" button to get AI-powered schedule recommendations for your open orders.
                </AlertDescription>
            </Alert>
        )}
      </DialogContent>
    </Dialog>
  );
}
