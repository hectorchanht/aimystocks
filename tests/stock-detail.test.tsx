// The chart page: which candles it asks for, which it shows, and what a failure looks like.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import StockDetail from '../src/app/components/StockDetail';

const get = vi.spyOn(axios, 'get');
const day = (date: string) => Date.parse(date) / 1000;
const asked = (call: number) => new URL(String(get.mock.calls[call][0]), 'http://localhost');

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  get.mockReset().mockResolvedValue({
    data: {
      s: 'ok',
      t: [day('2026-01-05'), day('2026-01-06'), day('2026-01-07')],
      o: [1, 2, 3], h: [1, 2, 3], l: [1, 2, 3], c: [1, null, 3], v: [1, 2, 3],
    },
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('the candles of the ticker are asked from our own route, and days without a close are left out', async () => {
  render(<StockDetail ticker="AAPL" />);
  await screen.findByText(/showing 2 data points/i);
  expect(screen.getByRole('heading', { name: 'AAPL Stock Chart' })).toBeTruthy();
  expect(asked(0).pathname).toBe('/api/finnhub/candles');
  expect(asked(0).searchParams.get('symbol')).toBe('AAPL');
  expect(asked(0).searchParams.get('from')).toBe(String(day('2024-01-01')));
});

test('a new date range is asked for when the user updates the chart', async () => {
  render(<StockDetail ticker="AAPL" />);
  fireEvent.change(await screen.findByLabelText(/start/i), { target: { value: '2025-06-01' } });
  fireEvent.click(screen.getByRole('button', { name: 'Update Chart' }));
  await screen.findByText(/from 2025-06-01/);
  expect(get).toHaveBeenCalledTimes(2);
  expect(asked(1).searchParams.get('from')).toBe(String(day('2025-06-01')));
});

test('another ticker loads its own candles', async () => {
  const { rerender } = render(<StockDetail ticker="AAPL" />);
  await screen.findByText(/showing 2 data points/i);
  rerender(<StockDetail ticker="TSLA" />);
  await screen.findByRole('heading', { name: 'TSLA Stock Chart' });
  expect(asked(1).searchParams.get('symbol')).toBe('TSLA');
});

test('no candles and a failed request both show an error, not an empty chart', async () => {
  get.mockResolvedValueOnce({ data: { t: [], c: [] } });
  render(<StockDetail ticker="NOPE" />);
  await screen.findByText(/no data available for this ticker/i);
  cleanup();
  get.mockRejectedValueOnce(new Error('Request failed with status code 502'));
  render(<StockDetail ticker="AAPL" />);
  await screen.findByText(/status code 502/i);
});

test('the back button goes back', async () => {
  window.history.pushState(null, '', '/stock/AAPL');
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
  render(<StockDetail ticker="AAPL" />);
  fireEvent.click(await screen.findByRole('button', { name: 'Go back' }));
  expect(back).toHaveBeenCalledTimes(1);
  back.mockRestore();
});
