<div align="center">

# FinTrack — Personal Finance Dashboard

**A production-grade, offline-first personal finance tracker. No backend. No cloud. No compromise.**

Track expenses · Manage budgets · Visualize spending · Get smart insights — entirely in your browser.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Recharts](https://img.shields.io/badge/Recharts-2-FF6384)](https://recharts.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

---

## 📋 Contents

[Demo](#-demo) · [Why This Project](#-why-this-project) · [What Makes It Different](#-what-makes-this-different) · [Features](#-features) · [Architecture](#-key-engineering-highlights) · [Tech Stack](#️-tech-stack) · [Setup](#️-installation--setup) · [Usage](#-how-to-use) · [Security](#-security) · [Performance](#-performance) · [Roadmap](#-roadmap) · [For Recruiters](#-for-recruiters)

---

## 🎥 Demo

<div align="center">

![FinTrack Demo](./.github/demo.gif)

</div>

> [!NOTE]
> **Before publishing:** Record a GIF and save to `.github/demo.gif`. Recommended tools: [ScreenToGif](https://www.screentogif.com/) (Windows) · [Kap](https://getkap.co/) (Mac) · [Peek](https://github.com/phw/peek) (Linux). Aim for 30–45 seconds covering the interactions below.

**What to show in the demo:**
- ➕ Adding an expense using keyboard only (`Enter` to submit, no mouse)
- 🗑️ Instant delete → **Undo** toast → clicking Undo restores the expense
- 🌙 Dark/light mode toggle with smooth 200ms transition
- 📊 Dashboard charts and insights updating in real time

---

## 🤔 Why This Project?

Most personal finance apps either require a subscription, lock your data in the cloud, or are too complex for daily use. FinTrack was built to solve a different set of problems:

| Problem | FinTrack's Answer |
|---|---|
| **"I don't want my financial data on someone's server"** | Local-first: all data stays in your browser, always |
| **"Finance apps are too bloated"** | Single-purpose, fast, zero loading screens |
| **"I lose data when I accidentally delete"** | Undo delete with a 4-second recovery window |
| **"I need it to work without internet"** | PWA-ready, fully functional offline |
| **"I want insights, not just spreadsheets"** | Rule-based engine with 8 live insights per month |

> **Local-first was a deliberate architectural choice** — not a limitation. It means instant reads/writes, zero latency, complete privacy, and no infrastructure costs.

---

## 🚀 What Makes This Different?

This is **not** just a CRUD app with a chart. It demonstrates real product thinking:

- 🧠 **Optimistic UI** — Undo delete works because the UI responds immediately. No "Are you sure?" friction
- 🔍 **Multi-dimensional filtering** — Search + Category + Month + Date range, all composable
- 💡 **Rule-based insights engine** — 8 analytical rules running on pure functions, returning plain language insights
- 📅 **Rolling weekly comparison** — "This week vs last week" built on sliding date windows, not calendar weeks
- 🔒 **Security by default** — XSS sanitization, CSV injection prevention, schema validation on data import
- ⌨️ **Keyboard-first UX** — Power users can add, submit, and close without touching the mouse
- 🛡️ **Crash safety** — React ErrorBoundary ensures one bad render never takes down the whole app

---

## 📸 Screenshots

| View | Preview |
|---|---|
| **Dashboard** · KPIs, budget ring, weekly trend widget, insights | ![](./.github/screenshots/dashboard_dark.png) |
| **Expenses** · Search, category, date-range filters all composable | ![](./.github/screenshots/expenses_filters.png) |
| **Settings (Dark)** · CSV & JSON export, JSON restore with validation | ![](./.github/screenshots/settings_dark.png) |
| **Settings (Light)** · Full light theme, smooth 200ms transition | ![](./.github/screenshots/settings_light.png) |

> 📁 Add screenshots to `.github/screenshots/` before publishing. Take them at 1440×900 in both dark and light mode.

---

## ✨ Features

### 🧾 Core Expense Management
- Full **CRUD** — add, edit, delete with instant feedback
- **Undo Delete** — no confirm dialog; instant removal with a 4-second Undo toast
- **Keyboard UX** — `Enter` submits, `Esc` closes, amount auto-focused on open
- **Recurring rules** — define monthly recurring expenses (rent, subscriptions) that auto-log on schedule

### 📊 Analytics & Visualization
- **Category Pie Chart** — spending breakdown for selected month
- **Monthly Bar Chart** — 6-month side-by-side comparison
- **Trend Line Chart** — daily spending curve
- **This Week vs Last Week** — rolling 7-day comparison with % change and mini bar comparison

### 🔍 Advanced Filtering
- **Month selector**, **Category dropdown**, **Full-text search** (notes + category)
- **Date range** (`From` / `To`) that overrides the month filter automatically
- **Clear all filters** in one click — filter count shown in real time

### 💡 Smart Insights (Rule Engine — 8 rules)
Average daily spend · Highest spend category · Biggest single expense · Largest category share · Days since last expense · Weekly trend · Projected monthly total · Budget threshold alerts (70% + 100%)

### 💾 Data Management
- **CSV Export** — sanitized, injection-safe spreadsheet download
- **Full JSON Backup** — exports all expenses + budget + recurring rules with metadata
- **JSON Restore** — schema validation before any write, confirm dialog, error feedback
- **Data Limit Warning** — dismissible banner at > 1,000 entries with cleanup suggestions

### 🎨 UI & Experience
- **Dark / Light mode** — persisted to `localStorage`, smooth 200ms CSS color transition
- **PWA support** — installable, works fully offline
- **Responsive** — mobile-first layout with collapsible sidebar
- **Error Boundary** — crashes in one component never blank the whole screen
- **Empty states** — every data boundary has an illustration and a contextual CTA

---

## 🧠 Key Engineering Highlights

```
Architecture  →  Custom Hook Layer → AppContext → Component Tree
Utils layer   →  Pure functions (no side effects, no state)
Storage       →  Abstracted via storage.js (never direct localStorage in components)
Validation    →  Centralized validators.js (runs before every save)
Insights      →  Pure rule functions in insights.js (easily unit-testable)
```

- **Local-first storage** — `storage.js` owns all `localStorage` reads/writes with `try/catch` fallbacks. Components never call `localStorage` directly.
- **Undo system (optimistic UI)** — `deleteExpense()` fires immediately. `restoreExpense()` re-inserts with original ID, bypassing re-validation. No stale closures, no race conditions.
- **Tailwind v4 dark mode fix** — Tailwind v4 defaults to `prefers-color-scheme` media query. Fixed by declaring `@custom-variant dark (&:where(.dark, .dark *))` in `index.css`, enabling class-based toggle.
- **Memoized derived state** — `filteredExpenses`, `categoryTotals`, `monthlyTotals`, `insights`, and `weeklyStats` are all `useMemo`-computed. The filter pipeline only reruns when its inputs change.
- **Rule-based insights engine** — each insight is an independent pure function returning `null` when data is insufficient. `generateInsights()` runs them all and returns only non-null results.
- **Context over Redux** — at this scale, a single `AppContext` with custom hooks eliminates prop-drilling without the boilerplate overhead of Redux or Zustand.

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|---|---|---|
| UI Framework | React 19 | Hooks, concurrent rendering, ecosystem |
| Build Tool | Vite 6 | < 1s HMR, optimized bundles |
| Styling | Tailwind CSS v4 | Utility-first, atomic CSS, class-based dark mode |
| Charts | Recharts | Composable, responsive, SVG-native |
| Routing | React Router v7 | Declarative, client-side only |
| Unique IDs | uuid v4 | Collision-free IDs without a database |
| Storage | Browser LocalStorage | Zero infrastructure, offline-by-default |
| PWA | Vite PWA Plugin | Service worker, installable |

---

## 📦 Folder Structure

```
src/
├── components/
│   ├── budget/           # BudgetCard, BudgetForm
│   ├── charts/           # CategoryPieChart, MonthlyBarChart, TrendLineChart, WeeklyWidget
│   ├── expenses/         # ExpenseForm, ExpenseItem, ExpenseList
│   ├── insights/         # InsightsPanel
│   ├── layout/           # AppLayout, Header, Sidebar (with SVG logo)
│   └── ui/               # Button, Card, Badge, Modal, Toast, DataLimitBanner
│
├── context/
│   └── AppContext.jsx    # Wires all hooks; single source of truth
│
├── hooks/
│   ├── useBudget.js
│   ├── useExpenses.js    # CRUD + filtering + restoreExpense (undo)
│   ├── useRecurring.js
│   ├── useTheme.js       # Class-based dark mode + localStorage sync
│   └── useToast.js       # Toast queue with action (Undo) button support
│
├── pages/
│   ├── Dashboard.jsx     # KPIs + charts + insights + weekly widget
│   ├── Expenses.jsx      # Expense manager + all filter controls
│   ├── Budget.jsx
│   ├── Recurring.jsx
│   └── Settings.jsx      # Theme + CSV export + JSON backup/restore
│
└── utils/
    ├── constants.js      # CATEGORIES, validation limits
    ├── exportCSV.js      # CSV generation with injection prevention
    ├── formatters.js     # Currency (INR), date, month key helpers
    ├── insights.js       # 8 pure insight rule functions
    ├── storage.js        # LocalStorage abstraction + backup/restore
    ├── validators.js     # Field validation + HTML sanitization
    └── weeklyStats.js    # Rolling 7-day comparison (pure functions)
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js **v18+** · npm **v9+**

```bash
# Clone
git clone https://github.com/your-username/fintrack.git
cd fintrack

# Install
npm install

# Run (dev server)
npm run dev
# → http://localhost:5173
```

```bash
# Production build
npm run build

# Preview production build locally
npm run preview
```

> ✅ **Zero config required.** No `.env`, no API keys, no accounts. Open in browser and start tracking.

---

## 🧪 How to Use

**Add your first expense:**
1. Go to **Expenses** → click **+ Add Expense**
2. Fill Amount, Category, Date (Notes optional)
3. Press `Enter` — expense is saved instantly

**Set a monthly budget:**
1. Go to **Budget** → enter your ₹ limit
2. Dashboard shows % used, progress bar goes amber at 70%, red at 100%

**Filter expenses:**
- Use **Search** box to find by notes or category name
- Set **Date From / To** for a custom date range (automatically overrides month filter)
- Hit **Clear filters** to reset

**Back up your data:**
1. **Settings → Download Full Backup (JSON)** — exports everything
2. To restore: **Select Backup File (.json)** — validates schema before writing

**Undo a delete:**
- Click 🗑️ on any expense → it disappears instantly
- **Undo** toast appears bottom-right for 4 seconds → click to restore

---

## 🔒 Security

| Threat | Approach |
|---|---|
| **XSS** | `sanitizeString()` strips HTML tags from all freetext fields before storage |
| **CSV Injection** | All CSV values quoted; formula-triggering characters escaped (`=`, `+`, `-`, `@`) |
| **Corrupt storage** | All `localStorage.getItem()` calls wrapped in `try/catch` with typed fallback defaults |
| **Invalid import** | `validateImportData()` verifies schema structure before any write during JSON restore |
| **Data privacy** | Zero external requests, zero telemetry, zero tracking — data never leaves the device |

---

## ⚡ Performance

| Technique | Applied To |
|---|---|
| `useMemo` | `filteredExpenses`, `categoryTotals`, `monthlyTotals`, `insights`, `weeklyStats` |
| `useCallback` | All event handlers — add, update, delete, restore, filter changes |
| `React.memo` | `ExpenseItem` — prevents re-render of unchanged expense rows |
| Pure functions | `insights.js`, `weeklyStats.js` — no closures over state, zero React coupling |
| O(1) threshold check | `DataLimitBanner` checks `expenses.length` only — no iteration |
| Lazy state init | `useTheme` applies `.dark` class synchronously before first render — prevents flash |
| Selective transitions | CSS transitions only on `background-color`, `color`, `border-color` — not layout |

---

## 🚀 Roadmap

### Phase 2 — Auth & Cloud
- [ ] Email + password authentication
- [ ] Cloud database (Supabase / Neon PostgreSQL)
- [ ] Strict per-user data isolation
- [ ] Cross-device sync

### Phase 3 — Advanced Features
- [ ] Category-level budgets (not just one monthly limit)
- [ ] Weekly + yearly analytics views
- [ ] CSV import (not just export)
- [ ] Expense tags (freeform, multi-select)
- [ ] Split expense tracking

### Engineering
- [ ] Unit tests for all utility functions (Vitest)
- [ ] Hook integration tests
- [ ] E2E tests (Playwright)
- [ ] Storybook component library

---

## 🤝 Contributing

1. **Fork** → `git checkout -b feature/your-feature`
2. **Code** → follow the `utils/` → `hooks/` → `components/` → `pages/` dependency direction
3. All new utility functions must be **pure** (no side effects, no state)
4. Validate all user input before any storage write
5. **PR** → open against `main` with a clear description

---

## 💼 For Recruiters

If you're evaluating this codebase, here's what to look at:

| Signal | Where to find it |
|---|---|
| **State architecture** | `src/context/AppContext.jsx`, `src/hooks/` |
| **Pure utility design** | `src/utils/insights.js`, `src/utils/weeklyStats.js` |
| **Optimistic UI / Undo** | `src/components/expenses/ExpenseItem.jsx` + `src/hooks/useExpenses.js` (`restoreExpense`) |
| **Dark mode fix (Tailwind v4)** | `src/index.css` line 9, `src/hooks/useTheme.js` |
| **Security layer** | `src/utils/validators.js`, `src/utils/exportCSV.js`, `src/utils/storage.js` |
| **Filtering pipeline** | `src/hooks/useExpenses.js` → `filteredExpenses` useMemo |
| **Backup/restore** | `src/utils/storage.js` (exportAllData · validateImportData · importAllData) |

---

## 📄 License

MIT — see [`LICENSE`](LICENSE)

---

<div align="center">

Built with care using React · Tailwind CSS · Recharts

**[⬆ Back to top](#fintrack--personal-finance-dashboard)**

</div>
