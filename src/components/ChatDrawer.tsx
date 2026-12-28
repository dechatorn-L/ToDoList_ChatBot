import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Task } from '../hooks/useTasks';
import { AISettings, AvatarCharacter } from '../utils/aiSettings';
import { useVoiceSpeech } from '../hooks/useVoiceSpeech';
import { Icon } from './Icon';
import { Mascot } from './Mascot';
import {
  ChatMessage,
  ToolActionHandler,
  sendChatMessage,
} from '../utils/aiDispatcher';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  settings: AISettings;
  handlers: ToolActionHandler;
  onOpenSettings: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onCharacterChange?: (character: AvatarCharacter) => void;
  onVoiceMuteToggle?: (muted: boolean) => void;
}

const CHARACTERS: AvatarCharacter[] = ['robot', 'cat', 'dog'];

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  tasks,
  settings,
  handlers,
  onOpenSettings,
  onLoadingChange,
  onCharacterChange,
  onVoiceMuteToggle,
}) => {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const voiceErrorTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Read when a reply arrives, which can be after the chat was closed or muted.
  const canSpeak = useRef(false);
  canSpeak.current = isOpen && !settings.voiceMuted;

  // Kept out of state so it follows the interface language.
  const greeting: ChatMessage = { role: 'assistant', content: t.chat.greeting };

  const isGemini = settings.provider === 'gemini';
  const activeKey = isGemini ? settings.geminiKey : settings.openaiKey;
  const isKeyMissing = !activeKey || activeKey.trim() === '';

  const voice = useVoiceSpeech({
    language: settings.speechLanguage || 'th-TH',
    isMuted: settings.voiceMuted ?? false,
    messages: t.voice,
    onTranscript: (transcript) => {
      setInput(transcript);
    },
    onError: (err) => {
      setVoiceError(err);
      clearTimeout(voiceErrorTimer.current);
      voiceErrorTimer.current = setTimeout(() => setVoiceError(null), 4000);
    },
  });

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      voice.cancelSpeech();
      voice.stopListening();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    voice.cancelSpeech();

    const userMessage: ChatMessage = { role: 'user', content: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    onLoadingChange?.(true);

    try {
      const result = await sendChatMessage(
        updatedMessages,
        tasks,
        settings,
        handlers,
        language
      );

      const botMessage: ChatMessage = {
        role: 'assistant',
        content: result.reply,
        actions: result.performedActions,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (canSpeak.current && !result.failed) {
        voice.speak(result.reply);
      }
    } finally {
      setIsLoading(false);
      onLoadingChange?.(false);
    }
  };

  if (!isOpen) return null;

  const character = settings.character ?? 'robot';
  const isMuted = settings.voiceMuted ?? false;
  const showSuggestions = messages.length === 0 && !isKeyMissing;

  return (
    // Covers the day panel on wide screens so the list stays visible and usable beside it.
    <div
      role="dialog"
      aria-label={t.chat.label}
      className="reveal fixed inset-0 z-30 flex flex-col bg-shell text-day lg:right-auto lg:w-96"
    >
      <div className="flex items-center gap-1 px-5 pt-3 lg:px-6 lg:pt-6">
        <h2 className="min-w-0 flex-1 truncate text-xl font-semibold">
          {character === 'robot' ? t.chat.title : t.mascot.names[character]}
        </h2>
        <button
          type="button"
          onClick={() => {
            if (!isMuted) voice.cancelSpeech();
            onVoiceMuteToggle?.(!isMuted);
          }}
          aria-label={isMuted ? t.chat.unmute : t.chat.mute}
          title={isMuted ? t.chat.unmute : t.chat.mute}
          className="icon-btn hover:bg-dayline"
        >
          <Icon name={isMuted ? 'muted' : 'sound'} />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t.chat.openSettings}
          title={t.settings}
          className="icon-btn hover:bg-dayline"
        >
          <Icon name="settings" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.chat.closeChat}
          title={t.close}
          className="icon-btn -mr-2.5 hover:bg-dayline"
        >
          <Icon name="close" />
        </button>
      </div>

      {/* Companions peek over the conversation; the one you are talking to stands tallest. */}
      <div role="group" aria-label={t.chat.switcher} className="flex h-20 items-end gap-3 px-6 lg:px-7">
        {CHARACTERS.map((id) => {
          const isCurrent = character === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={t.chat.characters[id]}
              title={t.chat.characters[id]}
              aria-pressed={isCurrent}
              onClick={() => onCharacterChange?.(id)}
              className="flex h-full min-w-11 items-end rounded-t-lg"
            >
              <Mascot
                character={id}
                mood={isCurrent && isLoading ? 'thinking' : 'neutral'}
                className={`w-auto transition-[height,opacity] duration-200 ease-out ${
                  isCurrent ? 'h-16' : 'h-9 opacity-60 hover:opacity-100'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-t-2xl bg-white text-ink lg:mx-3 lg:mb-3 lg:rounded-2xl">
        <div aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-5">
          {[greeting, ...messages].map((msg, index) => (
            <div
              key={index}
              className={
                msg.role === 'user'
                  ? 'ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-tint px-4 py-2.5 text-day'
                  : 'max-w-[95%]'
              }
            >
              <p className="wrap-anywhere whitespace-pre-wrap">{msg.content}</p>
              {msg.actions && msg.actions.length > 0 && (
                <ul className="mt-2 space-y-1 text-[0.9375rem] font-medium text-ok">
                  {msg.actions.map((actionText, actIdx) => (
                    <li key={actIdx} className="flex items-start gap-1.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4" />
                      <span className="min-w-0 wrap-anywhere">{actionText}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {isLoading && <p className="animate-pulse text-soft">{t.chat.thinking}</p>}

          {isKeyMissing && (
            <div className="rounded-xl bg-tint p-4 text-day">
              <p className="font-semibold">{t.chat.keyTitle}</p>
              <p className="mt-1 text-[0.9375rem]">
                {t.chat.keyBody(isGemini ? 'Google Gemini' : 'OpenAI')}
              </p>
              <button type="button" onClick={onOpenSettings} className="btn-primary mt-3">
                {t.chat.keyAction}
              </button>
            </div>
          )}

          {showSuggestions && (
            <div className="space-y-1.5">
              {t.chat.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => handleSend(suggestion)}
                  disabled={isLoading}
                  className="block min-h-11 w-full rounded-xl border border-line px-3.5 py-2 text-left text-[0.9375rem] text-ink transition-colors duration-150 hover:border-day hover:bg-tint"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          {voiceError && (
            <p role="alert" className="px-1 pb-2 text-[0.9375rem] text-late">
              {voiceError}
            </p>
          )}
          <div className="flex items-center gap-1 rounded-xl border border-field p-1 focus-within:border-day">
            <input
              ref={inputRef}
              type="text"
              aria-label={t.chat.message}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={voice.isListening ? t.chat.listening : t.chat.placeholder}
              disabled={isLoading}
              className="min-h-11 min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-soft disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => (voice.isListening ? voice.stopListening() : voice.startListening())}
              disabled={isLoading}
              aria-label={voice.isListening ? t.chat.stopVoice : t.chat.startVoice}
              title={voice.isListening ? t.chat.stopVoice : t.chat.startVoice}
              className={`icon-btn ${
                voice.isListening
                  ? 'animate-pulse bg-late text-white'
                  : 'text-soft hover:bg-wash hover:text-ink'
              }`}
            >
              <Icon name="mic" />
            </button>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label={t.chat.send}
              className="icon-btn bg-day text-white transition-opacity disabled:opacity-35"
            >
              <Icon name="send" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
