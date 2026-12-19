<div align="center">

<img src="docs/logo.png" width="110" alt="Seller Hub logo">

# Seller Hub

**All profit from Ozon, Wildberries and Kaspi.kz — in one window**

[![Live demo](https://img.shields.io/badge/Live_demo-seller--hub.gt.tc-10B981?style=for-the-badge&logo=googlechrome&logoColor=white)](https://seller-hub.gt.tc)
[![Password](https://img.shields.io/badge/demo_password-demo2026-3B82F6?style=for-the-badge)](#-demo-accounts)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Languages](https://img.shields.io/badge/RU_·_KZ_·_EN-8B5CF6?style=flat-square)

*Exam project · Basics of Information Systems · Kazakh-British Technical University · 2026*

</div>

---

## 📸 Screenshots

<table>
<tr>
<td><img src="docs/screenshots/01_home.jpg" alt="Director home"><br><sub><b>Director home</b> — profit, payouts, decisions</sub></td>
<td><img src="docs/screenshots/02_money.jpg" alt="Payouts"><br><sub><b>Payouts</b> — calendar and money in transit</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/03_fees.jpg" alt="Fees"><br><sub><b>Fees</b> — "how much will I get" calculator</sub></td>
<td><img src="docs/screenshots/04_ai.jpg" alt="AI assistant"><br><sub><b>AI assistant</b> — answers in 3 languages</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/05_search.jpg" alt="Search"><br><sub><b>Search</b> — Ctrl+K across products, orders, team</sub></td>
<td><img src="docs/screenshots/06_admin.jpg" alt="Admin panel"><br><sub><b>Admin panel</b> — CRUD and roles</sub></td>
</tr>
</table>

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🏠 | **Home for each role** | Director, analyst, manager, accountant — the key number first, details on click |
| 🤖 | **AI assistant** | Payouts, fees, profit, losing products, stock, ads, tax — in RU / KZ / EN, works offline |
| 📅 | **Payouts** | Calendar, money in transit, next payout countdown, 30-day forecast, bank reconciliation |
| 💸 | **Fees made clear** | "How much will I get" waterfall, 3-marketplace comparison, tariffs, fee simulator |
| 📦 | **Products** | Unit economics, break-even and recommended price, ABC analysis, anomaly finder |
| 🔍 | **Search** | `Ctrl+K` or `/`: pages, products/SKU, orders, team, tasks, help |
| 🛡️ | **Admin panel** | Team and product CRUD, marketplace API-key wizard, audit log, role rights |
| 🌗 | **Design** | Light / dark mode, original illustrations, mobile layout |
| 💱 | **Currencies** | Live rates ₸ / ₽ / $ / €, cached for offline |
| 🔔 | **Extras** | Notifications, guided tour, CSV export (Excel / 1C), PDF, CSV import, several stores per user |

## 👩‍💻 Team

<table>
<tr>
<td align="center" width="50%">
<h3>Ospanova Zarina</h3>
<b>Project manager · back-end & data analyst</b><br><br>
<div align="left">

- Project management, requirements and timeline
- Database: 16 tables, 10 SQL queries
- Profit, payout and unit-economics engine (`js/core.js`)
- AI assistant logic (`js/ai.js`)
- Competitive analysis, SWOT, use-case and ER diagrams

</div>
</td>
<td align="center" width="50%">
<h3>Zharylkassyn Tomiris</h3>
<b>Front-end developer · UX/UI designer</b><br><br>
<div align="left">

- Interface, design system, logo, light / dark mode
- Role home screens, charts and payout calendar
- Ctrl+K search and notifications
- Admin panel with CRUD and role-based access
- Translations RU / KZ / EN

</div>
</td>
</tr>
</table>

## 🔑 Demo accounts

Password for all accounts: **`demo2026`** (or just click an account on the login page)

| | E-mail | Role |
|---|---|---|
| 👩‍💼 | dana.sultanova@gmail.com | ![](https://img.shields.io/badge/Director-3B82F6?style=flat-square) |
| 🧑‍🔬 | timur.abenov@icloud.com | ![](https://img.shields.io/badge/Analyst-8B5CF6?style=flat-square) |
| 👩‍💻 | aruzhan.kairat@outlook.com | ![](https://img.shields.io/badge/Manager-10B981?style=flat-square) |
| 👩‍🏫 | saule.mukhamed@mail.ru | ![](https://img.shields.io/badge/Accountant-F59E0B?style=flat-square) |
| 🧑‍💼 | arman.bekov@yandex.kz | ![](https://img.shields.io/badge/Director_KZ_Gadgets_+_Analyst_TechHome-0EA5E9?style=flat-square) |

## 🧩 Architecture

```mermaid
flowchart LR
    U([👤 User]) --> UI[🎨 Interface<br/>index.html · ui.js · views.js]
    UI --> AD[🛡️ Admin panel<br/>admin.js]
    UI --> AI[🤖 AI assistant<br/>ai.js]
    UI --> CO[⚙️ Profit engine<br/>core.js]
    AI --> CO
    AD --> CO
    CO --> DB[(🗄️ Data<br/>data.js · SQLite)]
    MP[🛒 Ozon · WB · Kaspi API] -. read-only key .-> DB
    style UI fill:#D1FAE5,stroke:#10B981
    style CO fill:#DBEAFE,stroke:#3B82F6
    style AI fill:#EDE9FE,stroke:#8B5CF6
    style AD fill:#FEF3C7,stroke:#F59E0B
    style DB fill:#E0F2FE,stroke:#0EA5E9
```

## 🚀 How to run

- 🌐 **Online:** https://seller-hub.gt.tc (hosted on InfinityFree)
- 💻 **Offline:** open `index.html` in Chrome. The data is bundled in `js/data.js`, so no server or internet is needed.
- ♻️ Settings → "Reset demo data" clears all demo changes.

## 📁 Code structure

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
| `docs/` | Presentation, logo and screenshots |

## 🔌 How marketplaces are connected

> The seller creates a **read-only** API key in the marketplace cabinet and pastes it into the 3-step wizard.

| Marketplace | Where to get the key |
|---|---|
| ![](https://img.shields.io/badge/Ozon-005BFF?style=flat-square) | Settings → Seller API → Client-Id + Api-Key |
| ![](https://img.shields.io/badge/Wildberries-CB11AB?style=flat-square) | Profile → Settings → API access → token with Statistics / Finance |
| ![](https://img.shields.io/badge/Kaspi-F14635?style=flat-square) | Settings → API token (only the company head can create it) |

The server stores the key encrypted, a scheduler pulls orders and accruals every 4 hours and normalises them into `orders` / `transactions`; the dashboards read from the database. Kaspi settlements can also be uploaded as a report file. In the prototype the key never leaves the browser.

## 🗄️ SQL

Open https://sqliteonline.com → File → Open DB → `dataset/techhome.db` and run a query from `dataset/queries.sql`.
Check: `SELECT COUNT(*) FROM orders;` returns **1480**.

---

<div align="center"><sub>Made with 💚 by Ospanova Zarina & Zharylkassyn Tomiris · KBTU 2026</sub></div>
