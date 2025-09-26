'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useTextToSpeech } from '@/hooks/use-text-to-speech';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Bot, Mic, Send } from 'lucide-react';
import { StatusIndicator } from './status-indicator';
import { ChatBubble } from './chat-bubble';
import { getGeneralAnswer, getCurrentEventAnswer, remember, correct } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';

export type AIStatus = 'idle' | 'listening' | 'thinking' | 'speaking' | 'interrupted';

export type Message = {
  id: string;
  role: 'user' | 'bot';
  text: string;
  source?: string;
};

const recentKeywords = ['recent', 'latest', 'news', 'today', 'yesterday', 'this week', 'last night', 'happened'];

export default function OmniscientAIContainer() {
  const [status, setStatus] = useState<AIStatus>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionKnowledge, setSessionKnowledge] = useState('');
  const [correctionState, setCorrectionState] = useState<{ messageId: string, originalText: string } | null>(null);
  const [inputValue, setInputValue] = useState('');
  const lastSpokenText = useRef<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const handleNewMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
    setTimeout(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
            }
        }
    }, 100);
  };
  
  const { speak, cancel: cancelSpeaking } = useTextToSpeech({
    onStart: () => setStatus('speaking'),
    onEnd: () => setStatus('idle'),
  });

  const { start: startListening, stop: stopListening } = useSpeechRecognition({
    onListen: (isListening) => setStatus(isListening ? 'listening' : 'idle'),
    onSpeechStart: () => {
      if (status === 'speaking') {
        cancelSpeaking();
        setStatus('interrupted');
      }
    },
    onTranscript: (transcript) => {
      setInputValue(transcript);
      processRequest(transcript);
    },
  });

  const processRequest = useCallback(async (text: string) => {
    if (!text) return;

    if (correctionState) {
        handleNewMessage({ id: Date.now().toString(), role: 'user', text });
        setStatus('thinking');
        const result = await correct(correctionState.originalText, text, correctionState.originalText);
        handleNewMessage({ id: `${Date.now()}-bot`, role: 'bot', text: result.acknowledgment });
        speak(result.acknowledgment, { isComplex: false });
        setCorrectionState(null);
        return;
    }
    
    handleNewMessage({ id: Date.now().toString(), role: 'user', text });
    setStatus('thinking');

    try {
        const lowerText = text.toLowerCase();
        let response: { answer: string; source?: string | undefined };
        let knowledgeUpdate: { updatedKnowledge: string; confirmation: string } | null = null;

        if (lowerText.startsWith('remember that ') || lowerText.startsWith('always ')) {
            // Very basic preference parsing
            const preference = text.replace(/(remember that |always )/i, '').trim();
            const [key, value] = preference.split(' is '); // e.g. "my favorite color is blue"
            if (key && value) {
                knowledgeUpdate = await remember(key, value, sessionKnowledge);
                response = { answer: knowledgeUpdate.confirmation };
            } else {
                response = { answer: "I'm not sure how to remember that. Try saying 'remember that my favorite color is blue'." };
            }
        } else if (recentKeywords.some(k => lowerText.includes(k))) {
            response = await getCurrentEventAnswer(text);
        } else {
            response = await getGeneralAnswer(text);
        }

        if (knowledgeUpdate) {
            setSessionKnowledge(knowledgeUpdate.updatedKnowledge);
        }
        
        const botMessage = { id: `${Date.now()}-bot`, role: 'bot', text: response.answer, source: response.source };
        handleNewMessage(botMessage);
        
        lastSpokenText.current = response.answer;
        speak(response.answer, { isComplex: response.answer.length > 200 });

    } catch (error) {
        console.error("Error processing request:", error);
        const errorMsg = "I'm sorry, I encountered an error. Please try again.";
        handleNewMessage({ id: `${Date.now()}-bot`, role: 'bot', text: errorMsg });
        speak(errorMsg);
        setStatus('idle');
    }
  }, [sessionKnowledge, speak, correctionState]);

  const handleMicClick = () => {
    if (status === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSendClick = () => {
    if (inputValue) {
      processRequest(inputValue);
      setInputValue('');
    }
  };

  const handleCorrection = (messageId: string) => {
    const messageToCorrect = messages.find(m => m.id === messageId);
    if (messageToCorrect) {
        setCorrectionState({ messageId, originalText: messageToCorrect.text });
        const promptText = "I see. What should I have said?";
        handleNewMessage({ id: `${Date.now()}-bot`, role: 'bot', text: promptText });
        speak(promptText, {isComplex: false});
        startListening();
    }
  }

  return (
    <Card className="flex-1 flex flex-col w-full shadow-lg">
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <Bot size={48} className="mb-4" />
              <p>I am the Omniscient AI. Ask me anything.</p>
              <p className="text-xs mt-2">Click the microphone to begin.</p>
            </div>
          ) : (
            messages.map((msg) => <ChatBubble key={msg.id} message={msg} onCorrect={handleCorrection} />)
          )}
        </ScrollArea>
        <div className="border-t p-4 bg-card">
          {correctionState && (
            <div className="text-center text-sm text-accent mb-2 p-2 bg-accent/10 rounded-md">
                Correcting my last response. Please provide the correct information.
            </div>
          )}
          <div className="flex items-center gap-4">
            <StatusIndicator status={status} />
            <div className="flex-1 flex items-center gap-2">
                 <Input 
                    type="text" 
                    placeholder="Type a message or use the microphone..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendClick()}
                    disabled={status === 'speaking' || status === 'thinking'}
                 />
                <Button size="icon" variant="secondary" onClick={handleSendClick} disabled={!inputValue || status === 'speaking' || status === 'thinking'}>
                    <Send className="h-5 w-5" />
                </Button>
            </div>
            <Button size="icon" onClick={handleMicClick} className={status === 'listening' ? 'bg-accent hover:bg-accent/90' : 'bg-primary'}>
              <Mic className="h-5 w-5 text-primary-foreground" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
