'use server'

/**
 * @fileOverview AI agent that suggests optimal schedules for service orders, considering technician availability, skills, and location.
 *
 * - suggestOptimalSchedules - A function that suggests optimal schedules for service orders.
 * - SuggestOptimalSchedulesInput - The input type for the suggestOptimalSchedules function.
 * - SuggestOptimalSchedulesOutput - The return type for the suggestOptimalSchedules function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalSchedulesInputSchema = z.object({
  serviceOrders: z.array(
    z.object({
      orderId: z.string().describe('O ID da ordem de serviço.'),
      serviceType: z.string().describe('O tipo de serviço requerido.'),
      location: z.string().describe('A localização do serviço.'),
      urgency: z.string().describe('O nível de urgência do serviço (ex: Alta, Média, Baixa).'),
      description: z.string().describe('Descrição detalhada do serviço requerido.'),
    })
  ).describe('Uma lista de ordens de serviço para serem agendadas.'),
  technicians: z.array(
    z.object({
      technicianId: z.string().describe('O ID do técnico.'),
      availability: z.string().describe('A disponibilidade do técnico (ex: dias e horários disponíveis).'),
      skills: z.array(z.string()).describe('Uma lista de habilidades que o técnico possui.'),
      location: z.string().describe('A localização atual do técnico.'),
    })
  ).describe('Uma lista de técnicos disponíveis.'),
});
export type SuggestOptimalSchedulesInput = z.infer<typeof SuggestOptimalSchedulesInputSchema>;

const SuggestOptimalSchedulesOutputSchema = z.array(
  z.object({
    orderId: z.string().describe('O ID da ordem de serviço.'),
    technicianId: z.string().describe('O ID do técnico designado.'),
    startTime: z.string().describe('O horário de início sugerido para a ordem de serviço em formato ISO 8601.'),
    notes: z.string().optional().describe('Quaisquer notas ou considerações para este agendamento.'),
  })
).describe('Uma lista de agendamentos sugeridos, mapeando ordens de serviço para técnicos e horários de início.');
export type SuggestOptimalSchedulesOutput = z.infer<typeof SuggestOptimalSchedulesOutputSchema>;

export async function suggestOptimalSchedules(input: SuggestOptimalSchedulesInput): Promise<SuggestOptimalSchedulesOutput> {
  return suggestOptimalSchedulesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalSchedulesPrompt',
  input: {schema: SuggestOptimalSchedulesInputSchema},
  output: {schema: SuggestOptimalSchedulesOutputSchema},
  prompt: `Você é um assistente de IA que sugere agendamentos otimizados para ordens de serviço, considerando a disponibilidade, habilidades e localização do técnico.

  A data de hoje é ${new Date().toISOString()}.

  Dadas as seguintes ordens de serviço:
  {{#each serviceOrders}}
  - ID da Ordem: {{this.orderId}}, Tipo de Serviço: {{this.serviceType}}, Localização: {{this.location}}, Urgência: {{this.urgency}}, Descrição: {{this.description}}
  {{/each}}

  E os seguintes técnicos:
  {{#each technicians}}
  - ID do Técnico: {{this.technicianId}}, Disponibilidade: {{this.availability}}, Habilidades: {{#each this.skills}}{{this}}, {{/each}}, Localização: {{this.location}}
  {{/each}}

  Sugira um cronograma ideal, atribuindo técnicos às ordens de serviço, considerando sua disponibilidade, habilidades e localização para minimizar os tempos de resposta e maximizar a eficiência. Agende para hoje ou para o próximo dia disponível. Inclua uma nota curta se houver alguma consideração especial.

  Retorne um array JSON de objetos, onde cada objeto representa um agendamento sugerido com os seguintes campos:
  - orderId: O ID da ordem de serviço.
  - technicianId: O ID do técnico designado.
  - startTime: O horário de início sugerido para a ordem de serviço em formato ISO 8601.
  - notes: Quaisquer notas ou considerações para este agendamento.
  `, 
});

const suggestOptimalSchedulesFlow = ai.defineFlow(
  {
    name: 'suggestOptimalSchedulesFlow',
    inputSchema: SuggestOptimalSchedulesInputSchema,
    outputSchema: SuggestOptimalSchedulesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
