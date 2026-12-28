import React, { useState, useEffect, useRef } from 'react';
import {
  AISettings,
  AIProvider,
  AvatarCharacter,
  SpeechLanguage,
  loadSettings,
  saveSettings,
  testConnection,
} from '../utils/aiSettings';
import { useLanguage } from '../i18n/LanguageContext';
import { Icon } from './Icon';
import { Mascot } from './Mascot';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CHARACTERS: AvatarCharacter[] = ['robot', 'cat', 'dog'];

const PROVIDERS: { id: AIProvider; label: string }[] = [
  { id: 'gemini', label: 'Google Gemini' },
  { id: 'openai', label: 'OpenAI' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { language, t } = useLanguage();
  const text = t.settingsPanel;
  const [settings, setSettings] = useState<AISettings>(loadSettings);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [testState, setTestState] = useState<{
    loading: boolean;
    success?: boolean;
    message?: string;
  }>({ loading: false });
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSettings(loadSettings());
      setTestState({ loading: false });
      setShowKey(false);
      panelRef.current?.focus();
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

  if (!isOpen) return null;

  const isGemini = settings.provider === 'gemini';
  const currentKey = isGemini ? settings.geminiKey || '' : settings.openaiKey || '';
  const currentModel = isGemini
    ? settings.geminiModel || 'gemini-3.6-flash'
    : settings.openaiModel || 'gpt-4o-mini';

  const handleProviderChange = (provider: AIProvider) => {
    setSettings((prev) => ({ ...prev, provider }));
    setTestState({ loading: false });
  };

  const handleCharacterChange = (character: AvatarCharacter) => {
    setSettings((prev) => ({ ...prev, character }));
  };

  const handleKeyChange = (val: string) => {
    setSettings((prev) =>
      isGemini ? { ...prev, geminiKey: val } : { ...prev, openaiKey: val }
    );
  };

  const handleModelChange = (val: string) => {
    setSettings((prev) =>
      isGemini ? { ...prev, geminiModel: val } : { ...prev, openaiModel: val }
    );
  };

  const handleTestConnection = async () => {
    setTestState({ loading: true });
    const res = await testConnection(settings, language);
    setTestState({
      loading: false,
      success: res.success,
      message: res.message,
    });
  };

  const handleSave = () => {
    saveSettings(settings);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="reveal flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-2xl bg-white focus:outline-none sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-3">
          <div>
            <h2 id="settings-title" className="text-xl font-semibold">
              {text.title}
            </h2>
            <p className="text-[0.9375rem] text-soft">
              {text.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={text.closeDialog}
            className="icon-btn -mt-1.5 -mr-3 text-soft hover:bg-wash hover:text-ink"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-6 pt-2 pb-6">
          <div role="group" aria-labelledby="companion-label">
            <p id="companion-label" className="mb-2 font-medium">
              {text.companion}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {CHARACTERS.map((id) => {
                const isCurrent = (settings.character ?? 'robot') === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isCurrent}
                    onClick={() => handleCharacterChange(id)}
                    className={`flex flex-col items-center overflow-hidden rounded-xl border-2 pt-3 transition-colors duration-150 ${
                      isCurrent ? 'border-day bg-shell' : 'border-transparent bg-wash hover:bg-tint'
                    }`}
                  >
                    <Mascot character={id} className="h-14 w-auto" />
                    <span className="w-full bg-white py-2 text-[0.9375rem] font-medium">
                      {text.characters[id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div role="group" aria-labelledby="provider-label">
            <p id="provider-label" className="mb-2 font-medium">
              {text.provider}
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-wash p-1">
              {PROVIDERS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={settings.provider === id}
                  onClick={() => handleProviderChange(id)}
                  className="min-h-11 rounded-lg px-3 text-soft transition-colors duration-150 hover:text-ink aria-pressed:bg-day aria-pressed:font-medium aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="api-key" className="font-medium">
                {text.keyLabel(isGemini ? 'Gemini' : 'OpenAI')}
              </label>
              <a
                href={
                  isGemini
                    ? 'https://aistudio.google.com/app/apikey'
                    : 'https://platform.openai.com/api-keys'
                }
                target="_blank"
                rel="noreferrer"
                className="text-[0.9375rem] text-day underline underline-offset-4"
              >
                {text.getKey}
              </a>
            </div>
            <div className="relative">
              <input
                id="api-key"
                type={showKey ? 'text' : 'password'}
                autoComplete="off"
                placeholder={text.keyPlaceholder(isGemini ? 'AIza...' : 'sk-...')}
                value={currentKey}
                onChange={(e) => handleKeyChange(e.target.value)}
                className="field pr-12"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={text.toggleKey}
                aria-pressed={showKey}
                className="icon-btn absolute top-0 right-0 text-soft hover:text-ink"
              >
                <Icon name={showKey ? 'eyeOff' : 'eye'} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testState.loading}
              className="btn-quiet mt-1 -ml-3 px-3 text-day"
            >
              {testState.loading ? text.testing : text.test}
            </button>
            {testState.message && (
              <p
                role="status"
                className={`mt-1 flex items-start gap-2 rounded-lg px-3 py-2.5 text-[0.9375rem] ${
                  testState.success ? 'bg-ok-tint text-ok' : 'bg-late-tint text-late'
                }`}
              >
                <Icon name={testState.success ? 'check' : 'alert'} className="mt-px h-5 w-5" />
                <span className="min-w-0 wrap-anywhere">{testState.message}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ai-model" className="mb-2 block font-medium">
              {text.model}
            </label>
            <select
              id="ai-model"
              value={currentModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="field"
            >
              {isGemini ? (
                <>
                  <option value="gemini-3.6-flash">gemini-3.6-flash ({text.recommended})</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                </>
              ) : (
                <>
                  <option value="gpt-4o-mini">gpt-4o-mini ({text.recommended})</option>
                  <option value="gpt-4o">gpt-4o</option>
                  <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
                </>
              )}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">{text.readAloud}</span>
            <button
              type="button"
              aria-label={text.toggleVoice}
              aria-pressed={!settings.voiceMuted}
              onClick={() => setSettings((prev) => ({ ...prev, voiceMuted: !(prev.voiceMuted ?? false) }))}
              className="group flex h-11 items-center rounded-lg"
            >
              <span className="flex h-7 w-12 items-center rounded-full bg-field p-0.5 transition-colors duration-150 group-aria-pressed:bg-day">
                <span className="h-6 w-6 rounded-full bg-white transition-transform duration-150 group-aria-pressed:translate-x-5" />
              </span>
            </button>
          </div>

          <div>
            <label htmlFor="voice-language" className="mb-2 block font-medium">
              {text.voiceLanguage}
            </label>
            <select
              id="voice-language"
              value={settings.speechLanguage || 'th-TH'}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  speechLanguage: e.target.value as SpeechLanguage,
                }))
              }
              className="field"
            >
              <option value="th-TH">{text.thai}</option>
              <option value="en-US">{text.english}</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={onClose} className="btn-quiet">
            {t.cancel}
          </button>
          <button type="button" onClick={handleSave} className="btn-primary">
            {text.saveSettings}
          </button>
        </div>
      </div>
    </div>
  );
};
