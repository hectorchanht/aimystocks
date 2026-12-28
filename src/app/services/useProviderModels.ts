import { useEffect, useState } from 'react';
import { listModels, type ProviderModel } from '@dawn-studio/ai-cache';
import { ProviderInfo } from './providers';

interface Answer {
  models: ProviderModel[];
  /** The provider's own words when the list could not be read. The key is already cut out. */
  error: string;
}

export interface ProviderModels extends Answer {
  loading: boolean;
  retry: () => void;
}

const NONE: Answer = { models: [], error: '' };
const TYPING_PAUSE_MS = 500;

/**
 * The models the provider offers now, asked from the browser with the user's own key.
 * An answer counts only for the provider and key it was asked with, so one never shows as another's.
 */
export const useProviderModels = ({ listAs }: ProviderInfo, apiKey: string): ProviderModels => {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer & { question: string }>({ ...NONE, question: '' });
  const question = listAs && apiKey ? JSON.stringify([listAs, apiKey, attempt]) : '';

  useEffect(() => {
    if (!question || !listAs) return;
    let stale = false;
    const timer = setTimeout(async () => {
      let next: Answer;
      try {
        const models = await listModels(listAs, { apiKey });
        // Gemini lists "models/<name>"; its own API and our defaults use the bare name.
        next = { models: models.map((m) => ({ ...m, id: m.id.replace(/^models\//, '') })), error: '' };
      } catch (error) {
        next = { models: [], error: error instanceof Error ? error.message : String(error) };
      }
      if (!stale) setAnswer({ ...next, question });
    }, TYPING_PAUSE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [question, listAs, apiKey]);

  const current = answer.question === question ? answer : NONE;
  return {
    models: current.models,
    error: current.error,
    loading: question !== '' && answer.question !== question,
    retry: () => setAttempt((n) => n + 1),
  };
};
