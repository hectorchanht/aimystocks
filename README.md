# 🚀 AImySTOCKS

**[繁體中文](README.md) | [English](README.en.md)**

> **由 AI 驅動的股票投資組合分析工具** - 以 12 種語言提供專業級分析，由 ChatGPT、Gemini 或 Grok 驅動！

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)](https://tailwindcss.com/)
[![Jotai](https://img.shields.io/badge/Jotai-State-purple)](https://jotai.org/)

---

## 🎯 AImySTOCKS 是甚麼？

可曾想過，你的股票投資組合究竟是否合理？**AImySTOCKS** 是你的個人 AI 財務分析師，為你拆解各項投資，提供清晰透徹的分析及可執行的建議，全程無須離開瀏覽器！

### ✨ 神奇之處

- 🤖 **AI 任你選**：預設 Puter（無須 key），亦可用自己的 key 選 ChatGPT、Google Gemini 或 xAI Grok
- 🌍 **說你的語言**：以 12 種語言取得分析（英文、西班牙文、法文、德文、意大利文、葡萄牙文、中文、日文、韓文、阿拉伯文、俄文、印地文）
- 💡 **智能分析**：結構化拆解，附重點分析及建議
- 🔒 **私隱至上**：沒有追蹤；分析由你的瀏覽器直接送往你所選的 AI
- 💾 **資料永不遺失**：自動儲存至 localStorage，重新整理頁面後仍在
- 🎨 **精美 UI**：富未來感的極簡設計，互動流暢

---

## 🎬 快速示範

```
1. 加入你的股票（AAPL、TSLA、GOOGL...）
2. 選擇 AI provider（預設 Puter，或 Gemini/Grok/ChatGPT）
3. 輸入你的 API key（Puter 無須）
4. 選擇語言
5. 按下「Analyze Portfolio」
6. 數秒內取得專業分析！💥
```

---

## 🚀 開始使用

### 事前準備

- 已安裝 Node.js 18+
- 可選：如不用 Puter，須有以下其中一家的 API key：
  - [OpenAI](https://platform.openai.com/)（ChatGPT）
  - [Google AI Studio](https://makersuite.google.com/)（Gemini）
  - [xAI](https://x.ai/)（Grok）

### 安裝

```bash
# Clone 此 repo
git clone <your-repo-url>
cd aimystocks

# 安裝 dependencies
npm install

# 啟動！🔥
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)，即可開始分析！

---

## 🎨 令你會心微笑的功能

### 📊 投資組合管理
- **加入股票**：代號、數量、價格、日期，完成！
- **買賣追蹤**：以切換按鈕選擇交易類型
- **可收合表單**：保持畫面整潔
- **即時更新**：即時查看你的投資組合

### 🤖 AI 分析
- **四個 AI provider**：Puter（預設，無須 key）、ChatGPT、Gemini、Grok；各自保留最近一次答案
- **即時 model 清單**：輸入 key 後，可選該 provider 現時提供之任何 model；清單讀取失敗時，直接顯示 provider 原文 error
- **結構化輸出**：
  - 📝 完整詳細分析
  - 💡 重點分析（附編號並突出顯示）
  - ✅ 可執行的建議（附剔號）
- **自訂 prompt**：加入你自己的 context（「專注長線增長」）
- **多語言**：以你的母語取得分析

### 🎯 智能 UI
- **圖像化 AI 選擇器**：點按 logo，無須下拉選單
- **顏色分區**：藍色為分析，綠色為建議
- **流暢動畫**：一切如絲般順滑
- **支援手機**：在手機上同樣好用！

### 💾 資料保存
- **自動儲存**：每次更改即時儲存
- **LocalStorage**：無須 backend
- **私隱**：按下 Analyze 時，投資組合只會送往你所選的 AI provider

---

## 🏗️ Tech Stack

採用現代而久經考驗的技術：

- **[Next.js 15](https://nextjs.org/)** - 配備 App Router 的 React framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety 萬歲
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Utility-first styling
- **[Jotai](https://jotai.org/)** - Atomic state management
- **[@dawn-studio/components](https://www.npmjs.com/package/@dawn-studio/components)** - 表單控制項；app 顏色見 `src/app/kit.css`。測試：`npm run build && npm run test:browser`
- **[Axios](https://axios-http.com/)** - 用於 AI API 的 HTTP client

---

## 📖 文件

供開發者參考的完整文件：

- **[Architecture](./docs/ARCHITECTURE.md)** - 系統設計及 data flow
- **[Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)** - 如何擴充及修改
- **[Features](./docs/FEATURES.md)** - 完整功能列表
- **[Jotai Setup](./docs/JOTAI_SETUP.md)** - State management 詳情
- **[Insights & Recommendations](./docs/INSIGHTS_RECOMMENDATIONS_UPDATE.md)** - 結構化輸出
- **[Language Selector](./docs/LANGUAGE_SELECTOR_UPDATE.md)** - 多語言支援

---

## 🎨 設計理念

### 字體
- **內文**：Inter - 簡潔、現代、易讀
- **標題**：Space Grotesk - 富未來感、幾何線條

### 顏色
- **藍色** (#3B82F6) - 分析、主要操作
- **綠色** (#10B981) - 建議、成功
- **紅色** (#EF4444) - 賣出操作、錯誤
- **灰階** - 文字及邊框

### UX 原則
- **極簡**：只在需要時，顯示所需內容
- **清晰**：標籤清楚，操作一目了然
- **回饋**：互動時即時給予視覺回饋
- **無障礙**：鍵盤導覽、semantic HTML

---

## 🔒 安全及私隱

- ✅ **沒有 backend**：一切在你的瀏覽器內運行
- ✅ **沒有追蹤**：零 analytics，零 cookies
- ✅ **API key**：儲存於你的瀏覽器，只送往所屬 provider，絕不傳送至我們的伺服器
- ✅ **你的資料**：儲存於你的裝置；分析時投資組合送往你所選的 provider，股票代號則用於我們的報價查詢

---

## 🚀 Deployment

### Deploy 至 Cloudflare Workers

Live：<https://aimystock.moneyrate.lol>

執行 GitHub Action `aimystocks-deploy`。本機試行 Worker：

```bash
npm run build:worker
npm run preview:worker
```

### Production build

```bash
npm run build
npm start
```

---

## 🤝 參與貢獻

想令 AImySTOCKS 更進一步？歡迎你的協助！

1. Fork 此 repo
2. 建立 feature branch（`git checkout -b feature/amazing-feature`）
3. Commit 你的更改（`git commit -m 'Add amazing feature'`）
4. Push 至該 branch（`git push origin feature/amazing-feature`）
5. 開啟 Pull Request

開發貼士請參閱 [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)！

---

## 🗺️ Roadmap

### 即將推出
- 📈 **即時股票數據**：價格即時更新
- 📊 **投資組合圖表**：以圖表追蹤表現
- 🌙 **Dark Mode**：護眼舒適
- 📱 **手機 app**：原生 iOS/Android
- 🔔 **價格提示**：價格變動時通知你
- 📄 **匯出報告**：下載 PDF/CSV

### 未來構思
- 👥 **社交功能**：分享及比較投資組合
- 🤖 **進階 AI**：情緒分析、預測
- 📰 **新聞整合**：最新市場新聞
- 🌐 **更多語言**：擴展至 20+ 種語言

---

## 📜 License

MIT License - 你可隨意使用此項目！

---

## 🙏 鳴謝

- **OpenAI** 提供 ChatGPT API
- **Google** 提供 Gemini API
- **xAI** 提供 Grok API
- **Vercel** 提供 Next.js
- **Open source 社群** 提供各種出色工具

---

## 💬 有疑問？

- 📧 **電郵**：hello@hectorchan.com
- 🐦 **Twitter**：@yourusername
- 💼 **LinkedIn**：your-profile

---

<div align="center">

**以 ❤️ 及大量 ☕ 製作**

⭐ **若覺得此 repo 有用，請給一粒 star！** ⭐

[回報 bug](https://github.com/yourusername/aimystocks/issues) · [功能建議](https://github.com/yourusername/aimystocks/issues)

</div>

## 授權

本軟件以 PolyForm Noncommercial License 1.0.0 授權，詳見 [LICENSE](LICENSE)。

如將本軟件用於商業或業務用途，須事先取得 Dawn Studio 書面確認。
