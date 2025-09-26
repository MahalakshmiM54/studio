'use server';

/**
 * @fileOverview This flow enables the AI assistant to cite the source of factual information provided to the user.
 *
 * - citeKnowledgeSource - A function that takes a query and optional source URL and returns an answer with a citation.
 * - CiteKnowledgeSourceInput - The input type for the citeKnowledgeSource function.
 * - CiteKnowledgeSourceOutput - The return type for the citeKnowledgeSource function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CiteKnowledgeSourceInputSchema = z.object({
  query: z.string().describe('The user query or question.'),
  sourceUrl: z.string().optional().describe('The URL of the knowledge source.'),
});
export type CiteKnowledgeSourceInput = z.infer<typeof CiteKnowledgeSourceInputSchema>;

const CiteKnowledgeSourceOutputSchema = z.object({
  answer: z.string().describe('The answer to the query, with a citation if a source URL is provided.'),
});
export type CiteKnowledgeSourceOutput = z.infer<typeof CiteKnowledgeSourceOutputSchema>;

export async function citeKnowledgeSource(input: CiteKnowledgeSourceInput): Promise<CiteKnowledgeSourceOutput> {
  return citeKnowledgeSourceFlow(input);
}

const citeKnowledgeSourcePrompt = ai.definePrompt({
  name: 'citeKnowledgeSourcePrompt',
  input: {schema: CiteKnowledgeSourceInputSchema},
  output: {schema: CiteKnowledgeSourceOutputSchema},
  prompt: `You are an AI assistant that answers user questions and cites the source of your information when available.\n\nAnswer the following question: {{{query}}}\n\n{{#if sourceUrl}}
According to this source: {{{sourceUrl}}}, here is the answer:\n{{/if}}
`,
});

const citeKnowledgeSourceFlow = ai.defineFlow(
  {
    name: 'citeKnowledgeSourceFlow',
    inputSchema: CiteKnowledgeSourceInputSchema,
    outputSchema: CiteKnowledgeSourceOutputSchema,
  },
  async input => {
    const {output} = await citeKnowledgeSourcePrompt(input);
    return output!;
  }
);
