import { AIConfig, AnalysisResult, Stock } from '../types';
import { analyzePortfolio } from './aiService';
import { analyzePortfolioWithPuter } from './puterAIService';

/** Send the portfolio to the provider the user picked. */
export const analyzeWith = (stocks: Stock[], config: AIConfig): Promise<AnalysisResult> =>
  config.service === 'puter' ? analyzePortfolioWithPuter(stocks, config) : analyzePortfolio(stocks, config);
