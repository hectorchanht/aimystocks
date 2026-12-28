import axios from 'axios';
import { AIConfig, AnalysisResult, Stock } from '../types';
import { providerOf } from './providers';
import { fetchMarketData, MarketData } from './puterAIService';

const getSystemPrompt = (language: string) => `You are a senior financial analyst who reviews stock portfolios for private investors.

# Output
Return one JSON object with these fields, all text in ${language}:
- "analysis": markdown, up to 500 words, with the sections ## Summary, ## Performance Metrics, ## Trends, ## Risks
- "insights": three short strings, each one finding about this portfolio
- "recommendations": three short strings, each one action (buy, sell or hold) with its reason

Example of the shape:
{"analysis": "## Summary\\n...", "insights": ["...", "...", "..."], "recommendations": ["...", "...", "..."]}

# How to work
Value each holding at its current price from <market_data> and compare it with the purchase price in <portfolio>.
When a ticker has no entry in <market_data>, say that its current price is unavailable and use only its purchase data, so every price in the answer comes from the data given.
Follow the user's own request in <user_request> when there is one, within the output format above.`;

const getUserPrompt = (stocks: Stock[], marketData: MarketData[], customPrompt: string = '') => [
  `Date: ${new Date().toISOString().slice(0, 10)}`,
  `<portfolio>\n${JSON.stringify(stocks, null, 2)}\n</portfolio>`,
  `<market_data>\n${JSON.stringify(marketData, null, 2)}\n</market_data>`,
  customPrompt && `<user_request>\n${customPrompt}\n</user_request>`,
].filter(Boolean).join('\n\n');

// Helper function to parse AI response and extract structured data
const parseAIResponse = (rawResponse: string): AnalysisResult => {
  try {
    // Try to extract JSON from markdown code blocks if present
    const jsonMatch = rawResponse.match(/```json\s*([\s\S]*?)\s*```/) || rawResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      return {
        analysis: parsed.analysis || rawResponse,
        insights: parsed.insights || [],
        recommendations: parsed.recommendations || []
      };
    }
  } catch {
    console.warn('Failed to parse structured response, using raw text');
  }
  
  // Fallback: return raw response as analysis
  return {
    analysis: rawResponse,
    insights: [],
    recommendations: []
  };
};

// Error text from the provider. The key is cut out: some providers repeat it in the message.
const errorText = (error: unknown, apiKey: string): string => {
  const data = axios.isAxiosError(error) || (error && typeof error === 'object' && 'response' in error)
    ? (error as { response?: { data?: { error?: string | { message?: string } } } }).response?.data?.error
    : undefined;
  const message = (typeof data === 'string' ? data : data?.message)
    || (error instanceof Error && error.message)
    || 'Failed to analyze. Check the API key.';
  return apiKey ? message.split(apiKey).join('[key]') : message;
};

// The browser calls the provider directly. The key travels in a header, never in a URL, and never to our server.
const analyzePortfolio = async (stocks: Stock[], config: AIConfig): Promise<AnalysisResult> => {
  if (stocks.length === 0) {
    return { analysis: 'No stocks in portfolio. Add some to analyze!', error: '' };
  }

  const { service, apiKey } = config;
  const model = config.model || providerOf(service).model;
  const bearer = { headers: { Authorization: `Bearer ${apiKey}` } };

  try {
    const marketData = await fetchMarketData(stocks.map((stock) => stock.ticker));
    const systemPrompt = getSystemPrompt(config.language || 'English');
    const userPrompt = getUserPrompt(stocks, marketData, config.customPrompt);
    const chatBody = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' }
    };

    let text: string | undefined;
    switch (service) {
      case 'gemini': {
        const { data } = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          },
          { headers: { 'x-goog-api-key': apiKey } }
        );
        text = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? '').join('');
        break;
      }

      case 'grok':
        text = (await axios.post('https://api.x.ai/v1/chat/completions', chatBody, bearer)).data.choices?.[0]?.message?.content;
        break;

      case 'chatgpt':
        text = (await axios.post('https://api.openai.com/v1/chat/completions', chatBody, bearer)).data.choices?.[0]?.message?.content;
        break;

      default:
        throw new Error('Unsupported AI service');
    }
    if (!text) throw new Error(`${providerOf(service).label} returned no answer. Try again.`);
    return { ...parseAIResponse(text), model };
  } catch (error: unknown) {
    const message = errorText(error, apiKey);
    // The error object holds the request headers, so only the message is logged.
    console.error(`AI analysis failed (${service}): ${message}`);
    return { analysis: '', error: message };
  }
};

export { analyzePortfolio };
