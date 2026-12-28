import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '../src/app/page';

const KEY = 'test-key-123';
const chat = vi.fn();
const answer = (text: string) => JSON.stringify({ analysis: text, insights: [], recommendations: [] });

// The provider hosts answer in their own shape, so a call to the wrong one cannot produce the expected text.
const post = vi.spyOn(axios, 'post');
const get = vi.spyOn(axios, 'get');

const open = () => render(<Provider store={createStore()}><Home /></Provider>);
const pick = (name: RegExp) => fireEvent.click(screen.getByRole('radio', { name }));
const analyze = () => fireEvent.click(screen.getByRole('button', { name: /analyze portfolio/i }));
const typeKey = (label: RegExp) => fireEvent.change(screen.getByLabelText(label), { target: { value: KEY } });

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"data":[]}')));
  localStorage.setItem('aimystocks-stocks', JSON.stringify([
    { id: '1', ticker: 'AAPL', quantity: 2, price: 100, date: '2026-01-02', type: 'buy' },
  ]));
  chat.mockReset().mockResolvedValue({ message: { content: answer('from puter') } });
  window.puter = { ai: { chat } };
  get.mockReset().mockResolvedValue({ data: { c: 200, d: 1, dp: 0.5, h: 201, l: 199, o: 199, pc: 199 } });
  post.mockReset().mockImplementation(async (url) => ({
    data: String(url).includes('googleapis')
      ? { candidates: [{ content: { parts: [{ text: answer('from gemini') }] } }] }
      : { choices: [{ message: { content: answer(String(url).includes('x.ai') ? 'from grok' : 'from chatgpt') } }] },
  }));
});
afterEach(cleanup);

test('Puter is the default and needs no key', async () => {
  open();
  analyze();
  await screen.findByText('from puter');
  expect(chat).toHaveBeenCalledTimes(1);
  expect(post).not.toHaveBeenCalled();
});

test.each([
  ['gemini', /gemini/i, 'generativelanguage.googleapis.com', 'x-goog-api-key', KEY],
  ['grok', /grok/i, 'api.x.ai', 'Authorization', `Bearer ${KEY}`],
  ['chatgpt', /chatgpt/i, 'api.openai.com', 'Authorization', `Bearer ${KEY}`],
])('picking %s calls that provider, with the key in a header only', async (id, name, host, header, value) => {
  open();
  pick(name);
  typeKey(/^\w+ API Key$/);
  analyze();
  await screen.findByText(`from ${id}`);

  expect(chat).not.toHaveBeenCalled();
  expect(post).toHaveBeenCalledTimes(1);
  const [url, body, config] = post.mock.calls[0];
  expect(new URL(String(url)).host).toBe(host);
  expect(config?.headers?.[header]).toBe(value);
  expect(String(url) + JSON.stringify(body)).not.toContain(KEY);
  expect(JSON.stringify(body)).toContain('currentPrice');
  // our own server only ever sees the quote lookup
  expect(JSON.stringify(get.mock.calls)).not.toContain(KEY);
});

test('each provider keeps its own answer', async () => {
  open();
  analyze();
  await screen.findByText('from puter');
  pick(/gemini/i);
  expect(screen.queryByText('from puter')).toBeNull();
  typeKey(/^\w+ API Key$/);
  analyze();
  await screen.findByText('from gemini');
  pick(/puter/i);
  await screen.findByText('from puter');
  expect(screen.queryByText('from gemini')).toBeNull();
});

test('a key typed for one provider is not sent to another', async () => {
  open();
  pick(/gemini/i);
  typeKey(/^\w+ API Key$/);
  pick(/grok/i);
  expect((screen.getByLabelText(/^\w+ API Key$/) as HTMLInputElement).value).toBe('');
  analyze();
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
});

test('a provider error is shown, and the key is not logged', async () => {
  const logged = (['log', 'warn', 'error'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}));
  post.mockReset().mockRejectedValue(Object.assign(new Error('Request failed'), {
    config: { headers: { Authorization: `Bearer ${KEY}` } },
    response: { status: 400, data: { error: `Incorrect API key provided: ${KEY}` } },
  }));
  open();
  pick(/grok/i);
  typeKey(/^\w+ API Key$/);
  analyze();
  const shown = await screen.findByText(/incorrect api key provided/i);
  expect(shown.textContent).not.toContain(KEY);
  const seen = logged.flatMap((s) => s.mock.calls).map((args) => args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')).join('\n');
  expect(seen).not.toContain(KEY);
  logged.forEach((s) => s.mockRestore());
});

test('HTML in an answer is shown as text, so it cannot read the saved keys', async () => {
  chat.mockResolvedValue({ message: { content: answer('<img src=x onerror=alert(1)> **ok**') } });
  const { container } = open();
  analyze();
  await waitFor(() => expect(container.querySelector('.analysis-content strong')?.textContent).toBe('ok'));
  expect(container.querySelector('.analysis-content img')).toBeNull();
});
