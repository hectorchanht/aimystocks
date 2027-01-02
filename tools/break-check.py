#!/usr/bin/env python3
"""Break check: does a test fail when the source is broken?

Breaks one line of src/ at a time, runs the suite, and puts the line back.
Usage, from the repo root:  python3 tools/break-check.py [part of a name]
Exit code 0 = every break was caught. See tools/README.md.
"""
import pathlib
import re
import subprocess
import sys

S = 'src/app/'
# (name, file, text to find, text to put in its place)
BREAKS = [
('quote encode',S+'api/finnhub/quote/route.ts',"encodeURIComponent(symbol)","symbol"),
('quote previous close',S+'api/finnhub/quote/route.ts',"price - previousClose","previousClose - price"),
('quote status passthrough',S+'api/finnhub/quote/route.ts',"{ status: response.status }","{ status: 200 }"),
('candles interval',S+'api/finnhub/candles/route.ts',"W: '1wk'","W: '1d'"),
('candles encode',S+'api/finnhub/candles/route.ts',"encodeURIComponent(symbol)","symbol"),
('candles 502',S+'api/finnhub/candles/route.ts',"if (!response.ok)","if (false)"),
('candles field map',S+'api/finnhub/candles/route.ts',"c: quote.close","c: quote.open"),
('add stock',S+'page.tsx',"setStocks([...stocks, newStock])","setStocks([newStock].slice(1))"),
('remove stock',S+'page.tsx',"s.id !== id","s.id === id"),
('input guard',S+'components/PortfolioInput.tsx',"quantity <= 0 || price <= 0","false"),
('total',S+'components/PortfolioList.tsx',"stock.price * stock.quantity","stock.price"),
('stocks key',S+'store/atoms.ts',"'aimystocks-stocks'","'renamed'"),
('null close filter',S+'components/StockDetail.tsx',"item.close !== null","true"),
('ticker reload',S+'components/StockDetail.tsx',"[ticker]","[]"),
('chart error',S+'components/StockDetail.tsx',"if (error) return","if (false) return"),
('per-symbol catch',S+'services/puterAIService.ts',"console.warn(`Failed to fetch data for ${symbol}:`, error);","throw error;"),
('zero price dropped',S+'services/puterAIService.ts',"if (response.data.c)","if (true)"),
('puter V2',S+'services/puterAIService.ts',"const content = response.result?.message?.content;","const content = '';"),
('puter wait',S+'services/puterAIService.ts',"await waitForPuter();",""),
('raw fallback',S+'services/aiService.ts',"analysis: rawResponse,\n    insights","analysis: '',\n    insights"),
('empty answer',S+'services/aiService.ts',"if (!text) throw","if (false) throw"),
('language',S+'components/AISelector.tsx',"customPrompt, language, model }","customPrompt, model }"),
('custom prompt',S+'components/AISelector.tsx',"customPrompt, language, model }","language, model }"),
('unlock button',S+'page.tsx',"setIsAnalyzing(false)","void 0"),
('lock button',S+'components/AISelector.tsx',"disabled={isAnalyzing}\n        aria-busy","aria-busy"),
('provider fallback',S+'services/providers.ts',"?? PROVIDERS[0]","?? PROVIDERS[1]"),
('html escape',S+'components/AnalysisDisplay.tsx',".replace(/</g, '&lt;')",""),
('script lock',S+'services/analyze.ts',"if (!script) return result;","return result;"),
('puter script tag',S+'layout.tsx','<script src="https://js.puter.com/v2/" async></script>',''),
('back button',S+'components/StockDetail.tsx',"window.history.back()","void 0"),
('markdown headings',S+'components/AnalysisDisplay.tsx',"/^## (.*$)/gim","/^@@ (.*$)/gim"),
('buy or sell',S+'components/PortfolioInput.tsx',"setType(value as StockType)","void 0"),
('provider pick',S+'components/AISelector.tsx',"setPicked(providerOf(id).id)","void 0"),
('model spinner',S+'components/ModelPicker.tsx',"list.loading && <Spinner","false && <Spinner"),
]


def main():
    wanted = sys.argv[1] if len(sys.argv) > 1 else ''
    picked = [b for b in BREAKS if wanted in b[0]]
    if not picked:
        sys.exit(f'No break is named like "{wanted}".')
    if subprocess.run(['git', 'status', '--porcelain', 'src'], capture_output=True, text=True, check=True).stdout:
        sys.exit('src/ has uncommitted changes. Commit them first.')
    if subprocess.run(['npx', 'vitest', 'run'], capture_output=True).returncode:
        sys.exit('The suite already fails, so a break would prove nothing.')
    bad = 0
    for name, file, old, new in picked:
        path = pathlib.Path(file)
        source = path.read_text()
        if old not in source:
            print('NO MATCH', name, '| the source changed: update this break', flush=True)
            bad += 1
            continue
        try:
            path.write_text(source.replace(old, new, 1))
            run = subprocess.run(['npx', 'vitest', 'run'], capture_output=True, text=True)
        finally:
            path.write_text(source)
        failed = re.findall(r'^\s+×\s(.*?)(?:\s\d+ms)?$', run.stdout, re.M)
        bad += not failed
        print('CAUGHT  ' if failed else 'SURVIVED', name, '|', failed[:3], flush=True)
    print(f'{len(picked) - bad} of {len(picked)} caught')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
