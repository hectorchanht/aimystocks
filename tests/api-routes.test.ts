// @vitest-environment node
// The two server routes: what they ask upstream, and what the browser gets when upstream fails.
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET as candles } from '../src/app/api/finnhub/candles/route';
import { GET as quote } from '../src/app/api/finnhub/quote/route';

const TOKEN = 'server-token-123';
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const ask = (route: typeof quote, params: Record<string, string>) =>
  route(new NextRequest(`http://localhost/api?${new URLSearchParams(params)}`));
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const upstream = () => new URL(fetchMock.mock.calls[0][0]);

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('FINNHUB_API_KEY', TOKEN);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

test('quote: the token goes to Finnhub in a header and the quote comes back unchanged', async () => {
  const body = { c: 200, d: 1, dp: 0.5, h: 201, l: 199, o: 199, pc: 199 };
  fetchMock.mockResolvedValue(json(body));
  const res = await ask(quote, { symbol: 'AAPL' });
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual(body);
  expect(upstream().host).toBe('finnhub.io');
  expect(upstream().searchParams.get('symbol')).toBe('AAPL');
  expect(upstream().href).not.toContain(TOKEN);
  expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get('X-Finnhub-Token')).toBe(TOKEN);
});

test('quote: no symbol is a 400 and no server key is a 500, both without calling Finnhub', async () => {
  expect((await ask(quote, {})).status).toBe(400);
  vi.stubEnv('FINNHUB_API_KEY', '');
  const res = await ask(quote, { symbol: 'AAPL' });
  expect(res.status).toBe(500);
  expect((await res.json()).error).toMatch(/not configured/i);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('quote: an upstream refusal keeps its status, and a network failure is a 500 without details', async () => {
  fetchMock.mockResolvedValueOnce(json({ error: 'limit' }, 429));
  expect((await ask(quote, { symbol: 'AAPL' })).status).toBe(429);
  fetchMock.mockRejectedValueOnce(new Error(`connect failed ${TOKEN}`));
  const res = await ask(quote, { symbol: 'AAPL' });
  expect(res.status).toBe(500);
  expect(await res.text()).not.toContain(TOKEN);
});

// KNOWN BUG: the symbol is not encoded, so "A&x=1" adds a parameter to the Finnhub call. Drop `.fails` with the fix.
test.fails('quote: a symbol cannot add parameters to the Finnhub call', async () => {
  fetchMock.mockResolvedValue(json({ c: 1 }));
  await ask(quote, { symbol: 'A&x=1' });
  expect(upstream().searchParams.get('symbol')).toBe('A&x=1');
});

const RANGE = { symbol: 'AAPL', from: '100', to: '200' };

test('candles: Yahoo\'s answer is turned into the t/o/h/l/c/v shape the chart reads', async () => {
  fetchMock.mockResolvedValue(json({
    chart: { result: [{ timestamp: [1, 2], indicators: { quote: [{ open: [10, 11], high: [12, 13], low: [8, 9], close: [11, null], volume: [5, 6] }] } }] },
  }));
  const res = await ask(candles, RANGE);
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ s: 'ok', t: [1, 2], o: [10, 11], h: [12, 13], l: [8, 9], c: [11, null], v: [5, 6] });
  expect(Object.fromEntries(upstream().searchParams)).toEqual({ interval: '1d', period1: '100', period2: '200' });
});

test.each([['W', '1wk'], ['m', '1mo'], ['other', '1d']])('candles: resolution %s asks Yahoo for %s', async (resolution, interval) => {
  fetchMock.mockResolvedValue(json({}));
  await ask(candles, { ...RANGE, resolution });
  expect(upstream().searchParams.get('interval')).toBe(interval);
});

test('candles: a symbol cannot change the Yahoo path', async () => {
  fetchMock.mockResolvedValue(json({}));
  await ask(candles, { ...RANGE, symbol: '../x?y=1' });
  expect(upstream().pathname).toBe('/v8/finance/chart/..%2Fx%3Fy%3D1');
});

test.each(['symbol', 'from', 'to'])('candles: no %s is a 400 without calling Yahoo', async (missing) => {
  const params: Record<string, string> = { ...RANGE };
  delete params[missing];
  expect((await ask(candles, params)).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('candles: upstream refusal is a 502, no data a 404 with Yahoo\'s reason, network failure a 500', async () => {
  fetchMock.mockResolvedValueOnce(json({}, 429));
  expect((await ask(candles, RANGE)).status).toBe(502);
  fetchMock.mockResolvedValueOnce(json({ chart: { result: null, error: { description: 'Symbol may be delisted' } } }));
  const none = await ask(candles, RANGE);
  expect(none.status).toBe(404);
  expect((await none.json()).error).toBe('Symbol may be delisted');
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  expect((await ask(candles, RANGE)).status).toBe(500);
});
