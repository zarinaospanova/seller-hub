# Seller Hub

Profit analytics information system for sellers on **Ozon, Wildberries and Kaspi.kz**.
Exam project, course *Basics of Information Systems*, Kazakh-British Technical University, 2026.

Team: **Ospanova Zarina**, **Zharylkassyn Tomiris**.

**Live demo:** https://seller-hub.gt.tc (password for all demo accounts: `demo2026`)

## Features

- Light design (mint → blue), day / night mode, original illustrations, mobile layout.
- A separate home screen for each role (director, analyst, manager, accountant): the key number first, details on click.
- **AI assistant** (chat, bottom right) in Russian, Kazakh and English: payouts, "how much will I get", fees, profit, losing products, why profit changed, stock, ads, tax, prices. It answers in the language of the question and works offline.
- **AI briefing**: 3 lines per role at the top of the home screen.
- **Search** (`Ctrl+K` or `/`): pages, products/SKU, orders (by number), team, tasks, cost items, help.
- **Payouts**: calendar, money in transit, next payout countdown, 30-day cash forecast, bank reconciliation.
- **Fees made clear**: "How much will I get" calculator with a waterfall and a 3-marketplace comparison, tariff tables, fee-increase simulator, payout rules.
- Unit economics, break-even and recommended price, ABC analysis, profit-illusion detector, anomaly finder, lost-revenue risk, frozen stock.
- **Admin panel** (director only): team CRUD (invite, edit role, block, delete), products CRUD, marketplace connections (3-step API-key wizard), audit log, role rights.
- Seller registration, several stores per user, store switcher.
- Live exchange rates ₸ / ₽ / $ / € (free API, cached; offline → last saved).
- Notifications, guided tour, CSV export (Excel / 1C), PDF via print, CSV import.

## Team and contribution

| Member | Role | Parts |
|---|---|---|
| Ospanova Zarina | Project manager · back-end & data analyst | Project management and requirements; database (16 tables, 10 SQL queries); profit, payout and unit-economics engine (`js/core.js`); AI assistant logic (`js/ai.js`); competitive analysis, SWOT, use-case and ER diagrams |
| Zharylkassyn Tomiris | Front-end developer · UX/UI designer | Interface, design system, logo, light / dark mode; role home screens, charts and payout calendar; Ctrl+K search and notifications; admin panel with CRUD and roles; translations RU / KZ / EN |

## Demo accounts

Password for all accounts: `demo2026` (or just click an account on the login page)

| E-mail | Role |
|---|---|
| dana.sultanova@gmail.com | Director |
| timur.abenov@icloud.com | Analyst |
| aruzhan.kairat@outlook.com | Manager |
| saule.mukhamed@mail.ru | Accountant |
| arman.bekov@yandex.kz | Director of KZ Gadgets (Kaspi only) + analyst in TechHome |

## How to run

- **Online:** https://seller-hub.gt.tc (hosted on InfinityFree).
- **Offline:** open `index.html` in Chrome. The data is bundled in `js/data.js`, so no server or internet is needed. Without internet the fonts fall back to system fonts and exchange rates use the last saved values.
- Settings → "Reset demo data" clears all demo changes.

## Code structure

| File | What it does |
|---|---|
| `index.html` | App shell |
| `assets/style.css` | Design system, light and dark themes |
| `js/i18n.js` | All texts in Russian, Kazakh, English |
| `js/core.js` | State, data model, P&L aggregation, payouts, unit economics, stock, currency |
| `js/ui.js` | Icons, illustrations, charts (SVG), logo, avatars, modal, toast |
| `js/views.js` | Pages: role home screens, payouts, reports, products, fees, stock, tasks, taxes |
| `js/admin.js` | Admin panel, connection wizard, store switcher, settings |
| `js/ai.js` | AI assistant (intents in 3 languages) and daily briefing |
| `js/app.js` | Login / registration, shell, router, search, notifications, tour |
| `js/data.js` | The dataset (built from `data.json` by `dataset/build_js.py`) |
| `dataset/` | SQLite database (16 tables), schema, 10 SQL queries, generators |
| `docs/` | Presentation and screenshots |

## How marketplaces are connected (production design)

The seller creates a **read-only** API key in the marketplace cabinet (Ozon: Settings → Seller API, Client-Id + Api-Key; Wildberries: Profile → Settings → API access, token with Statistics/Finance; Kaspi: Settings → API token, only the company head can create it) and pastes it into the wizard. The server stores the key encrypted, a scheduler pulls orders and accruals every 4 hours, normalises them into `orders` / `transactions` and the dashboards read from the database. Kaspi's API covers orders and products, so Kaspi settlements are also accepted as an uploaded report. In the prototype the key never leaves the browser.

## SQL

Open https://sqliteonline.com → File → Open DB → `dataset/techhome.db`, run a query from `dataset/queries.sql`. Check: `SELECT COUNT(*) FROM orders;` returns 1480.
