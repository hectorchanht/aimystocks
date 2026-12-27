import { AIConfig } from '../types';

export type ProviderId = AIConfig['service'];

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  /** Model the request names. Puter picks its own. */
  model?: string;
  /** Page where the user makes a key. No keyUrl = no key needed. */
  keyUrl?: string;
}

// Model names checked against each provider's own model list on 2026-12-27.
export const PROVIDERS: ProviderInfo[] = [
  { id: 'puter', label: 'Puter' },
  { id: 'gemini', label: 'Gemini', model: 'gemini-helium', keyUrl: 'https://aistudio.google.com/apikey' },
  { id: 'grok', label: 'Grok', model: 'grok-4.7', keyUrl: 'https://console.x.ai' },
  { id: 'chatgpt', label: 'ChatGPT', model: 'gpt-6-luna', keyUrl: 'https://platform.openai.com/api-keys' },
];

/** The saved pick, or the default when the saved value is not one we know. */
export const providerOf = (id: string): ProviderInfo => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
