'use client';

import React, { useState } from 'react';
import { Field, RadioGroup } from '@dawn-studio/components/react';
import { useAtom } from 'jotai';
import { PROVIDERS, providerOf } from '../services/providers';
import { useProviderModels } from '../services/useProviderModels';
import { AIConfig } from '../types';
import { apiKeysAtom, customPromptAtom, isAnalyzingAtom, languageAtom, modelsAtom, providerAtom } from '../store/atoms';
import ModelPicker from './ModelPicker';

interface Props {
  onAnalyze: (config: AIConfig) => void;
}

const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Italian',
  'Portuguese',
  'Chinese (Traditional)',
  'Chinese (Simplified)',
  'Japanese',
  'Korean',
  'Arabic',
  'Russian',
  'Hindi'
];

const AISelector: React.FC<Props> = ({ onAnalyze }) => {
  const [customPrompt, setCustomPrompt] = useAtom(customPromptAtom);
  const [language, setLanguage] = useAtom(languageAtom);
  const [picked, setPicked] = useAtom(providerAtom);
  const [apiKeys, setApiKeys] = useAtom(apiKeysAtom);
  const [models, setModels] = useAtom(modelsAtom);
  const [keyMissing, setKeyMissing] = useState(false);
  const [isAnalyzing] = useAtom(isAnalyzingAtom);

  const provider = providerOf(picked);
  const apiKey = provider.keyUrl ? (apiKeys[provider.id] ?? '').trim() : '';
  const model = models[provider.id] || provider.model;
  const list = useProviderModels(provider, apiKey);

  const handleAnalyze = () => {
    if (provider.keyUrl && !apiKey) {
      setKeyMissing(true);
      document.getElementById('apiKey')?.focus();
      return;
    }
    onAnalyze({ service: provider.id, apiKey, customPrompt, language, model });
  };

  return (
    <div className="ai-selector my-4 flex flex-col items-center max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4">AI Analysis</h2>

      <div className="w-full mb-4">
        <RadioGroup
          className="provider-cards"
          label="AI Provider"
          disabled={isAnalyzing}
          value={provider.id}
          onChange={(id) => { setPicked(providerOf(id).id); setKeyMissing(false); }}
          options={PROVIDERS.map((p) => ({
            value: p.id,
            label: p.label,
            description: p.keyUrl ? 'Your API key' : 'No key needed',
          }))}
        />
      </div>

      {provider.keyUrl && (
        <div className="w-full mb-4">
          <Field
            id="apiKey"
            label={`${provider.label} API Key`}
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={apiKeys[provider.id] ?? ''}
            onChange={(e) => { setApiKeys({ ...apiKeys, [provider.id]: e.target.value }); setKeyMissing(false); }}
            disabled={isAnalyzing}
            error={keyMissing ? `Enter your ${provider.label} API key to analyze with ${provider.label}.` : undefined}
            aria-describedby="apiKeyHelp"
          />
          <p id="apiKeyHelp" className="mt-1 text-xs opacity-80">
            Saved in this browser and sent only to {provider.label}. Uses {model}, billed to your account.{' '}
            <a href={provider.keyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Get a key</a>
          </p>
        </div>
      )}

      {apiKey && model && (
        <ModelPicker
          provider={provider}
          list={list}
          model={model}
          onPick={(id) => setModels({ ...models, [provider.id]: id })}
          disabled={isAnalyzing}
        />
      )}

      <div className="relative w-full mb-4">
        <svg className="absolute top-0 left-0 w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
        <Field
          as="select"
          id="language"
          className="language-field"
          label="Analysis Language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </Field>
      </div>

      <div className="w-full mb-4">
        <Field
          as="textarea"
          id="customPrompt"
          label="Additional Context (Optional)"
          placeholder="e.g., 'Focus on long-term growth' or 'Analyze risk factors'"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={isAnalyzing}
        aria-busy={isAnalyzing}
        className="relative overflow-hidden w-full p-3 rounded-lg font-medium flex items-center justify-center btn-primary gap-2 disabled:cursor-not-allowed"
      >
        {isAnalyzing ? (
          <svg className="animate-spin motion-reduce:animate-none h-5 w-5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        )}
        Analyze Portfolio
        {isAnalyzing && <span className="busy-bar" aria-hidden="true" />}
      </button>
    </div>
  );
};

export default AISelector;