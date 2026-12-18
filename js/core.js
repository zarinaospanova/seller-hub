/* Seller Hub — core: state, data model, calculations.
   All money in the dataset is in tenge (KZT). Display currency is converted at the end (fmtMoney). */
'use strict';
const D = window.SP_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
};
const pct = (a, b) => b ? a / b * 100 : 0;
const sum = a => a.reduce((s, x) => s + x, 0);

/* ---------- app state ---------- */
const S = {
  lang: LS.get('sp_lang', 'ru'), theme: LS.get('sp_theme', 'light'), cur: LS.get('sp_cur', 'KZT'),
  rates: LS.get('sp_rates', { RUB: 6.3, USD: 515, EUR: 600, date: null, live: false }),
  user: null, uname: '', store: 'techhome', role: 'director',
  preset: 'p30', P: { a: 0, b: 0 }, view: 'home',
  tax: LS.get('sp_tax', 4), goal: LS.get('sp_goal', 1500000)
};

/* ---------- i18n ---------- */
const LI = { ru: 0, kk: 1, en: 2 };
function t(key, vars) {
  const e = I18N[key]; let s = e ? (e[LI[S.lang]] ?? e[0]) : key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  return s;
}
const LOC = () => ({ ru: 'ru-RU', kk: 'ru-RU', en: 'en-GB' }[S.lang]); // Kazakh uses the same digit grouping as Russian (1 234 567)
const nf = (n, d = 0) => Number(n || 0).toLocaleString(LOC(), { maximumFractionDigits: d, minimumFractionDigits: 0 });
const p1 = n => nf(n, 1) + '%';
const SYM = { KZT: '₸', RUB: '₽', USD: '$', EUR: '€' };
const toCur = v => S.cur === 'KZT' ? v : v / S.rates[S.cur];
/* money: full = 1 234 567 ₸ ; short = 1,2 млн ₸ */
function money(v, { short = false, sign = false } = {}) {
  let x = toCur(v); const neg = x < 0; x = Math.abs(x); let s;
  if (short && x >= 1e6) s = nf(x / 1e6, 1) + ' ' + t('mln');
  else if (short && x >= 1e4) s = nf(x / 1e3, 0) + ' ' + t('k');
  else s = nf(x, S.cur === 'KZT' || S.cur === 'RUB' ? 0 : 2);
  return (neg ? '−' : sign ? '+' : '') + s + ' ' + SYM[S.cur];
}

/* ---------- reference data ---------- */
const MPS = { 1: { name: 'Ozon', c: '#2f6bff' }, 2: { name: 'Wildberries', c: '#a63ce8' }, 3: { name: 'Kaspi', c: '#f04438' } };
const mpName = id => MPS[id].name;
const SCMP = {}, SCODE = {}, FGRP = {}, FCODE = {}, FSIDE = {};
D.schemes.forEach(s => { SCMP[s[0]] = s[1]; SCODE[s[0]] = s[2]; });
D.fees.forEach(f => { FGRP[f[0]] = f[2]; FCODE[f[0]] = f[1]; FSIDE[f[0]] = f[3]; });
const VARG = ['Commission', 'Advertising', 'Payment fees', 'Subscriptions']; // costs that grow with the price
const GROUPS = D.groups;
const GC = { Revenue: '#16a34a', Commission: '#3b82f6', Logistics: '#14b8a6', 'MP storage': '#67e8f9', Advertising: '#8b5cf6', Subscriptions: '#c4b5fd', 'Payment fees': '#94a3b8', Returns: '#fb923c', Fines: '#ef4444', 'Own warehouse': '#0ea5e9', 'Own delivery': '#7dd3fc', Bonuses: '#84cc16', COGS: '#475569', Tax: '#64748b' };

