// The answer is shown in the Chinese script the user picked, whatever the model wrote (conv-690).
import { findScriptLeaks } from '@dawn-studio/zh-convert';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '../src/app/page';

const RAW = { analysis: '这个组合风险很高', insights: ['头发都白了'], recommendations: ['建议减仓 AAPL'] };
const reply = JSON.stringify(RAW);

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"data":[]}')));
  localStorage.setItem('aimystocks-stocks', JSON.stringify([
    { id: '1', ticker: 'AAPL', quantity: 2, price: 100, date: '2026-01-02', type: 'buy' },
  ]));
  window.puter = { ai: { chat: vi.fn().mockResolvedValue({ message: { content: reply } }) } };
  vi.spyOn(axios, 'get').mockResolvedValue({ data: { c: 200, d: 1, dp: 0.5, h: 201, l: 199, o: 199, pc: 199 } });
  vi.spyOn(axios, 'post').mockResolvedValue({ data: { candidates: [{ content: { parts: [{ text: reply }] } }] } });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const analyze = (language: string, provider: RegExp) => {
  localStorage.setItem('aimystocks-language', JSON.stringify(language));
  render(<Provider store={createStore()}><Home /></Provider>);
  fireEvent.click(screen.getByRole('radio', { name: provider }));
  const key = screen.queryByLabelText(/^\w+ API Key$/);
  if (key) fireEvent.change(key, { target: { value: 'test-key-123' } });
  fireEvent.click(screen.getByRole('button', { name: /analyze portfolio/i }));
};

test.each([['puter', /puter/i], ['gemini', /gemini/i]])('%s: a Simplified answer is shown in Traditional', async (_id, provider) => {
  analyze('Chinese (Traditional)', provider);
  await screen.findByText(/這個組合風險很高/);
  await screen.findByText(/頭髮都白了/);
  await screen.findByText(/建議減倉 AAPL/);
  expect(await findScriptLeaks(document.body.textContent ?? '', 'zh-Hant')).toEqual([]);
});

test('Simplified stays Simplified', async () => {
  analyze('Chinese (Simplified)', /puter/i);
  await screen.findByText(/这个组合风险很高/);
});
