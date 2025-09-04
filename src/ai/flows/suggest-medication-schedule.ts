// src/ai/flows/suggest-medication-schedule.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting a medication schedule based on medication details.
 *
 * - suggestMedicationSchedule - A function that suggests a medication schedule.
 * - SuggestMedicationScheduleInput - The input type for the suggestMedicationSchedule function.
 * - SuggestMedicationScheduleOutput - The output type for the suggestMedicationSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMedicationScheduleInputSchema = z.object({
  medicationName: z.string().describe('The name of the medication.'),
  dosage: z.string().describe('The dosage of the medication (e.g., 10mg, 5ml).'),
  frequency: z.string().describe('How often the medication should be taken (e.g., once daily, twice daily).'),
  instructions: z.string().describe('Any specific instructions for taking the medication (e.g., take with food, take before bed).').optional(),
});

export type SuggestMedicationScheduleInput = z.infer<typeof SuggestMedicationScheduleInputSchema>;

const SuggestMedicationScheduleOutputSchema = z.object({
  suggestedSchedule: z.string().describe('A suggested schedule for taking the medication.'),
});

export type SuggestMedicationScheduleOutput = z.infer<typeof SuggestMedicationScheduleOutputSchema>;

export async function suggestMedicationSchedule(input: SuggestMedicationScheduleInput): Promise<SuggestMedicationScheduleOutput> {
  return suggestMedicationScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMedicationSchedulePrompt',
  input: {schema: SuggestMedicationScheduleInputSchema},
  output: {schema: SuggestMedicationScheduleOutputSchema},
  prompt: `Suggest a medication schedule for the following medication, considering the dosage, frequency, and any specific instructions.

Medication Name: {{{medicationName}}}
Dosage: {{{dosage}}}
Frequency: {{{frequency}}}
Instructions: {{{instructions}}}

Provide a detailed schedule, including specific times and any relevant reminders.`,
});

const suggestMedicationScheduleFlow = ai.defineFlow(
  {
    name: 'suggestMedicationScheduleFlow',
    inputSchema: SuggestMedicationScheduleInputSchema,
    outputSchema: SuggestMedicationScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
