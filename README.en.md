# 🚀 AImySTOCKS

**[繁體中文](README.md) | [English](README.en.md)**

> **Your AI-Powered Stock Portfolio Analyzer** - Get professional-grade insights in 12 languages, powered by ChatGPT, Gemini, or Grok!

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)](https://tailwindcss.com/)
[![Jotai](https://img.shields.io/badge/Jotai-State-purple)](https://jotai.org/)

---

## 🎯 What is AImySTOCKS?

Ever wondered if your stock portfolio is actually making sense? **AImySTOCKS** is your personal AI financial analyst that breaks down your investments with crystal-clear insights and actionable recommendations - all without leaving your browser!

### ✨ The Magic

- 🤖 **Your Choice of AI**: Puter by default (no key needed), or ChatGPT, Google Gemini or xAI Grok with your own key
- 🌍 **Speak Your Language**: Get analysis in 12 languages (English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Russian, Hindi)
- 💡 **Smart Insights**: Structured breakdown with key insights and recommendations
- 🔒 **Privacy First**: No tracking; an analysis goes from your browser straight to the AI you picked
- 💾 **Never Lose Data**: Auto-saves to localStorage, survives page refreshes
- 🎨 **Beautiful UI**: Futuristic, minimalistic design with smooth interactions

---

## 🎬 Quick Demo

```
1. Add your stocks (AAPL, TSLA, GOOGL...)
2. Pick your AI provider (Puter by default, or Gemini/Grok/ChatGPT)
3. Enter your API key (not needed for Puter)
4. Choose your language
5. Hit "Analyze Portfolio"
6. Get professional insights in seconds! 💥
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- Optional, to use a provider other than Puter, an API key from one of:
  - [OpenAI](https://platform.openai.com/) (ChatGPT)
  - [Google AI Studio](https://makersuite.google.com/) (Gemini)
  - [xAI](https://x.ai/) (Grok)

### Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd aimystocks

# Install dependencies
npm install

# Fire it up! 🔥
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start analyzing!

---

## 🎨 Features That'll Make You Smile

### 📊 Portfolio Management
- **Add Stocks**: Ticker, quantity, price, date - done!
- **Buy/Sell Tracking**: Toggle buttons for transaction types
- **Collapsible Form**: Keeps your screen clean
- **Instant Updates**: See your portfolio in real-time

### 🤖 AI Analysis
- **Four AI Providers**: Puter (default, no key), ChatGPT, Gemini, Grok; each keeps its own last answer
- **Live Model List**: with your key entered, pick any model the provider offers today; if the list cannot load, you see the provider's own error
- **Structured Output**:
  - 📝 Full detailed analysis
  - 💡 Key insights (numbered & highlighted)
  - ✅ Actionable recommendations (with checkmarks)
- **Custom Prompts**: Add your own context ("Focus on long-term growth")
- **Multi-Language**: Get insights in your native language

### 🎯 Smart UI
- **Visual AI Selector**: Click logos, not dropdowns
- **Color-Coded Sections**: Blue for insights, green for recommendations
- **Smooth Animations**: Everything feels buttery smooth
- **Mobile Friendly**: Works great on phones too!

### 💾 Data Persistence
- **Auto-Save**: Every change saved instantly
- **LocalStorage**: No backend needed
- **Privacy**: Your portfolio is sent only to the AI provider you picked, when you press Analyze

---

## 🏗️ Tech Stack

Built with modern, battle-tested technologies:

- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety FTW
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Utility-first styling
- **[Jotai](https://jotai.org/)** - Atomic state management
- **[@dawn-studio/components](https://www.npmjs.com/package/@dawn-studio/components)** - Form controls; the app's colours are in `src/app/kit.css`. Test: `npm run build && npm run test:browser`
- **[Axios](https://axios-http.com/)** - HTTP client for AI APIs

---

## 📖 Documentation

Comprehensive docs for developers:

- **[Architecture](./docs/ARCHITECTURE.md)** - System design & data flow
- **[Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)** - How to extend & modify
- **[Features](./docs/FEATURES.md)** - Complete feature list
- **[Jotai Setup](./docs/JOTAI_SETUP.md)** - State management details
- **[Insights & Recommendations](./docs/INSIGHTS_RECOMMENDATIONS_UPDATE.md)** - Structured output
- **[Language Selector](./docs/LANGUAGE_SELECTOR_UPDATE.md)** - Multi-language support

---

## 🎨 Design Philosophy

### Typography
- **Body**: Inter - Clean, modern, readable
- **Headings**: Space Grotesk - Futuristic, geometric

### Colors
- **Blue** (#3B82F6) - Insights, primary actions
- **Green** (#10B981) - Recommendations, success
- **Red** (#EF4444) - Sell actions, errors
- **Gray Scale** - Text and borders

### UX Principles
- **Minimalism**: Only what you need, when you need it
- **Clarity**: Clear labels, obvious actions
- **Feedback**: Instant visual feedback on interactions
- **Accessibility**: Keyboard navigation, semantic HTML

---

## 🔒 Security & Privacy

- ✅ **No Backend**: Everything runs in your browser
- ✅ **No Tracking**: Zero analytics, zero cookies
- ✅ **API Keys**: Stored in your browser, sent only to the provider they belong to, never to our servers
- ✅ **Your Data**: Stored on your device; an analysis sends your portfolio to the provider you picked, and tickers go to our price lookup

---

## 🚀 Deployment

### Deploy to Cloudflare Workers

Live at <https://aimystock.moneyrate.lol>.

Run the `aimystocks-deploy` GitHub Action. To try the Worker on your machine:

```bash
npm run build:worker
npm run preview:worker
```

### Build for Production

```bash
npm run build
npm start
```

---

## 🤝 Contributing

Want to make AImySTOCKS even better? We'd love your help!

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Check out our [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md) for development tips!

---

## 🗺️ Roadmap

### Coming Soon
- 📈 **Real-time Stock Data**: Live price updates
- 📊 **Portfolio Charts**: Visual performance tracking
- 🌙 **Dark Mode**: Easy on the eyes
- 📱 **Mobile App**: Native iOS/Android
- 🔔 **Price Alerts**: Get notified of changes
- 📄 **Export Reports**: PDF/CSV downloads

### Future Ideas
- 👥 **Social Features**: Share & compare portfolios
- 🤖 **Advanced AI**: Sentiment analysis, predictions
- 📰 **News Integration**: Latest market news
- 🌐 **More Languages**: Expand to 20+ languages

---

## 📜 License

MIT License - feel free to use this project however you want!

---

## 🙏 Acknowledgments

- **OpenAI** for ChatGPT API
- **Google** for Gemini API
- **xAI** for Grok API
- **Vercel** for Next.js
- **The Open Source Community** for amazing tools

---

## 💬 Questions?

- 📧 **Email**: hello@hectorchan.com
- 🐦 **Twitter**: @yourusername
- 💼 **LinkedIn**: your-profile

---

<div align="center">

**Made with ❤️ and lots of ☕**

⭐ **Star this repo if you find it useful!** ⭐

[Report Bug](https://github.com/yourusername/aimystocks/issues) · [Request Feature](https://github.com/yourusername/aimystocks/issues)

</div>

## Licence

This software is licensed under the PolyForm Noncommercial License 1.0.0 - see [LICENSE](LICENSE).

Commercial or business use of this software requires the prior written acknowledgement of Dawn Studio.
