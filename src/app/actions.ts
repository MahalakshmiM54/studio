
'use server';

import { answerCurrentEvents } from '@/ai/flows/answer-current-events';
import { correctAssistantMistake } from '@/ai/flows/correct-assistant-mistake';
import { rememberUserPreference } from '@/ai/flows/remember-user-preference';
import { citeKnowledgeSource } from '@/ai/flows/cite-knowledge-source';

export async function getGeneralAnswer(query: string) {
    try {
        const result = await citeKnowledgeSource({ query });
        return { answer: result.answer, source: undefined };
    } catch (e) {
        console.error(e);
        return { answer: "I'm having trouble thinking right now. Please try again.", source: undefined };
    }
}

export async function getCurrentEventAnswer(query: string) {
    try {
        const result = await answerCurrentEvents({ query });
        return { answer: result.answer, source: result.source };
    } catch (e) {
        console.error(e);
        return { answer: "I couldn't find any recent information about that.", source: undefined };
    }
}

export async function remember(key: string, value: string, currentKnowledge: string) {
    try {
        const result = await rememberUserPreference({ userId: 'demo-user', preferenceKey: key, preferenceValue: value, currentKnowledge });
        return { updatedKnowledge: result.updatedKnowledge, confirmation: `Got it. I'll remember that for you.` };
    } catch (e) {
        console.error(e);
        return { updatedKnowledge: currentKnowledge, confirmation: "I had trouble remembering that. Please try again." };
    }
}

export async function correct(statementToCorrect: string, correctedStatement: string, originalResponse: string) {
    try {
        const result = await correctAssistantMistake({ statementToCorrect, correctedStatement, originalResponse });
        return { acknowledgment: result.acknowledgment };
    } catch (e) {
        console.error(e);
        return { acknowledgment: "My apologies. I'll try to be more accurate." };
    }
}
