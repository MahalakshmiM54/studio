'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useToast } from './use-toast';

type UseSpeechRecognitionOptions = {
  onTranscript: (transcript: string) => void;
  onListen: (listening: boolean) => void;
  onSpeechStart: () => void;
};

export const useSpeechRecognition = ({
  onTranscript,
  onListen,
  onSpeechStart,
}: UseSpeechRecognitionOptions) => {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        title: 'Browser Not Supported',
        description: 'Speech recognition is not supported in your browser.',
        variant: 'destructive',
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        onTranscript(finalTranscript.trim());
      }
    };

    recognition.onstart = () => onListen(true);
    recognition.onend = () => onListen(false);
    recognition.onerror = (event) => {
      if (event.error !== 'no-speech') {
        console.error('Speech recognition error', event.error);
        toast({
          title: 'Speech Recognition Error',
          description: `An error occurred: ${event.error}`,
          variant: 'destructive',
        });
      }
      onListen(false);
    };

    recognition.onspeechstart = () => {
      onSpeechStart();
    };

    return () => {
      recognition.stop();
    };
  }, [toast, onTranscript, onListen, onSpeechStart]);

  const start = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Could not start recognition", e);
      }
    }
  }, []);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  return { start, stop };
};
