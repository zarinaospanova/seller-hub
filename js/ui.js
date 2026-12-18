/* Seller Hub — UI building blocks: icons, illustrations, charts, modal, toast */
'use strict';
const ICON = {
  home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  money: 'M3 7h18v10H3zM7 12h.01M17 12h.01M12 9.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z',
  reports: 'M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h5',
  products: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  fees: 'M19 5L5 19M7.5 5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM16.5 14a2.5 2.5 0 110 5 2.5 2.5 0 010-5z',
  stock: 'M4 20V9l8-5 8 5v11M8 20v-6h8v6M8 17h8',
  tasks: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  admin: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  docs: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3',
  search: 'M11 4a7 7 0 110 14 7 7 0 010-14zM21 21l-5-5',
  bell: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20a2 2 0 004 0',
  sun: 'M12 8a4 4 0 110 8 4 4 0 010-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
  gear: 'M12 9a3 3 0 110 6 3 3 0 010-6zM19 12l2-1-1-3-2 .3-1.4-1.4L17 5l-3-1-1 2h-2L10 4 7 5l.3 2L6 8.4 4 8l-1 3 2 1v0l-2 1 1 3 2-.3L7.4 17 7 19l3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .4 1-3z',
  logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  send: 'M4 12l16-8-6 16-2-6z',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  info: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 110 18 9 9 0 010-18z',
  link: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  check: 'M5 12l5 5 9-10',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  play: 'M8 5l11 7-11 7z',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3',
  refresh: 'M20 11a8 8 0 10-2.3 5.7M20 4v7h-7',
  store: 'M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6'
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n] || ''}"/></svg>`;
const mpDot = id => `<i class="dot" style="background:${MPS[id].c}"></i>`;
const mpChip = id => `<span class="mpchip">${mpDot(id)}${esc(mpName(id))}</span>`;

/* ---------- original illustrations (isometric parcels, coins, calendar, assistant orb) ---------- */
function box(x, y, s, tape, id) {
  const h = s * .58, w = s;
  return `<g transform="translate(${x},${y})">
  <path d="M0 ${h * .5} L${w * .5} 0 L${w} ${h * .5} L${w * .5} ${h} Z" fill="url(#bxTop${id})"/>
  <path d="M0 ${h * .5} L${w * .5} ${h} L${w * .5} ${h + s * .62} L0 ${h * .5 + s * .62} Z" fill="#e7b874"/>
  <path d="M${w} ${h * .5} L${w * .5} ${h} L${w * .5} ${h + s * .62} L${w} ${h * .5 + s * .62} Z" fill="#d49d55"/>
  <path d="M${w * .2} ${h * .35} L${w * .7} ${h * .85} L${w * .8} ${h * .8} L${w * .3} ${h * .3} Z" fill="${tape}" opacity=".95"/>
  <path d="M${w * .5} ${h} L${w * .5} ${h + s * .62}" stroke="#c98f4a" stroke-width="1"/>
  <defs><linearGradient id="bxTop${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d79f"/><stop offset="1" stop-color="#f0c27f"/></linearGradient></defs></g>`;
}
const ILL = {
  hero: () => `<svg viewBox="0 0 520 420" class="ill" aria-hidden="true">
    <defs><linearGradient id="rib1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#60a5fa"/></linearGradient>
    <linearGradient id="rib2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5b4fc"/><stop offset="1" stop-color="#6ee7b7"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="270" cy="210" r="200" fill="url(#glow)"/>
    <path d="M40 260 C140 120 230 360 330 220 S470 120 500 150" fill="none" stroke="url(#rib1)" stroke-width="26" stroke-linecap="round" class="float2"/>
    <path d="M70 120 C170 250 270 60 360 170 S450 330 490 290" fill="none" stroke="url(#rib2)" stroke-width="18" stroke-linecap="round" opacity=".85" class="float3"/>
    <g class="float1">${box(70, 230, 150, MPS[1].c, 'a')}</g>
    <g class="float2">${box(320, 70, 110, MPS[2].c, 'b')}</g>
    <g class="float3">${box(330, 250, 90, MPS[3].c, 'c')}</g>
    <g class="float1"><circle cx="250" cy="110" r="22" fill="#fbbf24"/><circle cx="250" cy="110" r="15" fill="none" stroke="#f59e0b" stroke-width="3"/><text x="250" y="117" text-anchor="middle" font-size="18" font-weight="800" fill="#b45309">₸</text></g>
  </svg>`,
  coins: () => `<svg viewBox="0 0 120 100" class="ill sm" aria-hidden="true"><ellipse cx="60" cy="86" rx="44" ry="8" fill="currentColor" opacity=".08"/>
    ${[0, 1, 2, 3].map(i => `<ellipse cx="44" cy="${78 - i * 10}" rx="24" ry="8" fill="#f59e0b"/><ellipse cx="44" cy="${74 - i * 10}" rx="24" ry="8" fill="#fbbf24"/>`).join('')}
    ${[0, 1].map(i => `<ellipse cx="82" cy="${80 - i * 10}" rx="20" ry="7" fill="#10b981"/><ellipse cx="82" cy="${76 - i * 10}" rx="20" ry="7" fill="#34d399"/>`).join('')}
    <text x="44" y="47" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">₸</text></svg>`,
  calendar: () => `<svg viewBox="0 0 120 100" class="ill sm" aria-hidden="true"><rect x="20" y="18" width="80" height="70" rx="12" fill="#fff" stroke="#c7d7f5" stroke-width="2"/><rect x="20" y="18" width="80" height="20" rx="12" fill="url(#calg)"/><rect x="20" y="30" width="80" height="8" fill="url(#calg)"/>
    <defs><linearGradient id="calg" x1="0" x2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
    ${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${28 + c * 14}" y="${44 + r * 10}" width="9" height="6" rx="2" fill="${r === 2 && c === 3 ? '#10b981' : '#e5edf9'}"/>`).join('')).join('')}
    <circle cx="94" cy="80" r="14" fill="#10b981"/><path d="M88 80l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  empty: () => `<svg viewBox="0 0 160 120" class="ill sm" aria-hidden="true"><ellipse cx="80" cy="108" rx="54" ry="8" fill="currentColor" opacity=".07"/>${box(40, 26, 80, '#94a3b8', 'e')}</svg>`,
  orb: (s = 36) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="orbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs><circle cx="20" cy="20" r="19" fill="url(#orbg)"/><circle cx="14" cy="18" r="3" fill="#fff"/><circle cx="26" cy="18" r="3" fill="#fff"/><path d="M13 25q7 6 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`
};

