export enum StockType {
  Buy = 'buy',
  Sell = 'sell',
}

export interface Stock {
  id: string;
  ticker: string;
  quantity: number;
  price: number;
  date: string; // ISO date string
  type: StockType;
}

export interface Portfolio {
  stocks: Stock[];
}

export interface AIConfig {
  service: 'puter' | 'gemini' | 'grok' | 'chatgpt';
  apiKey: string;
  model?: string; // The model the user picked; the provider's default when absent
  customPrompt?: string; // New: for additional context
  language?: string; // New: for analysis language
}

export interface AnalysisResult {
  analysis: string;
  insights?: string[];
  recommendations?: string[];
  error?: string;
  model?: string; // The model that was asked
}
