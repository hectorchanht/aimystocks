import type { ModelProvider } from '@dawn-studio/ai-cache';
import { AIConfig } from '../types';

export type ProviderId = AIConfig['service'];

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  /** Model used until the user picks another from the live list. Puter picks its own. */
  model?: string;
  /** This provider's name in `listModels`, which asks it for the models it offers now. */
  listAs?: ModelProvider;
  /** Page where the user makes a key. No keyUrl = no key needed. */
  keyUrl?: string;
}

// The default models only. What the user can pick comes live from the provider (useProviderModels.ts).
export const PROVIDERS: ProviderInfo[] = [
  { id: 'puter', label: 'Puter' },
  { id: 'gemini', label: 'Gemini', model: 'gemini-helium', listAs: 'gemini', keyUrl: 'https://aistudio.google.com/apikey' },
  { id: 'grok', label: 'Grok', model: 'grok-4.7', listAs: 'xai', keyUrl: 'https://console.x.ai' },
  { id: 'chatgpt', label: 'ChatGPT', model: 'gpt-6-luna', listAs: 'openai', keyUrl: 'https://platform.openai.com/api-keys' },
];

/** The saved pick, or the default when the saved value is not one we know. */
export const providerOf = (id: string): ProviderInfo => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
