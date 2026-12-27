# 📚 AImySTOCKS 文件

**[繁體中文](README.md) | [English](README.en.md)**

歡迎閱讀 **AImySTOCKS** 文件！此項目提供由 AI 驅動的股票投資組合分析，以 **Puter.js** 提供免費 AI 分析，並以 **Alpha Vantage** 提供即時市場數據。

## 🚀 快速開始

1. AI 分析**無須 API key**（由 Puter.js 驅動）
2. **可選**：加入 Alpha Vantage API key，以取得更完整的市場數據
3. **加入你的股票**，然後按「Analyze Portfolio」
4. 以你偏好的語言**取得 AI 分析**

## 🎯 現時 Tech Stack

### 核心技術
- **Next.js 15**，配備 App Router
- **React**，配合 TypeScript
- **Tailwind CSS**，用於 styling
- **Jotai**，用於 state management

### AI 及數據服務
- **Puter.js** - 免費 AI 分析（GPT-5 nano）
- **Alpha Vantage** - 即時市場數據（API key 可選）
- **Yahoo Finance** - 歷史股價圖表（無須 API key）

### 功能
- ✅ **免費 AI 分析** - 無須 API key
- ✅ **即時市場數據** - 已整合 Alpha Vantage
- ✅ **多語言支援** - 12 種語言
- ✅ **現代 UI/UX** - Responsive design
- ✅ **注重私隱** - 只使用本機儲存

## 📚 文件章節

1. **[ARCHITECTURE.md](./ARCHITECTURE.md)**
   - 項目結構概覽
   - Component 層級
   - Data flow 圖
   - State management patterns
   - API 整合詳情
   - Design system 指引

2. **[IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)**
   - 逐步開發指南
   - 如何加入新功能
   - 常見工作及解決方法
   - Code 範例及 template
   - Best practices

3. **[FEATURES.md](./FEATURES.md)**
   - 完整功能列表
   - UI/UX 功能
   - 技術規格
   - 現時 tech stack 概覽

4. **[PUTER_INTEGRATION.md](./PUTER_INTEGRATION.md)**
   - Puter.js 設定及整合
   - Alpha Vantage API 整合
   - Response 格式處理
   - 疑難排解指南

## 🛠️ 安裝及設定

### 事前準備
- Node.js 18+
- npm 或 yarn
- 對 React/Next.js 有基本認識

### 安裝
```bash
# Clone 此 repository
git clone <repository-url>
cd aimystocks

# 安裝 dependencies
npm install

# 啟動 development server
npm run dev
```

### 可選設定
```bash
# .env 檔案（可選）
ALPHAVANTAGE_API_KEY=your_alpha_vantage_api_key_here
```

## 🌟 主要功能

### 免費 AI 分析
- **整合 Puter.js** - 無須 API key
- **GPT-5 Nano** - 高質素 AI 分析
- **結構化輸出** - 分析、重點及建議
- **多語言支援** - 提供 12 種語言

### 即時市場數據
- **Alpha Vantage API** - 專業財經數據
- **即時股價** - 所有持股的現時市場數據
- **Rate limit** - 免費 tier 每分鐘 5 次呼叫
- **Fallback 策略** - API 失敗時 graceful degradation

### 歷史股價圖表
- **Yahoo Finance API** - 免費歷史數據
- **互動圖表** - 可自訂日期範圍
- **OHLCV 數據** - 開市、最高、最低、收市、成交量
- **無須 API key** - 完全免費

## 🎨 使用體驗

### 簡單流程
1. 將股票加入投資組合
2. 按「Analyze Portfolio」
3. 取得結合現時市場數據的 AI 分析
4. 以偏好語言查看結果

### 無須設定
- 基本功能零設定
- 可選用 API key 以取得更完整的市場數據
- 所有資料儲存於本機，保障私隱
- 首次載入後可離線使用

## 📈 項目狀態

### ✅ 已完成
- Puter.js AI 整合
- Alpha Vantage 市場數據整合
- Yahoo Finance 股價圖表
- 多語言支援
- 現代 UI/UX 設計
- 完整文件

### 🔄 現時重點
- Code 整理及優化
- 文件更新
- 效能改善
- 使用體驗提升

## 🤝 參與貢獻

### 開發指引
- 所有新 code 均用 TypeScript
- Component-based 架構
- 以 Jotai 管理 state
- 以 Tailwind CSS 處理 styling
- 全面的 error handling

### 文件標準
- 標題及章節清晰
- 長文件須附目錄
- Code 範例須附說明
- 適當加入截圖
- 定期更新以保持準確

## 📞 支援

如有疑問、問題或想參與貢獻：
- 先查閱現有文件
- 參閱 implementation guide
- 細看 code 範例
- 按疑難排解步驟處理

---

**以 ❤️ 及現代 web 技術製作，力求最佳使用體驗！**