/* ---------- days: dataset dates are fixed; days after its end up to yesterday are filled like a daily sync would ---------- */
const DAY = [], MON = [];
(function extendDays() {
  const st = Date.parse(D.start + 'T00:00:00Z'), nd0 = D.nd, now = new Date();
  const yest = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - 864e5;
  const ext = Math.max(0, Math.round((yest - st) / 864e5) - (nd0 - 1));
  for (let i = 0; i < nd0 + ext; i++) DAY.push(new Date(st + i * 864e5).toISOString().slice(0, 10));
  if (ext > 0) {
    const edge = i => DAY[i].slice(8) === '01' || (DAY[i + 1] && DAY[i + 1].slice(8) === '01');
    const byDay = O => { const m = new Map(); O.d.forEach((d, i) => (m.get(d) || m.set(d, []).get(d)).push(i)); return m; };
    const tm = byDay(D.tx), om = byDay(D.od);
    for (let j = nd0; j < nd0 + ext; j++) {
      let src = j - 7; while (src >= nd0 || edge(src)) src -= 7;
      for (const i of tm.get(src) || []) for (const k in D.tx) D.tx[k].push(k === 'd' ? j : D.tx[k][i]);
      for (const i of om.get(src) || []) for (const k in D.od) D.od[k].push(k === 'd' ? j : D.od[k][i]);
    }
  }
  D.nd = DAY.length;
  const months = [...new Set(DAY.map(d => d.slice(0, 7)))]; D.months = months;
  DAY.forEach((d, i) => MON[i] = months.indexOf(d.slice(0, 7)));
})();
const LAST = () => D.nd - 1;
const todayISO = () => { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())).toISOString().slice(0, 10); };
const dateAdd = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const dow = iso => (new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7; // Monday = 0
const monthNames = () => t('monthsShort').split(',');
const dLabel = iso => +iso.slice(8) + ' ' + monthNames()[+iso.slice(5, 7) - 1];
const dLabelY = iso => dLabel(iso) + ' ' + iso.slice(0, 4);
const monLabel = ym => monthNames()[+ym.slice(5) - 1] + ' ' + ym.slice(2, 4);

/* ---------- stores, users, roles (demo database; the role is read from membership, not from the e-mail) ---------- */
const PASS = 'demo2026';
const STORES0 = { techhome: { name: 'TechHome', conn: [1, 2, 3] }, kzg: { name: 'KZ Gadgets', conn: [3] } };
const USERS0 = {
  'dana.sultanova@gmail.com': { name: 'Dana Sultanova', mem: [{ s: 'techhome', r: 'director' }] },
  'timur.abenov@icloud.com': { name: 'Timur Abenov', mem: [{ s: 'techhome', r: 'analyst' }] },
  'aruzhan.kairat@outlook.com': { name: 'Aruzhan Kairat', mem: [{ s: 'techhome', r: 'manager' }] },
  'saule.mukhamed@mail.ru': { name: 'Saule Mukhamed', mem: [{ s: 'techhome', r: 'accountant' }] },
  'arman.bekov@yandex.kz': { name: 'Arman Bekov', mem: [{ s: 'kzg', r: 'director' }, { s: 'techhome', r: 'analyst' }] }
};
const ROLES = ['director', 'analyst', 'manager', 'accountant'];
const NAV = {
  director: ['home', 'money', 'reports', 'products', 'fees', 'admin'],
  analyst: ['home', 'reports', 'products', 'stock', 'fees', 'tasks'],
  manager: ['home', 'tasks', 'products', 'stock', 'fees'],
  accountant: ['home', 'money', 'reports', 'docs', 'tasks', 'fees']
};
const stores = () => ({ ...STORES0, ...LS.get('sp_stores', {}) });
const storeName = id => (stores()[id] || {}).name || id;
/* members = demo users + people added in the admin panel; edits/blocks/deletes are stored as an overlay */
function members(st) {
  const ov = LS.get('sp_mem_' + st, {}); const out = [];
  for (const [e, u] of Object.entries(USERS0)) for (const m of u.mem) if (m.s === st) out.push({ e, n: u.name, r: m.r, status: 'active', base: true });
  for (const [e, m] of Object.entries(LS.get('sp_users', {}))) for (const x of m.mem || []) if (x.s === st) out.push({ e, n: m.name, r: x.r, status: 'active', base: true });
  for (const [e, o] of Object.entries(ov)) {
    const i = out.findIndex(x => x.e === e);
    if (o.deleted) { if (i >= 0) out.splice(i, 1); continue; }
    if (i >= 0) Object.assign(out[i], o); else out.push({ e, n: o.n || e.split('@')[0], r: o.r || 'analyst', status: o.status || 'invited', since: o.since });
  }
  return out;
}
function saveMember(st, e, patch) { const ov = LS.get('sp_mem_' + st, {}); ov[e] = { ...(ov[e] || {}), ...patch }; LS.set('sp_mem_' + st, ov); }
function memberships(email) { const res = []; for (const st in stores()) for (const m of members(st)) if (m.e === email && m.status !== 'blocked') res.push({ s: st, r: m.r, n: m.n }); return res; }
function checkPass(email) { const u = LS.get('sp_users', {})[email]; return u ? u.pass : PASS; }

/* marketplace connections per store */
const conn = (st = S.store) => new Set(LS.get('sp_conn_' + st, (stores()[st] || {}).conn || []));
function setConn(mp, on, st = S.store) { const c = conn(st); on ? c.add(mp) : c.delete(mp); LS.set('sp_conn_' + st, [...c]); }

/* audit log */
function log(action) { const L = LS.get('sp_log_' + S.store, []); L.unshift({ ts: new Date().toISOString(), u: S.uname || S.user, r: S.role, a: action }); LS.set('sp_log_' + S.store, L.slice(0, 200)); }

/* ---------- products: base catalogue + admin edits (cost, price, name, category) + new products ---------- */
const PEDIT = () => LS.get('sp_pedit', {});
const PNEW = () => LS.get('sp_pnew', []);
function products() {
  const ed = PEDIT();
  const base = D.skus.map((s, k) => ({ k, sku: s[0], name: s[1], cat: s[2], cost: s[3], weight: s[4], price: s[5], vol: s[6], base: true, ...(ed[s[0]] || {}) }));
  const extra = PNEW().map(p => ({ ...p, k: null, base: false, ...(ed[p.sku] || {}) }));
  return [...base, ...extra].filter(p => !p.deleted);
}
const costOf = k => { const e = PEDIT()[D.skus[k][0]]; return e && e.cost != null ? e.cost : D.skus[k][3]; };
const catName = c => t('cat' + c);

/* ---------- the main aggregation: transactions + orders → P&L per any key ---------- */
function agg(F, keyFn) {
  const out = new Map(), T = D.tx, O = D.od, C = conn();
  const get = k => { let o = out.get(k); if (!o) { o = { g: Object.fromEntries(GROUPS.map(x => [x, 0])), cogs: 0, n: 0, del: 0, ret: 0, can: 0, units: 0 }; out.set(k, o); } return o; };
  for (let i = 0; i < T.d.length; i++) {
    const d = T.d[i]; if (d < F.a || d > F.b) continue; const mp = T.mp[i], sc = T.sc[i], k = T.k[i];
    if (!C.has(mp) || (F.mp && mp !== F.mp) || (F.k != null && k !== F.k)) continue;
    const key = keyFn({ d, mp, sc, k }); if (key == null) continue; get(key).g[FGRP[T.f[i]]] += T.a[i];
  }
  for (let i = 0; i < O.d.length; i++) {
    const d = O.d[i]; if (d < F.a || d > F.b) continue; const sc = O.sc[i], mp = SCMP[sc], k = O.k[i];
    if (!C.has(mp) || (F.mp && mp !== F.mp) || (F.k != null && k !== F.k)) continue;
    const key = keyFn({ d, mp, sc, k }); if (key == null) continue; const o = get(key), st = O.st[i];
    o.n++; if (st === 0) o.del++; else if (st === 1) o.ret++; else o.can++;
    if (O.cg[i]) { o.units++; o.cogs += costOf(k); }
  }
  for (const o of out.values()) finish(o);
  return out;
}
function finish(o) {
  o.rev = o.g.Revenue;
  o.costs = Object.entries(o.g).filter(([x]) => x !== 'Revenue').reduce((s, [, v]) => s - v, 0);
  o.own = -(o.g['Own warehouse'] + o.g['Own delivery']);
  o.mpk = o.costs - o.own;                 // what the marketplace kept
  o.payout = o.rev - o.mpk;                // what the marketplace transfers
  o.tax = Math.max(0, o.rev) * S.tax / 100;
  o.net = o.rev - o.costs - o.cogs - o.tax;
  o.m = pct(o.net, o.rev);
  o.ads = -o.g.Advertising; o.drr = pct(o.ads, o.rev);
  o.buyout = pct(o.del, o.del + o.ret);
  return o;
}
const empty = () => finish({ g: Object.fromEntries(GROUPS.map(x => [x, 0])), cogs: 0, n: 0, del: 0, ret: 0, can: 0, units: 0 });
const one = F => agg(F, () => 0).get(0) || empty();
const byMp = F => { const m = agg(F, ({ mp }) => mp); return [1, 2, 3].map(id => ({ id, o: m.get(id) || empty() })); };
const prevP = P => { const len = P.b - P.a + 1; return { a: Math.max(0, P.a - len), b: Math.max(0, P.a - 1) }; };

/* ---------- periods ---------- */
function setPreset(p, a, b) {
  S.preset = p; const e = LAST();
  if (p === 'p7') S.P = { a: e - 6, b: e }; else if (p === 'p30') S.P = { a: e - 29, b: e };
  else if (p === 'p90') S.P = { a: e - 89, b: e }; else if (p === 'py') S.P = { a: Math.max(0, e - 364), b: e };
  else if (p === 'pm') { let x = e; while (x > 0 && MON[x - 1] === MON[e]) x--; S.P = { a: x, b: e }; }
  else if (p === 'pc') S.P = { a: Math.max(0, a), b: Math.min(e, b) };
}
const perLabel = (P = S.P) => dLabel(DAY[P.a]) + ' – ' + dLabelY(DAY[P.b]);

/* ---------- health index 0–100 per marketplace ---------- */
function health(o) {
  if (!o || !o.rev) return null; const lin = (x, good, bad, max) => Math.max(0, Math.min(max, max * (x - bad) / (good - bad)));
  const ad = pct(-o.g.Advertising, o.rev), rr = pct(o.ret, o.del + o.ret), st = pct(-(o.g['MP storage'] + o.g['Own warehouse']), o.rev), fi = pct(-o.g.Fines, o.rev);
  const parts = { margin: lin(o.m, 15, -10, 40), ads: lin(ad, 5, 15, 15), returns: lin(rr, 3, 15, 15), storage: lin(st, 3, 12, 15), fines: lin(fi, .1, 1, 15) };
  return { score: Math.round(sum(Object.values(parts))), raw: { margin: o.m, ads: ad, returns: rr, storage: st, fines: fi } };
}
const hcol = s => s >= 70 ? 'var(--pos)' : s >= 45 ? 'var(--warn)' : 'var(--neg)';

/* ---------- payouts: Kaspi daily, Ozon twice a month (1–15 → 20th, 16–end → 5th), WB weekly (Mon–Sun → Wednesday) ---------- */
let _pay = null, _payKey = '';
function payouts() {
  const key = [...conn()].join() + S.store; if (_pay && _payKey === key) return _pay;
  const T = D.tx, ev = new Map(), C = conn();
  for (let i = 0; i < T.d.length; i++) {
    const mp = T.mp[i]; if (!C.has(mp) || FSIDE[T.f[i]] !== 'marketplace') continue;
    const iso = DAY[T.d[i]]; let pd, a, b;
    if (mp === 3) { pd = dateAdd(iso, 1); a = b = iso; }
    else if (mp === 1) {
      const y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8);
      if (d <= 15) { pd = iso.slice(0, 8) + '20'; a = iso.slice(0, 8) + '01'; b = iso.slice(0, 8) + '15'; }
      else { const ny = m === 12 ? y + 1 : y, nm = String(m === 12 ? 1 : m + 1).padStart(2, '0'); pd = ny + '-' + nm + '-05'; a = iso.slice(0, 8) + '16'; b = dateAdd(ny + '-' + nm + '-01', -1); }
    } else { const ws = dateAdd(iso, -dow(iso)); a = ws; b = dateAdd(ws, 6); pd = dateAdd(b, 3); }
    const k = mp + '|' + pd; const e = ev.get(k) || { mp, date: pd, a: 0, from: a, to: b }; e.a += T.a[i]; ev.set(k, e);
  }
  _payKey = key; _pay = [...ev.values()].sort((x, y) => x.date < y.date ? -1 : 1); return _pay;
}
function upcomingPayouts() { const td = todayISO(); return payouts().filter(e => e.date >= td); }
function nextPayout(mp) { return upcomingPayouts().find(e => !mp || e.mp === mp); }
/* demo bank statement: what actually arrived (two transfers differ, as happens with late fines) */
function received(e) { const h = (e.date.charCodeAt(9) + e.mp * 7 + e.date.charCodeAt(6)) % 23; return h === 3 ? Math.round(e.a * 0.988) : h === 11 ? Math.round(e.a - 14500) : e.a; }

