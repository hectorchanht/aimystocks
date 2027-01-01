import { NextRequest, NextResponse } from 'next/server';

// Free, keyless quote source: the same Yahoo Finance chart API the candles route uses, so the server holds no key.
// Returns the Finnhub /quote shape { c, d, dp, h, l, o, pc, t } the frontend reads.
const YAHOO_URL = 'https://query1.finance.yahoo.com/v8/finance/chart';

export async function GET(request: NextRequest) {
  try {
    const symbol = new URL(request.url).searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json(
        { error: 'Missing required parameter: symbol' },
        { status: 400 }
      );
    }

    const response = await fetch(`${YAHOO_URL}/${encodeURIComponent(symbol)}?interval=1d&range=1d`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Quote unavailable (upstream ${response.status})` },
        { status: response.status }
      );
    }

    const result = (await response.json())?.chart?.result?.[0];
    const meta = result?.meta;
    const price = meta?.regularMarketPrice;
    const previousClose = meta?.chartPreviousClose;

    if (typeof price !== 'number' || typeof previousClose !== 'number') {
      return NextResponse.json(
        { error: 'No quote available for this symbol' },
        { status: 404 }
      );
    }

    const change = price - previousClose;

    return NextResponse.json({
      c: price,
      d: Number(change.toFixed(4)),
      dp: Number(((change / previousClose) * 100).toFixed(4)),
      h: meta.regularMarketDayHigh ?? price,
      l: meta.regularMarketDayLow ?? price,
      o: result.indicators?.quote?.[0]?.open?.[0] ?? previousClose,
      pc: previousClose,
      t: meta.regularMarketTime,
    });
  } catch (error) {
    console.error('Quote API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
