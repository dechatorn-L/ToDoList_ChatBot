import { Language, MESSAGES } from '../i18n/messages';
import { requestJson } from './apiError';

export type AIProvider = 'gemini' | 'openai';

export type AvatarCharacter = 'robot' | 'cat' | 'dog';

export type SpeechLanguage = 'th-TH' | 'en-US';

export interface AISettings {
  provider: AIProvider;
  geminiKey?: string;
  geminiModel?: string;
  openaiKey?: string;
  openaiModel?: string;
  character?: AvatarCharacter;
  voiceMuted?: boolean;
  speechLanguage?: SpeechLanguage;
}

export const DEFAULT_SETTINGS: AISettings = {
  provider: 'gemini',
  geminiKey: '',
  geminiModel: 'gemini-3.6-flash',
  openaiKey: '',
  openaiModel: 'gpt-4o-mini',
  character: 'robot',
  voiceMuted: false,
  speechLanguage: 'th-TH',
};

const STORAGE_KEY = 'todolist_ai_settings';

export function loadSettings(): AISettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Automatically migrate deprecated gemini-2.0-flash to gemini-3.6-flash
      if (
        parsed.geminiModel === 'gemini-2.0-flash' ||
        parsed.geminiModel === 'models/gemini-2.0-flash'
      ) {
        parsed.geminiModel = 'gemini-3.6-flash';
      }
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // fallback to defaults on corrupt storage
  }
  return DEFAULT_SETTINGS;
}

export function hasSavedSettings(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function saveSettings(settings: AISettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage is unavailable; the settings still apply until the page is closed.
  }
}

export async function testConnection(
  settings: AISettings,
  language: Language = 'en'
): Promise<{ success: boolean; message: string }> {
  const text = MESSAGES[language].settingsPanel;
  const isGemini = settings.provider === 'gemini';
  const key = (isGemini ? settings.geminiKey : settings.openaiKey)?.trim();

  if (!key) {
    return { success: false, message: text.keyRequired };
  }

  try {
    if (isGemini) {
      const model = settings.geminiModel || 'gemini-3.6-flash';
      await requestJson(
        'Gemini',
        language,
        `https://generativelanguage.googleapis.com/v1beta/models/${model}?key=${encodeURIComponent(key)}`
      );
      return { success: true, message: text.connected('Gemini') };
    }
    const model = settings.openaiModel || 'gpt-4o-mini';
    await requestJson('OpenAI', language, `https://api.openai.com/v1/models/${model}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    return { success: true, message: text.connected('OpenAI') };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : MESSAGES[language].ai.failed,
    };
  }
}
