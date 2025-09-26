import { config } from 'dotenv';
config();

import '@/ai/flows/remember-user-preference.ts';
import '@/ai/flows/correct-assistant-mistake.ts';
import '@/ai/flows/cite-knowledge-source.ts';
import '@/ai/flows/answer-current-events.ts';