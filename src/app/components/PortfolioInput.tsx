'use client';

import { Field, SegmentedControl } from '@dawn-studio/components/react';
import React, { useState } from 'react';
import { Stock, StockType } from '../types';

interface Props {
  onAddStock: (stock: Omit<Stock, 'id'>) => void;
}

const PortfolioInput: React.FC<Props> = ({ onAddStock }) => {
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<StockType>(StockType.Buy);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker || quantity <= 0 || price <= 0) return;
    onAddStock({ ticker: ticker.toUpperCase(), quantity, price, date, type });
    setTicker('');
    setQuantity(0);
    setPrice(0);
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="my-4 max-w-md mx-auto">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
      >
        <span className="flex items-center gap-2">
          {isExpanded ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
              Hide Form
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Stock
            </>
          )}
        </span>
        <svg
          className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <form onSubmit={handleSubmit} className="portfolio-input flex flex-col gap-4 mt-4 p-4 border rounded-lg shadow-sm">
      <Field
        id="ticker"
        label="Ticker Symbol"
        type="text"
        placeholder="e.g., AAPL"
        value={ticker}
        onChange={(e) => setTicker(e.target.value)}
        required
      />
      
      <Field
        id="quantity"
        label="Quantity"
        type="number"
        placeholder="Number of shares"
        value={quantity}
        onChange={(e) => setQuantity(Number(e.target.value))}
        required
        min="1"
      />
      
      <Field
        id="price"
        label="Price per Share"
        type="number"
        placeholder="Price in USD"
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
        required
        min="0"
        step="0.01"
      />
      
      {/* <div className="flex flex-col gap-1">
        <label htmlFor="date" className="text-sm font-medium">Transaction Date</label>
        <input 
          id="date"
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)} 
          required 
          className="p-2 border rounded" 
        />
      </div> */}
      
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium" aria-hidden="true">Transaction Type</span>
        <SegmentedControl
          className="trade-type"
          label="Transaction Type"
          value={type}
          onChange={(value) => setType(value as StockType)}
          options={[
            { value: StockType.Buy, label: 'Buy' },
            { value: StockType.Sell, label: 'Sell' },
          ]}
        />
      </div>
      
      <button type="submit" className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
        Add Stock
      </button>
    </form>
      )}
    </div>
  );
};

export default PortfolioInput;