// What the user sees when the model, the price lookup or the Puter script does not behave.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import AnalysisDisplay from '../src/app/components/AnalysisDisplay';
import RootLayout from '../src/app/layout';
import Home from '../src/app/page';
import { analyzeWith } from '../src/app/services/analyze';
import { PROVIDERS } from '../src/app/services/providers';
import { Stock, StockType } from '../src/app/types';

// The layout's styles need the Next.js build; these tests do not.
vi.mock('@fontsource-variable/inter', () => ({}));
vi.mock('@fontsource-variable/space-grotesk', () => ({}));
vi.mock('../src/app/globals.css', () => ({}));

const stock = (ticker: string): Stock => ({ id: ticker, ticker, quantity: 2, price: 100, date: '2026-01-02', type: StockType.Buy });
const reply = { analysis: 'the answer', insights: ['one insight'], recommendations: ['one action'] };
const JSON_REPLY = JSON.stringify(reply);
const FENCED = `\`\`\`json\n${JSON_REPLY}\n\`\`\``;
const chat = vi.fn();
const puter = { service: 'puter', apiKey: '' } as const;

const open = (...stocks: Stock[]) => {
  localStorage.setItem('aimystocks-stocks', JSON.stringify(stocks));
  render(<Provider store={createStore()}><Home /></Provider>);
};
const button = () => screen.getByRole('button', { name: /analyze portfolio/i }) as HTMLButtonElement;