/* ---------- charts (plain SVG, responsive by viewBox) ---------- */
function spark(vals, color = 'var(--pri)', w = 120, h = 36) {
  if (!vals.length) return ''; const mn = Math.min(...vals, 0), mx = Math.max(...vals, 1), sx = w / Math.max(1, vals.length - 1), sy = v => h - 3 - (v - mn) / (mx - mn || 1) * (h - 6);
  const d = vals.map((v, i) => (i ? 'L' : 'M') + (i * sx).toFixed(1) + ' ' + sy(v).toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${w} ${h} L0 ${h} Z" fill="${color}" opacity=".12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2"/></svg>`;
}
function ring(score, size = 96, label = '') {
  const r = size / 2 - size * .09, c = 2 * Math.PI * r, w = size * .1, f = score == null ? 0 : Math.max(0, Math.min(100, score)) / 100, col = score == null ? 'var(--mut)' : hcol(score);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label)} ${score ?? '—'}/100"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--soft)" stroke-width="${w}"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ringarc"/>
  <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-size="${size * .28}" font-weight="800" fill="var(--ink)">${score ?? '—'}</text></svg>`;
}
/* bars with negatives; labels = array of strings; tip = fn(i) */
function barChart(vals, labels, { h = 240, color = 'var(--pos)', neg = 'var(--neg)', tip = i => money(vals[i]), avg = true } = {}) {
  const W = 960, pad = { l: 8, r: 8, t: 14, b: 26 }, n = vals.length, mx = Math.max(...vals, 0), mn = Math.min(...vals, 0), rng = mx - mn || 1;
  const y = v => pad.t + (mx - v) / rng * (h - pad.t - pad.b), bw = (W - pad.l - pad.r) / n;
  const step = Math.ceil(n / 8); const av = sum(vals) / (n || 1);
  return `<svg viewBox="0 0 ${W} ${h}" class="chart" role="img">
   <line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>
   ${vals.map((v, i) => `<rect x="${pad.l + i * bw + bw * .15}" y="${Math.min(y(v), y(0))}" width="${Math.max(1, bw * .7)}" height="${Math.max(1, Math.abs(y(v) - y(0)))}" rx="${Math.min(4, bw * .3)}" fill="${v >= 0 ? color : neg}"><title>${esc(labels[i])}: ${esc(tip(i))}</title></rect>`).join('')}
   ${avg ? `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(av)}" y2="${y(av)}" stroke="var(--mut)" stroke-dasharray="4 4"/>` : ''}
   ${labels.map((l, i) => i % step ? '' : `<text x="${pad.l + i * bw + bw / 2}" y="${h - 8}" text-anchor="middle" font-size="12" fill="var(--mut)">${esc(l)}</text>`).join('')}
  </svg>`;
}
/* multi-series line; series = [{name,color,vals}] */
function lineChart(series, labels, { h = 260, fmt = v => money(v, { short: true }) } = {}) {
  const W = 960, pad = { l: 10, r: 86, t: 16, b: 28 }, all = series.flatMap(s => s.vals), mx = Math.max(...all, 0), mn = Math.min(...all, 0), rng = mx - mn || 1, n = labels.length;
  const x = i => pad.l + i * (W - pad.l - pad.r) / Math.max(1, n - 1), y = v => pad.t + (mx - v) / rng * (h - pad.t - pad.b), step = Math.ceil(n / 8);
  const ends = series.map(s => ({ s, y: y(s.vals[s.vals.length - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
  return `<svg viewBox="0 0 ${W} ${h}" class="chart" role="img">
   <line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>
   ${series.map(s => { const d = s.vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linejoin="round" class="draw"/>${s.vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="7" fill="transparent"><title>${esc(s.name)} · ${esc(labels[i])}: ${esc(fmt(v))}</title></circle>`).join('')}`; }).join('')}
   ${ends.map(e => `<text x="${x(n - 1) + 8}" y="${e.y + 4}" font-size="13" font-weight="800" fill="${e.s.color}">${esc(fmt(e.s.vals[e.s.vals.length - 1]))}</text>`).join('')}
   ${labels.map((l, i) => i % step ? '' : `<text x="${x(i)}" y="${h - 8}" text-anchor="${i === 0 ? 'start' : 'middle'}" font-size="12" fill="var(--mut)">${esc(l)}</text>`).join('')}
  </svg>`;
}
/* "out of 100 ₸" stacked bar */
function stack(parts) {
  const tot = sum(parts.map(p => Math.max(0, p.v))) || 1;
  return `<div class="stackbar">${parts.filter(p => p.v > 0).map(p => `<span style="width:${p.v / tot * 100}%;background:${p.c}" title="${esc(p.n)}: ${nf(p.v / tot * 100, 0)}%"></span>`).join('')}</div>
  <div class="legend">${parts.filter(p => p.v > 0).map(p => `<span><i class="dot" style="background:${p.c}"></i>${esc(p.n)} <b>${nf(p.v / tot * 100, 0)}</b></span>`).join('')}</div>`;
}
/* waterfall: from price down to what is left (handles a negative result) */
function waterfall(start, lines, startLabel, endLabel) {
  const W = 960, L = 210, R = 120, rowH = 34, h = (lines.length + 2) * rowH + 8; let cum = start, lo = 0;
  lines.forEach(([, v]) => { cum += v; lo = Math.min(lo, cum); });
  const X = v => L + (v - lo) / (start - lo || 1) * (W - L - R), bar = (y, a, b, fill, op = 1) => `<rect x="${Math.min(X(a), X(b))}" y="${y}" width="${Math.max(2, Math.abs(X(b) - X(a)))}" height="20" rx="6" fill="${fill}" opacity="${op}"/>`;
  const lab = (y, xv, txt, col, w = 600) => `<text x="${xv + 6}" y="${y + 15}" font-size="12.5" font-weight="${w}" fill="${col}">${esc(txt)}</text>`;
  let cur = start, out = `<text x="0" y="22" font-size="13" font-weight="700" fill="var(--ink)">${esc(startLabel)}</text>${bar(8, 0, start, 'var(--pos)')}${lab(8, X(start), money(start), 'var(--ink)', 800)}`;
  if (lo < 0) out += `<line x1="${X(0)}" x2="${X(0)}" y1="4" y2="${h - 4}" stroke="var(--line)" stroke-dasharray="3 3"/>`;
  lines.forEach(([n, v], i) => { const y = (i + 1) * rowH + 8, nx = cur + v; out += `<text x="0" y="${y + 14}" font-size="13" fill="var(--mut)">${esc(n)}</text>${bar(y, cur, nx, v < 0 ? 'var(--neg)' : 'var(--pos)', .85)}${lab(y, Math.max(X(cur), X(nx)), money(v), 'var(--mut)')}`; cur = nx; });
  const yE = (lines.length + 1) * rowH + 8;
  out += `<text x="0" y="${yE + 14}" font-size="13" font-weight="800" fill="var(--ink)">${esc(endLabel)}</text>${bar(yE, 0, cur, cur >= 0 ? 'url(#wfg)' : 'var(--neg)')}${lab(yE, Math.max(X(0), X(cur)), money(cur), cur >= 0 ? 'var(--pos)' : 'var(--neg)', 800)}`;
  return `<svg viewBox="0 0 ${W} ${h}" class="chart wf" role="img"><defs><linearGradient id="wfg" x1="0" x2="1"><stop offset="0" stop-color="#10b981"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>${out}</svg>`;
}

/* ---------- small components ---------- */
const delta = (cur, prev, inv = false) => {
  if (!prev) return ''; const d = (cur - prev) / Math.abs(prev) * 100; if (!isFinite(d)) return '';
  const good = inv ? d < 0 : d > 0; return `<span class="delta ${good ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${nf(Math.abs(d), 0)}%</span>`;
};
const dpp = (cur, prev) => { if (prev == null) return ''; const d = cur - prev; return `<span class="delta ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${nf(Math.abs(d), 1)} ${t('pp')}</span>`; };
const tip = key => `<button class="tipb" type="button" data-tip="${esc(t(key))}" aria-label="${esc(t('whatIs'))}">${ic('info', 15)}</button>`;
function kpi(label, value, { sub = '', tipKey = '', cls = '', sp = '' } = {}) {
  return `<div class="kpi ${cls}"><div class="kl">${esc(label)}${tipKey ? tip(tipKey) : ''}</div><div class="kv num">${value}</div><div class="ks">${sub}</div>${sp}</div>`;
}
function toast(msg, kind = 'ok') {
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = ic(kind === 'ok' ? 'check' : 'alert', 18) + '<span>' + esc(msg) + '</span>';
  $('#toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3000);
}
function modal(title, body, { wide = false, onOpen } = {}) {
  const m = $('#modal'); m.innerHTML = `<div class="mback" data-close></div><div class="mbox ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mhead"><h2>${esc(title)}</h2><button class="iconbtn" data-close aria-label="${esc(t('close'))}">${ic('close')}</button></div><div class="mbody">${body}</div></div>`;
  m.hidden = false; m.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal); onOpen && onOpen(m);
  const f = m.querySelector('input,select,button:not([data-close])'); f && f.focus();
}
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
const segmented = (name, opts, val) => `<div class="seg" role="group" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v == val}">${l}</button>`).join('')}</div>`;
const emptyState = (title, text, btn = '') => `<div class="emptyst">${ILL.empty()}<h3>${esc(title)}</h3><p class="mut">${esc(text)}</p>${btn}</div>`;

/* own confirm / prompt dialogs (browser alert/confirm/prompt are blocked inside embedded frames) */
function askYes(msg) {
  return new Promise(res => { let done = false; const fin = v => { if (done) return; done = true; closeModal(); res(v); };
    modal(t('confirmT'), `<p style="margin-top:0">${esc(msg)}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn alt" id="cfNo">${esc(t('cancel'))}</button><button class="btn danger" id="cfYes">${esc(t('yes'))}</button></div>`, { onOpen: m => {
      m.querySelector('#cfYes').onclick = () => fin(true); m.querySelector('#cfNo').onclick = () => fin(false); m.querySelectorAll('[data-close]').forEach(b => b.onclick = () => fin(false)); } }); });
}
function askText(label) {
  return new Promise(res => { let done = false; const fin = v => { if (done) return; done = true; closeModal(); res(v); };
    modal(label, `<form id="atf"><input class="inp" id="atv" required maxlength="60"><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" class="btn alt" id="atNo">${esc(t('cancel'))}</button><button class="btn">${esc(t('create'))}</button></div></form>`, { onOpen: m => {
      m.querySelector('#atf').onsubmit = e => { e.preventDefault(); fin(m.querySelector('#atv').value.trim()); }; m.querySelector('#atNo').onclick = () => fin(null); m.querySelectorAll('[data-close]').forEach(b => b.onclick = () => fin(null)); setTimeout(() => m.querySelector('#atv').focus(), 30); } }); });
}

