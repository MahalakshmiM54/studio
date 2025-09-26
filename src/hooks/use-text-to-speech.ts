'use client';

import { useState, useCallback, useEffect } from 'react';

type UseTextToSpeechOptions = {
  onEnd: () => void;
  onStart: () => void;
};

export const useTextToSpeech = ({ onStart, onEnd }: UseTextToSpeechOptions) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback(
    (text: string, options?: { rate?: number; pitch?: number; isComplex?: boolean }) => {
      if (!window.speechSynthesis) return;

      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => voice.name.includes('Google') && voice.lang === 'en-US');
      utterance.voice = preferredVoice || voices.find(v => v.lang === 'en-US') || voices[0];
      
      // Emotion/Tone Adaptation
      utterance.pitch = options?.pitch ?? 1;
      utterance.rate = options?.rate ?? (options?.isComplex ? 0.9 : 1.1);

      utterance.onstart = () => {
        setIsSpeaking(true);
        onStart();
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd();
      };
      utterance.onerror = (event) => {
        console.error('Speech synthesis error', event);
        setIsSpeaking(false);
        onEnd();
      };

      window.speechSynthesis.speak(utterance);
    },
    [onStart, onEnd]
  );

  const cancel = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      cancel();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [cancel]);

  return { isSpeaking, speak, cancel };
};
