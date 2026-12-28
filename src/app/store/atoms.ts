import { atomWithStorage } from 'jotai/utils';
import { ProviderId } from '../services/providers';
import { AnalysisResult, Stock } from '../types';

// Atom for stock list with localStorage persistence
export const stocksAtom = atomWithStorage<Stock[]>('aimystocks-stocks', []);

// Atom for additional context/custom prompt with localStorage persistence
export const customPromptAtom = atomWithStorage<string>('aimystocks-customprompt', '');

// Atom for Finnhub API key with localStorage persistence (optional for enhanced market data)
export const FINNHUB_API_KEYAtom = atomWithStorage<string>('aimystocks-finnhub', '');

// Atom for analysis language with localStorage persistence
export const languageAtom = atomWithStorage<string>('aimystocks-language', 'English');

// The AI provider the user picked
export const providerAtom = atomWithStorage<ProviderId>('aimystocks-provider', 'puter');

// The user's own API keys, one per provider. They stay in this browser.
export const apiKeysAtom = atomWithStorage<Partial<Record<ProviderId, string>>>('aimystocks-apikeys', {});

// The model picked per provider. No entry = that provider's default.
export const modelsAtom = atomWithStorage<Partial<Record<ProviderId, string>>>('aimystocks-models', {});

// The last answer, one store per provider so one never shows as another's.
// Puter keeps the original storage key: every answer saved before the picker came from Puter.
const answerAtom = (key: string) => atomWithStorage<AnalysisResult>(key, { analysis: '' });
export const resultAtoms: Record<ProviderId, ReturnType<typeof answerAtom>> = {
  puter: answerAtom('aimystocks-result'),
  gemini: answerAtom('aimystocks-result-gemini'),
  grok: answerAtom('aimystocks-result-grok'),
  chatgpt: answerAtom('aimystocks-result-chatgpt'),
};

// Atom for loading state (not persisted)
import { atom } from 'jotai';
export const isAnalyzingAtom = atom<boolean>(false);