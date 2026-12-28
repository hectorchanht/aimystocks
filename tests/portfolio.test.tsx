// The portfolio the user builds: add, remove, total, and what is still there after a reload.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, expect, test } from 'vitest';
import Home from '../src/app/page';

const open = () => render(<Provider store={createStore()}><Home /></Provider>);
const saved = () => JSON.parse(localStorage.getItem('aimystocks-stocks') ?? '[]');
const total = () => screen.getByText(/total valuation/i).textContent;
const fill = (ticker: string, quantity: string, price: string) => {
  fireEvent.change(screen.getByLabelText('Ticker Symbol'), { target: { value: ticker } });
  fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: quantity } });
  fireEvent.change(screen.getByLabelText('Price per Share'), { target: { value: price } });
};
const submit = () => fireEvent.submit(screen.getByRole('button', { name: 'Add Stock' }).closest('form')!);

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test('an added stock is listed, counted, saved, and still there after a reload', () => {
  open();
  fireEvent.click(screen.getByRole('button', { name: 'Add New Stock' }));
  fill('aapl', '2', '100.5');
  fireEvent.click(screen.getByRole('button', { name: 'Sell' }));
  submit();
  expect(screen.getByText('AAPL')).toBeTruthy();
  expect(total()).toContain('$201.00');
  expect(saved()).toEqual([expect.objectContaining({ ticker: 'AAPL', quantity: 2, price: 100.5, type: 'sell' })]);
  expect((screen.getByLabelText('Ticker Symbol') as HTMLInputElement).value).toBe('');

  cleanup();
  open();
  expect(screen.getByText('AAPL')).toBeTruthy();
  expect(screen.getByText('SELL')).toBeTruthy();
});

test.each([['', '1', '1'], ['AAPL', '0', '1'], ['AAPL', '-1', '1'], ['AAPL', '1', '0']])(
  'ticker "%s", quantity %s, price %s is not added', (ticker, quantity, price) => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Add New Stock' }));
    fill(ticker, quantity, price);
    submit();
    expect(saved()).toEqual([]);
  });

test('removing a stock takes away that one only', () => {
  localStorage.setItem('aimystocks-stocks', JSON.stringify([
    { id: '1', ticker: 'AAPL', quantity: 2, price: 100, date: '2026-01-02', type: 'buy' },
    { id: '2', ticker: 'TSLA', quantity: 1, price: 50, date: '2026-01-02', type: 'buy' },
  ]));
  open();
  expect(total()).toContain('$250.00');
  fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
  expect(screen.queryByText('AAPL')).toBeNull();
  expect(screen.getByText('TSLA')).toBeTruthy();
  expect(total()).toContain('$50.00');
  expect(saved().map((s: { id: string }) => s.id)).toEqual(['2']);
});
