'use server';

/**
 * @fileOverview An AI agent that answers questions about current events.
 *
 * - answerCurrentEvents - A function that answers questions about current events.
 * - AnswerCurrentEventsInput - The input type for the answerCurrentEvents function.
 * - AnswerCurrentEventsOutput - The return type for the answerCurrentEvents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerCurrentEventsInputSchema = z.object({
  query: z.string().describe('The question to answer about current events.'),
});
export type AnswerCurrentEventsInput = z.infer<typeof AnswerCurrentEventsInputSchema>;

const AnswerCurrentEventsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about current events.'),
  source: z.string().optional().describe('The source of the information.'),
});
export type AnswerCurrentEventsOutput = z.infer<typeof AnswerCurrentEventsOutputSchema>;

export async function answerCurrentEvents(input: AnswerCurrentEventsInput): Promise<AnswerCurrentEventsOutput> {
  return answerCurrentEventsFlow(input);
}

const searchTool = ai.defineTool({
  name: 'searchCurrentEvents',
  description: 'Searches for current events information using a search engine.',
  inputSchema: z.object({
    query: z.string().describe('The search query to use.'),
  }),
  outputSchema: z.string(),
},
async (input) => {
  // Replace this with actual search engine API call
  // For now, return a placeholder
  return `Search results for ${input.query}: Placeholder search results.`;
});

const prompt = ai.definePrompt({
  name: 'answerCurrentEventsPrompt',
  input: {schema: AnswerCurrentEventsInputSchema},
  output: {schema: AnswerCurrentEventsOutputSchema},
  tools: [searchTool],
  prompt: `You are an AI assistant that answers questions about current events.  If you do not know the answer, use the searchCurrentEvents tool to find the answer.

  User Query: {{{query}}}

`,
  system: `If the user asks about something that happened recently, use the searchCurrentEvents tool to get the current information.  Cite the tool as the source if you use it.`
});

const answerCurrentEventsFlow = ai.defineFlow(
  {
    name: 'answerCurrentEventsFlow',
    inputSchema: AnswerCurrentEventsInputSchema,
    outputSchema: AnswerCurrentEventsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
