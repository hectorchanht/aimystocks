'use client';

import React from 'react';
import { ProviderInfo } from '../services/providers';
import { ProviderModels } from '../services/useProviderModels';

interface Props {
  provider: ProviderInfo;
  list: ProviderModels;
  model: string;
  onPick: (model: string) => void;
  disabled: boolean;
}

/** The provider's live models. The model in use stays selected while the list loads, fails, or no longer has it. */
const ModelPicker: React.FC<Props> = ({ provider, list, model, onPick, disabled }) => {
  const listed = list.models.some((m) => m.id === model);
  const dropped = list.models.length > 0 && !listed;

  return (
    <div className="w-full mb-4">
      <label htmlFor="model" className="text-sm font-medium mb-2 block">{provider.label} Model</label>
      <div className="relative">
        <select
          id="model"
          value={model}
          onChange={(e) => onPick(e.target.value)}
          disabled={disabled}
          aria-busy={list.loading}
          aria-describedby="modelStatus"
          className="w-full min-w-0 p-2 pr-9 border rounded truncate"
        >
          {!listed && <option value={model}>{model}</option>}
          {list.models.map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}
        </select>
        {list.loading && (
          <span className="absolute inset-y-0 right-6 flex items-center pointer-events-none">
            <svg className="animate-spin motion-reduce:animate-none h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </span>
        )}
      </div>
      <div id="modelStatus" className="mt-1 min-h-4 text-xs break-words">
        {list.loading && <span role="status" className="sr-only">Loading {provider.label} models</span>}
        {list.error && (
          <p role="alert" className="text-red-600 dark:text-red-400">
            Could not load the models from {provider.label}: {list.error}{' '}
            <button type="button" onClick={list.retry} disabled={disabled} className="py-1 underline underline-offset-2">Try again</button>
          </p>
        )}
        {dropped && (
          <p role="alert" className="text-red-600 dark:text-red-400">
            {provider.label} does not list {model} for this key. Pick another model.
          </p>
        )}
        {listed && <p role="status" className="opacity-80">{list.models.length} models, listed live by {provider.label}</p>}
      </div>
    </div>
  );
};

export default ModelPicker;