/* ---------- unit economics (per delivered unit) ---------- */
function unit(o) {
  if (!o || o.del < 1 || o.rev <= 0) return null; const u = o.del; let v = 0, f = 0;
  for (const [g, val] of Object.entries(o.g)) { if (g === 'Revenue') continue; if (VARG.includes(g)) v += -val; else f += -val; }
  const price = o.rev / u, vs = v / o.rev, fx = f / u + o.cogs / u, ts = S.tax / 100;
  const at = p => p - p * vs - fx - p * ts; const priceFor = m => { const den = 1 - vs - ts - m; return den > 0 ? fx / den : Infinity; };
  return { price, vs, fx, at, priceFor, be: priceFor(0), u };
}
/* calculator model for "how much will I get": historical shares of each cost for this product on this marketplace (or its category) */
function feeModel(mp, k) {
  const W = { a: Math.max(0, LAST() - 179), b: LAST() };
  let o = agg({ ...W, mp, k }, () => 0).get(0);
  if (!o || o.del < 3) { const cat = D.skus[k][2]; o = agg({ ...W, mp }, ({ k: kk }) => kk >= 0 && D.skus[kk][2] === cat ? 0 : null).get(0); }
  if (!o || o.del < 1 || o.rev <= 0) return null;
  const u = o.del, sh = g => -o.g[g] / o.rev, per = g => -o.g[g] / u;
  return {
    commission: sh('Commission'), payment: sh('Payment fees'), ads: sh('Advertising'), subs: sh('Subscriptions'),
    logistics: per('Logistics') + per('Own delivery'), storage: per('MP storage') + per('Own warehouse'), returns: per('Returns'), fines: per('Fines'), bonus: -per('Bonuses')
  };
}
function calc(mp, k, price, extraPP = 0) {
  const M = feeModel(mp, k); if (!M) return null; const cost = costOf(k);
  const lines = [
    ['commission', -price * (M.commission + extraPP / 100)], ['payment', -price * M.payment], ['ads', -price * (M.ads + M.subs)],
    ['logistics', -M.logistics], ['storage', -M.storage], ['returns', -(M.returns + M.fines - M.bonus)],
    ['tax', -price * S.tax / 100], ['cogs', -cost]
  ];
  const net = price + sum(lines.map(l => l[1])); const payout = price + sum(lines.slice(0, 6).map(l => l[1]));
  return { price, lines, net, payout, m: pct(net, price), rate: rateOf(mp, k) };
}
function rateOf(mp, k, code) {
  const cat = D.cats[D.skus[k][2] - 1]; const r = D.rates.filter(x => x[0] === mp && x[2] === cat && (!code || x[1] === code));
  return r.length ? r[0][3] : null;
}

