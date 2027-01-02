// The models the user can pick come from the provider, and a failure shows the provider's own words (conv-697).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import axios from 'axios';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '../src/app/page';

const KEY = 'test-key-123';
const list = (...ids: string[]) => new Response(JSON.stringify({ data: ids.map((id) => ({ id })) }));
const refuse = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const reply = JSON.stringify({ analysis: 'the answer', insights: [], recommendations: [] });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('aimystocks-stocks', JSON.stringify([
    { id: '1', ticker: 'AAPL', quantity: 2, price: 100, date: '2026-01-02', type: 'buy' },
  ]));
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(axios, 'get').mockResolvedValue({ data: { c: 200, d: 1, dp: 0.5, h: 201, l: 199, o: 199, pc: 199 } });
  vi.spyOn(axios, 'post').mockImplementation(async (url) => ({
    data: String(url).includes('googleapis')
      ? { candidates: [{ content: { parts: [{ text: reply }] } }] }
      : { choices: [{ message: { content: reply } }] },
  }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const open = (provider: RegExp, key = KEY) => {
  render(<Provider store={createStore()}><Home /></Provider>);
  fireEvent.click(screen.getByRole('radio', { name: provider }));
  if (key) fireEvent.change(screen.getByLabelText(/^\w+ API Key$/), { target: { value: key } });
};
const picker = () => screen.getByLabelText(/^\w+ Model$/) as HTMLSelectElement;
const options = () => within(picker()).getAllByRole('option').map((o) => o.textContent);
const settled = () => waitFor(() => expect(picker().getAttribute('aria-busy')).toBe('false'), { timeout: 3000 });

test.each([
  ['gemini', /gemini/i, 'generativelanguage.googleapis.com', 'gemini-helium', 'models/'],
  ['grok', /grok/i, 'api.x.ai', 'grok-4.7', ''],
  ['chatgpt', /chatgpt/i, 'api.openai.com', 'gpt-6-luna', ''],
])('%s: the picker follows what the provider lists, and today\'s default stays picked', async (_id, name, host, preset, prefix) => {
  fetchMock.mockImplementation(async () => list(`${prefix}${preset}`, `${prefix}old-model`));
  open(name);
  await settled();
  expect(options()).toEqual([preset, 'old-model']);
  expect(picker().value).toBe(preset);
  const [url, init] = fetchMock.mock.calls[0];
  expect(new URL(url).host).toBe(host);
  expect(url).not.toContain(KEY);
  expect((init?.headers as Record<string, string>).authorization).toBe(`Bearer ${KEY}`);

  // the provider adds one model and removes another
  cleanup();
  fetchMock.mockImplementation(async () => list(`${prefix}${preset}`, `${prefix}just-added`));
  open(name);
  await settled();
  expect(options()).toEqual([preset, 'just-added']);
});

test('the picked model is the one asked, named on the answer and remembered', async () => {
  fetchMock.mockImplementation(async () => list('models/gemini-helium', 'models/just-added'));
  open(/gemini/i);
  await settled();
  fireEvent.change(picker(), { target: { value: 'just-added' } });
  fireEvent.click(screen.getByRole('button', { name: /analyze portfolio/i }));
  await screen.findByText('Answered by Gemini (just-added)');
  expect(String(vi.mocked(axios.post).mock.calls[0][0])).toContain('/models/just-added:generateContent');

  // an answer keeps its model when another one is picked later
  fireEvent.change(picker(), { target: { value: 'gemini-helium' } });
  expect(screen.getByText('Answered by Gemini (just-added)')).toBeTruthy();
  expect(JSON.parse(localStorage.getItem('aimystocks-models')!)).toEqual({ gemini: 'gemini-helium' });
});

test('a refused key shows the provider\'s own words, never the key, and can be retried', async () => {
  fetchMock.mockImplementation(async () => refuse(400, { error: `Incorrect API key provided: ${KEY}.` }));
  open(/grok/i);
  const alert = await screen.findByRole('alert', {}, { timeout: 3000 });
  expect(alert.textContent).toContain('Incorrect API key provided: [key]. (HTTP 400)');
  expect(document.body.textContent).not.toContain(KEY);
  expect(options()).toEqual(['grok-4.7']);

  fetchMock.mockImplementation(async () => list('grok-4.7', 'grok-new'));
  fireEvent.click(screen.getByRole('button', { name: /try again/i }));
  await settled();
  expect(options()).toEqual(['grok-4.7', 'grok-new']);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a picked model the provider dropped is named, not swapped in silence', async () => {
  localStorage.setItem('aimystocks-models', JSON.stringify({ chatgpt: 'gone-model' }));
  fetchMock.mockImplementation(async () => list('gpt-6-luna'));
  open(/chatgpt/i);
  await settled();
  expect(picker().value).toBe('gone-model');
  expect(screen.getByRole('alert').textContent).toContain('does not list gone-model');
});

test('a spinner shows while the list loads, and no list is asked for without a key', async () => {
  open(/grok/i, '');
  expect(screen.queryByLabelText(/^\w+ Model$/)).toBeNull();
  let answer!: (r: Response) => void;
  fetchMock.mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
  fireEvent.change(screen.getByLabelText(/^\w+ API Key$/), { target: { value: KEY } });
  expect(picker().closest('.dc-field')!.parentElement!.querySelector('.dc-spinner')).toBeTruthy();
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), { timeout: 3000 });
  answer(list('grok-4.7'));
  await settled();
  expect(picker().closest('.dc-field')!.parentElement!.querySelector('.dc-spinner')).toBeNull();
});

test('a slow answer for one provider never shows under another', async () => {
  const answers: Record<string, (r: Response) => void> = {};
  fetchMock.mockImplementation((url) => new Promise((resolve) => { answers[new URL(url).host] = resolve; }));
  open(/grok/i);
  await waitFor(() => expect(answers['api.x.ai']).toBeTruthy(), { timeout: 3000 });
  fireEvent.click(screen.getByRole('radio', { name: /chatgpt/i }));
  fireEvent.change(screen.getByLabelText(/^\w+ API Key$/), { target: { value: KEY } });
  await waitFor(() => expect(answers['api.openai.com']).toBeTruthy(), { timeout: 3000 });
  answers['api.x.ai'](list('grok-4.7', 'grok-only'));
  answers['api.openai.com'](list('gpt-6-luna'));
  await settled();
  expect(options()).toEqual(['gpt-6-luna']);
});
