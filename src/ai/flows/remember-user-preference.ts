'use server';

/**
 * @fileOverview Remembers user preferences for the assistant.
 *
 * - rememberUserPreference - A function that handles the process of remembering user preferences.
 * - RememberUserPreferenceInput - The input type for the rememberUserPreference function.
 * - RememberUserPreferenceOutput - The return type for the rememberUserPreference function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RememberUserPreferenceInputSchema = z.object({
  userId: z.string().describe('The ID of the user setting the preference.'),
  preferenceKey: z.string().describe('The key for the preference being set (e.g., unit system).'),
  preferenceValue: z.string().describe('The value for the preference (e.g., metric).'),
  currentKnowledge: z.string().optional().describe('The current knowledge of the assistant to be updated with user preference')
});
export type RememberUserPreferenceInput = z.infer<typeof RememberUserPreferenceInputSchema>;

const RememberUserPreferenceOutputSchema = z.object({
  updatedKnowledge: z.string().describe('The updated knowledge of the assistant including the user preference.')
});
export type RememberUserPreferenceOutput = z.infer<typeof RememberUserPreferenceOutputSchema>;

export async function rememberUserPreference(input: RememberUserPreferenceInput): Promise<RememberUserPreferenceOutput> {
  return rememberUserPreferenceFlow(input);
}

const rememberUserPreferencePrompt = ai.definePrompt({
  name: 'rememberUserPreferencePrompt',
  input: {schema: RememberUserPreferenceInputSchema},
  output: {schema: RememberUserPreferenceOutputSchema},
  prompt: `You are a helpful assistant that remembers user preferences.

  The current knowledge you have is: {{{currentKnowledge}}}

  The user with ID {{{userId}}} wants you to remember that their {{{preferenceKey}}} is {{{preferenceValue}}}.

  Update your knowledge to reflect this preference. The knowledge you output should be a single string.
  `
});

const rememberUserPreferenceFlow = ai.defineFlow(
  {
    name: 'rememberUserPreferenceFlow',
    inputSchema: RememberUserPreferenceInputSchema,
    outputSchema: RememberUserPreferenceOutputSchema,
  },
  async input => {
    const {output} = await rememberUserPreferencePrompt(input);
    return {
      updatedKnowledge: output!.updatedKnowledge
    };
  }
);
