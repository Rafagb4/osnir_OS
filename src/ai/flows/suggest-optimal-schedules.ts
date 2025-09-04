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
      orderId: z.string().describe('The ID of the service order.'),
      serviceType: z.string().describe('The type of service required.'),
      location: z.string().describe('The location of the service.'),
      urgency: z.string().describe('The urgency level of the service (e.g., high, medium, low).'),
      description: z.string().describe('Detailed description of the service required.'),
    })
  ).describe('A list of service orders to be scheduled.'),
  technicians: z.array(
    z.object({
      technicianId: z.string().describe('The ID of the technician.'),
      availability: z.string().describe('The availability of the technician (e.g., days and times available).'),
      skills: z.array(z.string()).describe('A list of skills the technician possesses.'),
      location: z.string().describe('The current location of the technician.'),
    })
  ).describe('A list of available technicians.'),
});
export type SuggestOptimalSchedulesInput = z.infer<typeof SuggestOptimalSchedulesInputSchema>;

const SuggestOptimalSchedulesOutputSchema = z.array(
  z.object({
    orderId: z.string().describe('The ID of the service order.'),
    technicianId: z.string().describe('The ID of the assigned technician.'),
    startTime: z.string().describe('The suggested start time for the service order in ISO 8601 format.'),
    notes: z.string().optional().describe('Any notes or considerations for this schedule.'),
  })
).describe('A list of suggested schedules, mapping service orders to technicians and start times.');
export type SuggestOptimalSchedulesOutput = z.infer<typeof SuggestOptimalSchedulesOutputSchema>;

export async function suggestOptimalSchedules(input: SuggestOptimalSchedulesInput): Promise<SuggestOptimalSchedulesOutput> {
  return suggestOptimalSchedulesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalSchedulesPrompt',
  input: {schema: SuggestOptimalSchedulesInputSchema},
  output: {schema: SuggestOptimalSchedulesOutputSchema},
  prompt: `You are an AI assistant that suggests optimal schedules for service orders, considering technician availability, skills, and location.

  Today's date is ${new Date().toISOString()}.

  Given the following service orders:
  {{#each serviceOrders}}
  - Order ID: {{this.orderId}}, Service Type: {{this.serviceType}}, Location: {{this.location}}, Urgency: {{this.urgency}}, Description: {{this.description}}
  {{/each}}

  And the following technicians:
  {{#each technicians}}
  - Technician ID: {{this.technicianId}}, Availability: {{this.availability}}, Skills: {{#each this.skills}}{{this}}, {{/each}}, Location: {{this.location}}
  {{/each}}

  Suggest an optimal schedule by assigning technicians to service orders, considering their availability, skills, and location to minimize response times and maximize efficiency. Schedule for today or the next available day. Include a short note if there are any special considerations.

  Return a JSON array of objects, where each object represents a suggested schedule with the following fields:
  - orderId: The ID of the service order.
  - technicianId: The ID of the assigned technician.
  - startTime: The suggested start time for the service order in ISO 8601 format.
  - notes: Any notes or considerations for this schedule.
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