/* ---------- stock ---------- */
function stockRows() {
  const C = conn(), O = D.od, e = LAST(), sales = new Map();
  for (let i = 0; i < O.d.length; i++) { if (O.d[i] < e - 29 || O.st[i] === 2) continue; const key = O.sc[i] * 1000 + O.k[i]; sales.set(key, (sales.get(key) || 0) + 1); }
  return D.stock_now.filter(([sc]) => C.has(SCMP[sc])).map(([sc, k, q]) => {
    const r = (sales.get(sc * 1000 + k) || 0) / 30, days = r ? q / r : Infinity, price = D.skus[k][5];
    const lead = 14, need = Math.max(0, Math.ceil(r * (30 + lead) - q));
    return { sc, mp: SCMP[sc], k, q, r, days, frozen: q * costOf(k), slow: days > 90, lost: days < lead ? (lead - days) * r * price : 0, need };
  });
}

/* ---------- tasks ---------- */
const TASKS0 = [
  { id: 't1', ti: 'task1', who: 'manager', st: 'doing', due: 3, by: 'analyst' },
  { id: 't2', ti: 'task2', who: 'manager', st: 'new', due: 5, by: 'analyst' },
  { id: 't3', ti: 'task3', who: 'accountant', st: 'new', due: 2, by: 'director' }
];
/* who may give tasks to whom: the director to everyone, the analyst to the manager; others only work on their own tasks */
const ASSIGN = { director: ['analyst', 'manager', 'accountant'], analyst: ['manager'] };
const tasks = () => LS.get('sp_tasks_' + S.store, S.store === 'techhome' ? TASKS0 : []);
const saveTasks = T => LS.set('sp_tasks_' + S.store, T);
const taskTitle = x => x.ti ? t(x.ti) : x.title;

/* ---------- currency rates (live from a free API, cached; offline → last saved values) ---------- */
async function loadRates() {
  const today = todayISO(); if (S.rates.date === today && S.rates.live) return;
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/KZT', { cache: 'no-store' }); const j = await r.json();
    if (j && j.rates && j.rates.RUB) { S.rates = { RUB: 1 / j.rates.RUB, USD: 1 / j.rates.USD, EUR: 1 / j.rates.EUR, date: today, live: true }; LS.set('sp_rates', S.rates); }
  } catch { S.rates.live = false; }
}