/* ---------- Seller Hub logo: a shopping bag with a growth arrow (sales → profit) ---------- */
let _uid = 0; // unique gradient ids: the same svg can sit in a hidden section, whose defs do not render
function LOGO(s = 34) {
  const g = 'lg' + (++_uid);
  return `<svg width="${s}" height="${s}" viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22c493"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
  <path d="M18 17v-3a8 8 0 0116 0v3" fill="none" stroke="url(#${g})" stroke-width="3.5" stroke-linecap="round"/><rect x="8" y="17" width="36" height="30" rx="9" fill="url(#${g})"/>
  <path d="M16 38l7-7 5 4 9-9" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 26h5v5" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
/* ---------- role avatars: friendly cartoon people, one per role ---------- */
const AVA = {
  director: { bg: '#dbeafe', shirt: '#1e3a8a', skin: '#f2c9a0', hair: '#1f2937', long: false },
  analyst: { bg: '#ede9fe', shirt: '#8b5cf6', skin: '#e8b48a', hair: '#7c2d12', long: true },
  manager: { bg: '#ccfbf1', shirt: '#14b8a6', skin: '#f5d0b0', hair: '#111827', long: false },
  accountant: { bg: '#fef3c7', shirt: '#f59e0b', skin: '#d9a57a', hair: '#78350f', long: true }
};
/* the face follows the person (female / male), the colours and prop follow the role */
const FEM = { 'Dana Sultanova': 1, 'Aruzhan Kairat': 1, 'Saule Mukhamed': 1 };
const isFem = n => n ? (FEM[n] ?? /[aаяеe]$/i.test(n.split(' ')[0])) : null;
function avatar(role, s = 32, name) {
  const f = isFem(name), a = { ...(AVA[role] || AVA.director), ...(f == null ? {} : { long: !!f }) }, id = 'av' + (++_uid);
  const hair = a.long
    ? `<path d="M18 30c0-12 6-18 14-18s14 6 14 18c-3-6-8-9-14-9s-11 3-14 9z" fill="${a.hair}"/><path d="M18.5 28c-2.5 9-.5 17 3 22M45.5 28c2.5 9 .5 17-3 22" stroke="${a.hair}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`
    : `<path d="M19 28c0-11 6-16 13-16s13 5 13 16c-3-5-7-7-13-7s-10 2-13 7z" fill="${a.hair}"/>`;
  const prop = {
    director: `<path d="M27 48l5 4 5-4-5 14z" fill="#fff"/><path d="M30.6 50h2.8l1 10-2.4 2.4-2.4-2.4z" fill="#ef4444"/>`,
    analyst: `<circle cx="27" cy="31" r="4.6" fill="none" stroke="#1f2937" stroke-width="1.5"/><circle cx="37" cy="31" r="4.6" fill="none" stroke="#1f2937" stroke-width="1.5"/><path d="M31.6 31h.8" stroke="#1f2937" stroke-width="1.5"/>`,
    manager: `<path d="M18.5 30a13.5 13.5 0 0127 0" fill="none" stroke="#134e4a" stroke-width="2"/><rect x="16.5" y="28.5" width="4" height="7" rx="2" fill="#134e4a"/><rect x="43.5" y="28.5" width="4" height="7" rx="2" fill="#134e4a"/><path d="M45.5 35.5q0 6-8 6.5" stroke="#134e4a" stroke-width="1.6" fill="none"/><circle cx="37" cy="42" r="1.6" fill="#134e4a"/>`,
    accountant: `<circle cx="50" cy="16" r="6" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/><text x="50" y="19" text-anchor="middle" font-size="8" font-weight="800" fill="#92400e" font-family="Arial">₸</text>`
  }[role] || '';
  return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" role="img" aria-label="${esc(t('role_' + role))}"><defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#${id})">
  <rect width="64" height="64" fill="${a.bg}"/><path d="M10 66c2-12 10-18 22-18s20 6 22 18z" fill="${a.shirt}"/><rect x="28" y="40" width="8" height="9" rx="3" fill="${a.skin}"/>
  <circle cx="32" cy="30" r="13" fill="${a.skin}"/>${hair}
  <circle cx="27" cy="31" r="1.8" fill="#1f2937"/><circle cx="37" cy="31" r="1.8" fill="#1f2937"/><circle cx="24" cy="35" r="2" fill="#fb7185" opacity=".35"/><circle cx="40" cy="35" r="2" fill="#fb7185" opacity=".35"/>
  <path d="M28 36q4 3.2 8 0" stroke="#9a3412" stroke-width="1.8" fill="none" stroke-linecap="round"/>${prop}</g></svg>`;
}
