// @vitest-environment node
// The two server routes: what they ask upstream, and what the browser gets when upstream fails.
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET as candles } from '../src/app/api/finnhub/candles/route';
import { GET as quote } from '../src/app/api/finnhub/quote/route';

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const ask = (route: (request: NextRequest) => Promise<Response>, params: Record<string, string>) =>
  route(new NextRequest(`http://localhost/api?${new URLSearchParams(params)}`));
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const upstream = () => new URL(fetchMock.mock.calls[0][0]);

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const yahooQuote = (meta: object, open: number[] = [339.94]) =>
  json({ chart: { result: [{ meta, indicators: { quote: [{ open }] } }] } });
const META = { regularMarketPrice: 337.33, chartPreviousClose: 339.98, regularMarketDayHigh: 340.23, regularMarketDayLow: 335.1, regularMarketTime: 1798750800 };

test('quote: Yahoo\'s answer is turned into the quote shape the AI prompt reads, with no server key', async () => {
  fetchMock.mockResolvedValue(yahooQuote(META));
  const res = await ask(quote, { symbol: 'AAPL' });
  expect(res.status).toBe(200);
  // What Finnhub answered for AAPL at the same moment (2026-12-31 close).
  expect(await res.json()).toEqual({ c: 337.33, d: -2.65, dp: -0.7795, h: 340.23, l: 335.1, o: 339.94, pc: 339.98, t: 1798750800 });
  expect(upstream().host).toBe('query1.finance.yahoo.com');
  expect(upstream().pathname).toMatch(/\/AAPL$/);
});

test('quote: no symbol is a 400 without calling Yahoo, and an unknown symbol is a 404', async () => {
  expect((await ask(quote, {})).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
  fetchMock.mockResolvedValue(json({ chart: { result: null } }));
  expect((await ask(quote, { symbol: 'NOPE' })).status).toBe(404);
});

test('quote: an upstream refusal keeps its status, and a network failure is a 500 without details', async () => {
  fetchMock.mockResolvedValueOnce(json({ error: 'limit' }, 429));
  expect((await ask(quote, { symbol: 'AAPL' })).status).toBe(429);
  fetchMock.mockRejectedValueOnce(new Error('connect failed to 10.0.0.1'));
  const res = await ask(quote, { symbol: 'AAPL' });
  expect(res.status).toBe(500);
  expect(await res.text()).not.toContain('10.0.0.1');
});

test('quote: a symbol cannot add parameters to the Yahoo call', async () => {
  fetchMock.mockResolvedValue(yahooQuote(META));
  await ask(quote, { symbol: 'A&x=1/../B' });
  expect(upstream().pathname).toMatch(/\/chart\/A%26x%3D1%2F\.\.%2FB$/);
  expect(upstream().searchParams.get('x')).toBeNull();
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
