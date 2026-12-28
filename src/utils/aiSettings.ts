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

/**
 * Models offered in Settings; the first of each list is the default.
 * Checked against the providers' documentation on 2026-12-28. OpenAI's other current
 * models need the Responses API to call functions, and this app uses Chat Completions.
 */
export const MODELS: Record<AIProvider, string[]> = {
  gemini: ['gemini-3.6-flash', 'gemini-helium', 'gemini-3.5-flash-lite'],
  openai: ['gpt-6-luna'],
};

/** Google's own replacement, which keeps the price close to what was chosen. */
const REPLACED_BY: Record<string, string> = { 'gemini-2.5-flash': 'gemini-3.5-flash-lite' };

/** Moves a saved model that is no longer offered to one that is. */
function currentModel(provider: AIProvider, saved: unknown): string {
  const id = String(saved ?? '').replace(/^models\//, '');
  const model = REPLACED_BY[id] ?? id;
  return MODELS[provider].includes(model) ? model : MODELS[provider][0];
}

export const DEFAULT_SETTINGS: AISettings = {
  provider: 'gemini',
  geminiKey: '',
  geminiModel: MODELS.gemini[0],
  openaiKey: '',
  openaiModel: MODELS.openai[0],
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
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        geminiModel: currentModel('gemini', parsed.geminiModel),
        openaiModel: currentModel('openai', parsed.openaiModel),
      };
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
      const model = settings.geminiModel || MODELS.gemini[0];
      await requestJson(
        'Gemini',
        language,
        `https://generativelanguage.googleapis.com/v1beta/models/${model}?key=${encodeURIComponent(key)}`
      );
      return { success: true, message: text.connected('Gemini') };
    }
    const model = settings.openaiModel || MODELS.openai[0];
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
