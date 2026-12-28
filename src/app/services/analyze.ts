import { lockScriptSync, warmScript, type ZhScript } from '@dawn-studio/zh-convert';
import { AIConfig, AnalysisResult, Stock } from '../types';
import { analyzePortfolio } from './aiService';
import { analyzePortfolioWithPuter } from './puterAIService';

const SCRIPTS: Record<string, ZhScript> = { 'Chinese (Traditional)': 'zh-Hant', 'Chinese (Simplified)': 'zh-Hans' };

/** Models mix the two Chinese scripts, so the answer is put into the one the user picked. */
const lockScript = async (result: AnalysisResult, language = ''): Promise<AnalysisResult> => {
  const script = SCRIPTS[language];
  if (!script) return result;
  await warmScript(script);
  const lock = (text: string) => text.split('\n').map((line) => lockScriptSync(line, script)).join('\n');
  return {
    ...result,
    analysis: lock(result.analysis),
    insights: result.insights?.map(lock),
    recommendations: result.recommendations?.map(lock),
  };
};

/** Send the portfolio to the provider the user picked. */
export const analyzeWith = async (stocks: Stock[], config: AIConfig): Promise<AnalysisResult> =>
  lockScript(
    await (config.service === 'puter' ? analyzePortfolioWithPuter(stocks, config) : analyzePortfolio(stocks, config)),
    config.language,
  );
