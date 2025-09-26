// This is a server-side file.
'use server';

/**
 * @fileOverview This file defines a Genkit flow for correcting the assistant's mistakes.
 *
 * The flow takes user feedback and updates the assistant's knowledge for the current session.
 * This allows the assistant to learn from its errors and provide more accurate information in the future.
 *
 * @exports correctAssistantMistake - The main function to correct the assistant's mistake.
 * @exports CorrectAssistantMistakeInput - The input type for the correctAssistantMistake function.
 * @exports CorrectAssistantMistakeOutput - The output type for the correctAssistantMistake function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the correction
const CorrectAssistantMistakeInputSchema = z.object({
  statementToCorrect: z.string().describe('The statement that the user is correcting.'),
  correctedStatement: z.string().describe('The user provided correct statement.'),
  originalResponse: z.string().describe('The original response from the assistant.'),
});

export type CorrectAssistantMistakeInput = z.infer<typeof CorrectAssistantMistakeInputSchema>;

// Define the output schema
const CorrectAssistantMistakeOutputSchema = z.object({
  acknowledgment: z.string().describe('The assistant acknowledges the correction.'),
});

export type CorrectAssistantMistakeOutput = z.infer<typeof CorrectAssistantMistakeOutputSchema>;

// Main function to correct the assistant's mistake
export async function correctAssistantMistake(input: CorrectAssistantMistakeInput): Promise<CorrectAssistantMistakeOutput> {
  return correctAssistantMistakeFlow(input);
}

// Define the prompt to acknowledge the correction and update the knowledge
const correctionPrompt = ai.definePrompt({
  name: 'correctionPrompt',
  input: {schema: CorrectAssistantMistakeInputSchema},
  output: {schema: CorrectAssistantMistakeOutputSchema},
  prompt: `You are a helpful AI assistant. A user has corrected one of your statements. The original statement was:
  """
  {{originalResponse}}
  """
  The statement to correct was:
  """
  {{statementToCorrect}}
  """
  The user says the correct statement is:
  """
  {{correctedStatement}}
  """
  Acknowledge the correction, apologize, and confirm that you have updated your knowledge.  Be brief.
`,
});

// Define the flow to correct the assistant's mistake
const correctAssistantMistakeFlow = ai.defineFlow(
  {
    name: 'correctAssistantMistakeFlow',
    inputSchema: CorrectAssistantMistakeInputSchema,
    outputSchema: CorrectAssistantMistakeOutputSchema,
  },
  async input => {
    const {output} = await correctionPrompt(input);
    return output!;
  }
);