beforeEach(() => {
  localStorage.clear();
  chat.mockReset().mockResolvedValue({ message: { content: JSON_REPLY } });
  window.puter = { ai: { chat } };
  vi.spyOn(axios, 'get').mockResolvedValue({ data: { c: 200, d: 1, dp: 0.5, h: 201, l: 199, o: 199, pc: 199 } });
  vi.spyOn(axios, 'post').mockResolvedValue({ data: { choices: [{ message: { content: FENCED } }] } });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

test('Puter: both answer formats are read', async () => {
  expect(await analyzeWith([stock('AAPL')], puter)).toEqual(reply);
  chat.mockResolvedValue({ success: true, result: { message: { content: JSON_REPLY } } });
  expect(await analyzeWith([stock('AAPL')], puter)).toEqual(reply);
});

test('an answer that is plain text is still shown', async () => {
  chat.mockResolvedValue({ message: { content: 'just words' } });
  expect((await analyzeWith([stock('AAPL')], puter)).analysis).toBe('just words');
  vi.mocked(axios.post).mockResolvedValue({ data: { choices: [{ message: { content: 'just words' } }] } });
  expect((await analyzeWith([stock('AAPL')], { service: 'grok', apiKey: 'k' })).analysis).toBe('just words');
});

test('a provider with the user\'s key: JSON in a code fence is read, and an empty answer is an error', async () => {
  expect(await analyzeWith([stock('AAPL')], { service: 'grok', apiKey: 'k' })).toMatchObject(reply);
  vi.mocked(axios.post).mockResolvedValue({ data: { choices: [] } });
  expect((await analyzeWith([stock('AAPL')], { service: 'grok', apiKey: 'k' })).error).toMatch(/returned no answer/i);
});

test('one failed or unknown price does not stop the analysis, and the other prices are sent', async () => {
  vi.mocked(axios.get).mockImplementation(async (url) => {
    if (url.includes('DOWN')) throw new Error('502');
    return { data: { c: url.includes('NOPE') ? 0 : 4321 } };
  });
  expect((await analyzeWith([stock('DOWN'), stock('NOPE'), stock('AAPL')], puter)).analysis).toBe('the answer');
  const sent = String(chat.mock.calls[0][0]);
  const market = sent.slice(sent.indexOf('LATEST MARKET DATA (as of'));
  expect(market.match(/"symbol": "\w+"/g)).toEqual(['"symbol": "AAPL"']);
  expect(market).toContain('4321');
});

test('the language and the extra context reach the model', async () => {
  localStorage.setItem('aimystocks-language', JSON.stringify('Korean'));
  open(stock('AAPL'));
  fireEvent.change(screen.getByLabelText(/additional context/i), { target: { value: 'only dividends' } });
  fireEvent.click(button());
  await screen.findByText('the answer');
  expect(chat.mock.calls[0][0]).toContain('entire response in Korean');
  expect(chat.mock.calls[0][0]).toContain('only dividends');
});

test('an empty portfolio asks no model', async () => {
  open();
  fireEvent.click(button());
  await screen.findByText(/no stocks in portfolio/i);
  expect(chat).not.toHaveBeenCalled();
});

test('the button is locked while an analysis runs, and a Puter failure is shown and unlocks it', async () => {
  let fail!: (e: Error) => void;
  chat.mockImplementation(() => new Promise((_, reject) => { fail = reject; }));
  open(stock('AAPL'));
  fireEvent.click(button());
  expect(button().disabled).toBe(true);
  expect(button().querySelector('.animate-spin')).toBeTruthy();
  await waitFor(() => expect(chat).toHaveBeenCalledTimes(1));
  fail(new Error('usage limit reached'));
  expect((await screen.findByRole('alert')).textContent).toBe('Puter error: usage limit reached');
  expect(button().disabled).toBe(false);
});

test('a saved provider that no longer exists falls back to Puter', async () => {
  localStorage.setItem('aimystocks-provider', JSON.stringify('retired-ai'));
  open(stock('AAPL'));
  expect((screen.getByRole('radio', { name: /puter/i }) as HTMLInputElement).checked).toBe(true);
  fireEvent.click(button());
  await screen.findByText('the answer');
});

test('a Puter script that loads late is waited for', async () => {
  Reflect.deleteProperty(window, 'puter');
  const answer = analyzeWith([stock('AAPL')], puter);
  // later than the 200 ms price lookup, so only the wait itself can make this pass
  setTimeout(() => { window.puter = { ai: { chat } }; }, 600);
  expect((await answer).analysis).toBe('the answer');
});

test('every page loads the Puter script the default provider needs', () => {
  expect(renderToStaticMarkup(<RootLayout>page</RootLayout>)).toContain('src="https://js.puter.com/v2/"');
});

test('markdown headings and lists in an answer become headings and lists', () => {
  render(<AnalysisDisplay result={{ analysis: '## Risks\n- too much tech\n- no bonds' }} provider={PROVIDERS[0]} />);
  expect(screen.getByRole('heading', { name: 'Risks' })).toBeTruthy();
  expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['•too much tech', '•no bonds']);
});

// KNOWN BUGS. Each test states the right behaviour and fails today. Drop `.fails` with the fix.

test.fails('BUG: a blocked Puter script ends in an error within a minute, not an endless spinner', async () => {
  vi.useFakeTimers();
  Reflect.deleteProperty(window, 'puter');
  const done = vi.fn();
  void analyzeWith([stock('AAPL')], puter).then(done);
  await vi.advanceTimersByTimeAsync(60_000);
  const calls = done.mock.calls.length;
  window.puter = { ai: { chat } }; // lets the polling stop
  await vi.advanceTimersByTimeAsync(1_000);
  expect(calls).toBe(1);
});

test.fails('BUG: Puter JSON in a code fence is read, not shown raw', async () => {
  chat.mockResolvedValue({ message: { content: FENCED } });
  expect((await analyzeWith([stock('AAPL')], puter)).analysis).toBe('the answer');
});

test.fails('BUG: insights sent as one string do not crash the page', async () => {
  chat.mockResolvedValue({ message: { content: JSON.stringify({ ...reply, insights: 'one insight' }) } });
  const result = await analyzeWith([stock('AAPL')], puter);
  render(<AnalysisDisplay result={result} provider={PROVIDERS[0]} />);
  expect(screen.getByText('the answer')).toBeTruthy();
});
