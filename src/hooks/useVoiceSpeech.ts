import { useState, useEffect, useRef, useCallback } from 'react';
import { SpeechLanguage } from '../utils/aiSettings';
import { Messages, MESSAGES } from '../i18n/messages';

export interface UseVoiceSpeechOptions {
  /** Error texts, in the interface language. */
  messages?: Messages['voice'];
  language?: SpeechLanguage;
  isMuted?: boolean;
  onTranscript?: (text: string) => void;
  onError?: (error: string) => void;
}

export interface UseVoiceSpeechReturn {
  isListening: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => void;
  cancelSpeech: () => void;
}

/**
 * Strips markdown and special symbols so speech synthesis speaks clean, natural text.
 */
export function cleanMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, '') // remove code fences
    .replace(/`([^`]+)`/g, '$1')     // inline code
    .replace(/\*\*([^*]+)\*\*/g, '$1') // bold
    .replace(/\*([^*]+)\*/g, '$1')   // italic
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links
    .replace(/^#+\s+/gm, '')        // headers
    .replace(/^[\*\-\+]\s+/gm, '')  // lists
    .replace(/\s+/g, ' ')           // multiple spaces
    .trim();
}

export const useVoiceSpeech = (options: UseVoiceSpeechOptions = {}): UseVoiceSpeechReturn => {
  const { language = 'th-TH', isMuted = false, onTranscript, onError, messages = MESSAGES.en.voice } = options;

  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [voices, setVoices] = useState<any[]>([]);

  const recognitionRef = useRef<any>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  onTranscriptRef.current = onTranscript;
  onErrorRef.current = onError;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices?.() || [];
      if (list.length > 0) {
        setVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const SpeechRecognitionClass =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionClass);

  const cancelSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore if already stopped
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionClass) {
      const msg = messagesRef.current.unsupported;
      setError(msg);
      onErrorRef.current?.(msg);
      return;
    }

    cancelSpeech();
    setError(null);

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognitionClass();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item && item[0]) {
            transcript += item[0].transcript;
          }
        }
        if (transcript.trim()) {
          onTranscriptRef.current?.(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        // We abort on purpose when restarting; that isn't a failure to report.
        if (event.error === 'aborted') return;
        let errorMsg = messagesRef.current.generic;
        if (event.error === 'not-allowed') {
          errorMsg = messagesRef.current.denied;
        } else if (event.error === 'no-speech') {
          errorMsg = messagesRef.current.noSpeech;
        } else if (event.error) {
          errorMsg = messagesRef.current.other(event.error);
        }
        setError(errorMsg);
        setIsListening(false);
        onErrorRef.current?.(errorMsg);
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) setIsListening(false);
      };

      recognition.start();
    } catch (err: any) {
      const msg = err?.message || messagesRef.current.startFailed;
      setError(msg);
      setIsListening(false);
      onErrorRef.current?.(msg);
    }
  }, [SpeechRecognitionClass, language, cancelSpeech]);

  const speak = useCallback(
    (rawText: string) => {
      if (isMuted) return;
      if (typeof window === 'undefined' || !window.speechSynthesis) return;

      const cleanText = cleanMarkdownForSpeech(rawText);
      if (!cleanText) return;

      window.speechSynthesis.cancel();

      if (typeof (window as any).SpeechSynthesisUtterance === 'undefined') return;

      // Smart language detection from content
      const hasThaiChars = /[\u0E00-\u0E7F]/.test(cleanText);
      const targetLanguage = hasThaiChars ? 'th-TH' : language || 'en-US';

      const allVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices?.() || [];
      let matchedVoice: any = null;

      if (targetLanguage.startsWith('th')) {
        matchedVoice = allVoices.find(
          (v: any) =>
            v.lang?.toLowerCase().startsWith('th') ||
            v.lang?.toLowerCase().replace('_', '-').startsWith('th')
        );

        if (!matchedVoice && allVoices.length > 0 && hasThaiChars) {
          const warnMsg = messagesRef.current.noThaiVoice;
          setError(warnMsg);
          onErrorRef.current?.(warnMsg);
          return;
        }
      } else {
        matchedVoice =
          allVoices.find(
            (v: any) =>
              v.lang?.toLowerCase().startsWith('en') &&
              (v.name?.includes('Natural') || v.name?.includes('Google') || v.name?.includes('Online'))
          ) ||
          allVoices.find((v: any) => v.lang?.toLowerCase().startsWith('en')) ||
          allVoices.find((v: any) => v.default);
      }

      const utterance = new (window as any).SpeechSynthesisUtterance(cleanText);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang || targetLanguage;
      } else {
        utterance.lang = targetLanguage;
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [isMuted, language, voices]
  );

  useEffect(() => {
    return () => {
      stopListening();
      cancelSpeech();
    };
  }, [stopListening, cancelSpeech]);

  return {
    isListening,
    isSpeaking,
    isSupported,
    error,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
  };
};
