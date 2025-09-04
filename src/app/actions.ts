'use server';

import { suggestOptimalSchedules, type SuggestOptimalSchedulesInput } from '@/ai/flows/suggest-optimal-schedules';

export async function getScheduleSuggestions(input: SuggestOptimalSchedulesInput) {
  try {
    const suggestions = await suggestOptimalSchedules(input);
    return { success: true, data: suggestions };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to get schedule suggestions.' };
  }
}
