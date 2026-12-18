/* Seller Hub — AI assistant. Understands questions in Russian, Kazakh and English and answers from the store's own data.
   Works offline (rule-based intent recognition + calculations). In production the same intents can be routed to an LLM with these numbers as context. */
'use strict';
const KW = [ // product keywords in 3 languages → regex on product name
  [/пылесос|шаңсорғыш|vacuum/, /vacuum/i], [/робот|robot/, /robot/i], [/телевизор|теледидар|\btv\b|\bтв\b/, / TV/], [/монитор|monitor/, /monitor/i], [/кресл|орындық|chair/, /chair/i],
  [/стол|үстел|desk/, /desk/i], [/блендер|blender/, /blender/i], [/мультиварк|multicooker/, /multicooker/i], [/аэрогрил|фритюр|fryer/, /fryer/i], [/кофе|coffee/, /coffee/i],
  [/обогрев|жылытқыш|heater/, /heater/i], [/вентилятор|желдеткіш|\bfan\b/, /fan$/i], [/очистит|тазартқыш|purifier/, /purifier/i], [/увлажн|ылғал|humidifier/, /humidifier/i],
  [/станци|power station/, /power station/i], [/ибп|\bups\b/, /ups/i], [/весы|таразы|scale/, /scale/i], [/массаж|massage/, /massage/i], [/фен|стайлер|styler/, /styler/i],
  [/проектор|projector/, /projector/i], [/саундбар|колонк|soundbar/, /soundbar/i]
];
function findProduct(q) {
  const low = q.toLowerCase(); let best = null, bs = 0;
  D.skus.forEach((s, k) => { const name = s[1].toLowerCase(); let sc = 0;
    name.split(/[^a-z0-9"]+/).filter(w => w.length > 2).forEach(w => { if (low.includes(w)) sc += 2; });
    KW.forEach(([re, pre]) => { if (re.test(low) && pre.test(s[1])) sc += 3; });
    if (low.includes(s[0].toLowerCase())) sc += 10;
    if (sc > bs) { bs = sc; best = k; } });
  return bs >= 3 ? best : null;
}
const findMp = q => /ozon|озон/i.test(q) ? 1 : /wildberries|\bwb\b|\bвб\b|вайлд/i.test(q) ? 2 : /kaspi|каспи|қаспи/i.test(q) ? 3 : 0;
function findPrice(q) { const m = q.replace(/(\d)[\s\u00a0](?=\d{3})/g, '$1').match(/(\d{3,9})(\s?(тыс|k|мың))?/i); if (!m) return null; let v = +m[1]; if (m[3]) v *= 1000; return v >= 500 ? v : null; }
function findPeriod(q) {
  const e = LAST(), l = q.toLowerCase();
  if (/вчера|кеше|yesterday/.test(l)) return { a: e, b: e, n: t('yesterday') };
  if (/недел|апта|week/.test(l)) return { a: e - 6, b: e, n: t('p7') };
  if (/квартал|тоқсан|quarter/.test(l)) return { a: e - 89, b: e, n: t('p90') };
  if (/\bгод|жыл|year/.test(l)) return { a: Math.max(0, e - 364), b: e, n: t('py') };
  const mons = [/январ|қаңтар|jan/, /феврал|ақпан|feb/, /март|наурыз|mar/, /апрел|сәуір|apr/, /\bма[йя]|мамыр|\bmay/, /июн|маусым|jun/, /июл|шілде|jul/, /август|тамыз|aug/, /сентяб|қыркүйек|sep/, /октяб|қазан|oct/, /нояб|қараша|nov/, /декаб|желтоқсан|dec/];
  for (let i = 11; i >= 0; i--) if (mons[i].test(l)) { const mi = D.months.map((ym, j) => +ym.slice(5) === i + 1 ? j : -1).filter(j => j >= 0).pop(); if (mi != null && mi >= 0) return { a: MON.indexOf(mi), b: MON.lastIndexOf(mi), n: monLabel(D.months[mi]) }; }
  if (/месяц|\bай\b|month/.test(l)) return { a: e - 29, b: e, n: t('p30') };
  return { ...S.P, n: perLabel() };
}
const link = (label, go, extra = '') => ({ label, go, extra });
const row = (a, b) => `<tr><td>${a}</td><td class="n num">${b}</td></tr>`;

const INTENTS = [
  { re: /^(привет|здравств|сәлем|салем|hello|hi\b|hey)|помощ|что умеешь|не істей|көмек|help|what can/i, fn: () => ({ html: t('aiHelp') }) },
  { re: /подключ|api|ключ|токен|қосу|қос|connect|token/i, fn: () => ({ html: t('aiConnect'), links: S.role === 'director' ? [link(t('connect'), 'wizard')] : [] }) },
  { re: /сколько.*(получ|остан|заработ.*с|выйдет)|на руки|калькул|қанша.*(алам|қала|түсе)|how much.*(get|left|earn|receive)|calculat/i, fn: q => {
    const k = findProduct(q) ?? (S.calcK ?? 0), price = findPrice(q) || D.skus[k][5], mp = findMp(q), mps = [1, 2, 3].filter(mpOn).filter(x => !mp || x === mp);
    const res = mps.map(id => ({ id, c: calc(id, k, price) })).filter(x => x.c); if (!res.length) return { html: t('aiNoData') };
    const best = res.slice().sort((a, b) => b.c.net - a.c.net)[0];
    return { html: t('aiHowMuch', { p: esc(D.skus[k][1]), v: money(price) }) + `<table>${res.map(x => row(mpDot(x.id) + ' ' + esc(mpName(x.id)), `<b class="${x.c.net < 0 ? 'neg' : 'pos'}">${money(x.c.net)}</b> · ${p1(x.c.m)}`)).join('')}</table>` + (res.length > 1 ? `<p>${t('aiBestMp', { mp: mpName(best.id) })}</p>` : '') + `<p class="mut">${t('aiCalcNote')}</p>`,
      links: [link(t('openCalc'), 'fees', `calc:${k}:${price}`)] };
  } },
  { re: /выплат|деньги прид|когда.*(деньг|оплат|перевед)|төлем|ақша.*қашан|қашан.*ақша|payout|when.*(money|paid|pay)/i, fn: q => {
    const mp = findMp(q), up = upcomingPayouts().filter(e => !mp || e.mp === mp); if (!up.length) return { html: t('aiNoData') };
    const by = [1, 2, 3].filter(mpOn).filter(x => !mp || x === mp).map(id => up.find(e => e.mp === id)).filter(Boolean);
    return { html: t('aiPayout', { v: money(sum(up.map(e => e.a))) }) + `<table>${by.map(e => row(mpDot(e.mp) + ' ' + esc(mpName(e.mp)) + ` <small class="mut">${esc(dLabel(e.date))} (${esc(t('inDays', { n: daysBetween(todayISO(), e.date) }))})</small>`, `<b>${money(e.a)}</b>`)).join('')}</table><p class="mut">${by.map(e => esc(mpName(e.mp) + ': ' + t('rule' + e.mp))).join('<br>')}</p>`, links: [link(t('payCal'), 'money')] };
  } },
  { re: /комисси|тариф|удерж|комиссия|commission|tariff|\bfee/i, fn: q => {
    const k = findProduct(q), mp = findMp(q), mps = [1, 2, 3].filter(x => !mp || x === mp), o = byMp(S.P);
    let html = k != null ? t('aiFeeProd', { p: esc(D.skus[k][1]), c: esc(catName(D.skus[k][2])) }) : t('aiFeeAll');
    html += `<table>${mps.map(id => { const x = o.find(y => y.id === id).o, r = k != null ? D.rates.filter(z => z[0] === id && z[2] === D.cats[D.skus[k][2] - 1]).map(z => z[1] + ' ' + nf(z[3], 1) + '%').join(', ') : '';
      return row(mpDot(id) + ' ' + esc(mpName(id)) + (r ? `<br><small class="mut">${esc(r)}</small>` : ''), x.rev ? t('aiKeeps', { v: p1(pct(x.mpk, x.rev)) }) : '—'); }).join('')}</table>${k == null ? `<p class="mut">${t('aiFeeNote')}</p>` : ''}`;
    return { html, links: [link(t('tabTariffs'), 'fees', 'tariffs'), link(t('openCalc'), 'fees', 'calc')] };
  } },
  { re: /почему|причин|неге|себеб|why|упал|снизил|төмен|drop|fell/i, fn: () => {
    const a = one(S.P), b = one(prevP(S.P)); if (!b.rev) return { html: t('aiNoData') };
    const rows = [[t('revenue'), a.rev - b.rev]].concat(GROUPS.filter(g => g !== 'Revenue').map(g => [t('g_' + g), a.g[g] - b.g[g]]), [[t('cogs'), -(a.cogs - b.cogs)]]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4);
    return { html: t('aiWhy', { v: money(a.net - b.net, { sign: true }) }) + `<table>${rows.map(([n, v]) => row(esc(n), `<span class="${v < 0 ? 'neg' : 'pos'}">${money(v, { sign: true, short: true })}</span>`)).join('')}</table><p>${t(rows[0][1] < 0 ? 'aiWhyMain' : 'aiWhyMainPos', { g: esc(rows[0][0]) })}</p>`, links: [link(t('nav_reports'), 'reports')] };
  } },
  { re: /убыт|минус|залал|шығын|loss|losing|unprofit/i, fn: q => {
    const mp = findMp(q), pairs = [...agg({ ...S.P, mp: mp || undefined }, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o })).filter(x => x.o.rev > 0 && x.o.net < 0).sort((a, b) => a.o.net - b.o.net);
    if (!pairs.length) return { html: t('aiNoLoss') };
    return { html: t('aiLoss', { n: pairs.length }) + `<table>${pairs.slice(0, 5).map(x => { const u = unit(x.o), r = u && isFinite(u.priceFor(.1)) && u.priceFor(.1) <= u.price * 1.6 ? money(u.priceFor(.1)) : t('noPriceFix'); return row(esc(D.skus[x.k][1]) + `<br><small class="mut">${esc(mpName(x.mp))} · ${esc(t('recPrice'))}: ${r}</small>`, `<b class="neg">${money(x.o.net, { short: true })}</b>`); }).join('')}</table>`, links: [link(t('nav_products'), 'products')] };
  } },
  { re: /какая площадк|какой маркетплейс|сравн|площадк|алаң|marketplace|platform|compare/i, fn: () => {
    const o = byMp(S.P).filter(x => mpOn(x.id) && x.o.rev), best = o.slice().sort((a, b) => b.o.m - a.o.m)[0];
    return { html: t('aiCompare') + `<table><tr><th></th><th class="n">${t('profit')}</th><th class="n">${t('margin')}</th></tr>${o.map(x => `<tr><td>${mpDot(x.id)} ${esc(mpName(x.id))}</td><td class="n num ${x.o.net < 0 ? 'neg' : 'pos'}">${money(x.o.net, { short: true })}</td><td class="n">${p1(x.o.m)}</td></tr>`).join('')}</table>` + (best ? `<p>${t('aiGrow', { mp: mpName(best.id) })}</p>` : ''), links: [link(t('nav_reports'), 'reports')] };
  } },
  { re: /остат|заканч|склад|поставк|қор|қойма|stock|run out|inventory|restock/i, fn: () => {
    const low = stockRows().filter(r => r.days < 14 && r.r > 0).sort((a, b) => a.days - b.days); if (!low.length) return { html: t('aiStockOk') };
    return { html: t('aiStock', { n: low.length }) + `<table>${low.slice(0, 5).map(r => row(esc(D.skus[r.k][1]) + `<br><small class="mut">${esc(mpName(r.mp))} ${esc(SCODE[r.sc])} · ${esc(t('toOrder'))}: ${r.need}</small>`, `<b class="${r.days < 7 ? 'neg' : 'warn'}">${nf(r.days, 0)} ${t('daysShort')}</b>`)).join('')}</table>`, links: [link(t('nav_stock'), 'stock')] };
  } },
  { re: /возврат|қайтар|return|выкуп/i, fn: () => {
    const o = one(S.P), m = [...agg(S.P, ({ k }) => k < 0 ? null : k).entries()].map(([k, x]) => ({ k, r: pct(x.ret, x.del + x.ret), n: x.ret })).filter(x => x.n > 0).sort((a, b) => b.r - a.r);
    return { html: t('aiReturns', { b: p1(o.buyout), n: o.ret }) + `<table>${m.slice(0, 4).map(x => row(esc(D.skus[x.k][1]), p1(x.r))).join('')}</table>` };
  } },
  { re: /реклам|дрр|жарнам|\bads?\b|advert|acos|drr/i, fn: () => {
    const o = byMp(S.P).filter(x => mpOn(x.id) && x.o.rev);
    return { html: t('aiAds', { v: p1(one(S.P).drr) }) + `<table>${o.map(x => row(mpDot(x.id) + ' ' + esc(mpName(x.id)), `<b class="${x.o.drr > 9 ? 'neg' : ''}">${p1(x.o.drr)}</b> · ${money(x.o.ads, { short: true })}`)).join('')}</table><p class="mut">${t('tipDrr')}</p>` };
  } },
  { re: /налог|салық|tax/i, fn: () => { const o = one(S.P); return { html: t('aiTax', { v: money(o.tax), r: S.tax, p: esc(perLabel()) }), links: S.role === 'accountant' ? [link(t('nav_docs'), 'docs')] : [] }; } },
  { re: /прогноз|цел|болжам|мақсат|forecast|goal|plan/i, fn: () => {
    const e = LAST(); let a = e; while (a > 0 && MON[a - 1] === MON[e]) a--; const mtd = one({ a, b: e }), dim = new Date(Date.UTC(+DAY[e].slice(0, 4), +DAY[e].slice(5, 7), 0)).getUTCDate(), fc = mtd.net / (e - a + 1) * dim;
    return { html: t('aiGoal', { f: money(fc, { short: true }), g: money(S.goal, { short: true }), p: nf(fc / S.goal * 100, 0) }) };
  } },
  { re: /цен[уаы]|какую цену|баға|price/i, fn: q => {
    const k = findProduct(q); if (k == null) return { html: t('aiWhichProduct') };
    const rs = [1, 2, 3].filter(mpOn).map(id => ({ id, u: unit(agg({ a: Math.max(0, LAST() - 89), b: LAST(), mp: id, k }, () => 0).get(0)) })).filter(x => x.u);
    return { html: t('aiPrice', { p: esc(D.skus[k][1]) }) + `<table><tr><th></th><th class="n">${t('nowPrice')}</th><th class="n">${t('bePrice')}</th><th class="n">+15%</th></tr>${rs.map(x => `<tr><td>${mpDot(x.id)} ${esc(mpName(x.id))}</td><td class="n num">${money(x.u.price)}</td><td class="n num">${isFinite(x.u.be) ? money(x.u.be) : '—'}</td><td class="n num pos">${isFinite(x.u.priceFor(.15)) && x.u.priceFor(.15) <= x.u.price * 1.6 ? money(x.u.priceFor(.15)) : t('noPriceFix')}</td></tr>`).join('')}</table>` };
  } },
  { re: /лучш|топ|выгодн|ең жақсы|табысты|best|top|most profitable/i, fn: () => {
    const r = abc(S.P).slice(0, 5); return { html: t('aiTop') + `<table>${r.map(x => row(esc(D.skus[x.k][1]), `<b class="pos">${money(x.o.net, { short: true })}</b> · ${p1(x.o.m)}`)).join('')}</table>`, links: [link(t('nav_products'), 'products')] };
  } },
  { re: /прибыл|заработ|пайда|табыс|profit|earn|выручк|түсім|revenue|итог|summary|қорытынды/i, fn: q => {
    const P = findPeriod(q), o = one(P), m = byMp(P).filter(x => mpOn(x.id) && x.o.rev);
    return { html: t('aiProfit', { p: esc(P.n), n: money(o.net), r: money(o.rev), m: p1(o.m) }) + `<table>${m.map(x => row(mpDot(x.id) + ' ' + esc(mpName(x.id)), `<b class="${x.o.net < 0 ? 'neg' : 'pos'}">${money(x.o.net, { short: true })}</b>`)).join('')}</table>`, links: [link(t('nav_reports'), 'reports')] };
  } }
];
/* reply in the language of the question: Kazakh letters → kk, Latin only → en, otherwise the interface language */
function qLang(q) { if (/[әғқңөұүһі]/i.test(q)) return 'kk'; if (/[a-z]/i.test(q) && !/[а-яё]/i.test(q)) return 'en'; return S.lang === 'kk' && /[а-яё]/i.test(q) ? 'kk' : /[а-яё]/i.test(q) ? 'ru' : S.lang; }
function answer(q) { const keep = S.lang; S.lang = qLang(q); try { return answer0(q); } finally { S.lang = keep; } }
function answer0(q) {
  for (const it of INTENTS) if (it.re.test(q)) { try { return it.fn(q); } catch (e) { console.error(e); return { html: t('aiNoData') }; } }
  return { html: t('aiUnknown') };
}

/* ---------- morning briefing (3 lines per role) ---------- */
function briefing() {
  const P = S.P, o = one(P), pv = one(prevP(P)), nx = nextPayout(), ins = insights(P), up = upcomingPayouts();
  const ch = pv.net ? (o.net - pv.net) / Math.abs(pv.net) * 100 : 0, L = [];
  const first = ins.find(x => x.kind === 'neg') || ins[0];
  if (S.role === 'director') {
    L.push(t('bProfit', { v: '<b>' + money(o.net, { short: true }) + '</b>', d: (ch >= 0 ? '+' : '') + nf(ch, 0) + '%' }));
    if (nx) L.push(t('bPayout', { v: '<b>' + money(nx.a, { short: true }) + '</b>', mp: mpName(nx.mp), d: dLabel(nx.date) }));
    if (first) L.push(esc(first.text));
  } else if (S.role === 'analyst') {
    const best = byMp(P).filter(x => mpOn(x.id) && x.o.rev).sort((a, b) => b.o.m - a.o.m), A = abc(P).filter(r => r.cls === 'A').length;
    L.push(t('bDrr', { d: '<b>' + p1(o.drr) + '</b>', b: '<b>' + p1(o.buyout) + '</b>' }));
    if (best.length > 1) L.push(t('bMp', { a: best[0] && mpName(best[0].id), am: p1(best[0].o.m), z: mpName(best[best.length - 1].id), zm: p1(best[best.length - 1].o.m) }));
    L.push(t('bAbc', { n: A }));
  } else if (S.role === 'manager') {
    const my = tasks().filter(x => x.who === 'manager' && x.st !== 'done').length, low = stockRows().filter(r => r.days < 14 && r.r > 0).length;
    const neg = [...agg(P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).values()].filter(x => x.rev > 0 && x.net < 0).length;
    L.push(t('bTasks', { n: '<b>' + my + '</b>' })); L.push(t('bNeg', { n: '<b>' + neg + '</b>' })); L.push(t('bLow', { n: '<b>' + low + '</b>' }));
  } else {
    const diffs = payouts().filter(e => e.date < todayISO()).slice(-12).filter(e => received(e) !== e.a).length;
    L.push(t('bTransit', { v: '<b>' + money(sum(up.map(e => e.a)), { short: true }) + '</b>', n: up.length }));
    L.push(t('bTax', { v: '<b>' + money(o.tax, { short: true }) + '</b>', r: S.tax }));
    L.push(t(diffs ? 'bDiff' : 'bNoDiff', { n: '<b>' + diffs + '</b>' }));
  }
  return L;
}

/* ---------- chat UI ---------- */
const CHAT = [];
function suggestions() { return t('sug_' + S.role).split('|'); }
function openAI() {
  const p = $('#aiPanel'); p.hidden = false;
  if (!CHAT.length) CHAT.push({ who: 'bot', html: t('aiHello', { n: (S.uname || '').split(' ')[0] }) + '<ul style="margin:6px 0 0;padding-left:18px">' + briefing().map(x => `<li>${x}</li>`).join('') + '</ul>' });
  renderChat(); setTimeout(() => $('#aiQ') && $('#aiQ').focus(), 50);
}
function renderChat() {
  const p = $('#aiPanel'); if (p.hidden) return;
  p.innerHTML = `<div class="aih">${ILL.orb(36)}<div><b>${esc(t('aiName'))}</b><small>${esc(t('aiSub'))}</small></div><button class="iconbtn" id="aiClose" aria-label="${esc(t('close'))}">${ic('close', 18)}</button></div>
   <div class="aimsgs" id="aiMsgs" aria-live="polite">${CHAT.map(m => `<div class="msg ${m.who}">${m.html}${m.links && m.links.length ? `<div class="mlinks">${m.links.map((l, i) => `<button data-go="${esc(l.go)}" data-extra="${esc(l.extra || '')}">${esc(l.label)} →</button>`).join('')}</div>` : ''}</div>`).join('')}</div>
   <div class="aisug">${suggestions().map(s => `<button type="button" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
   <form class="aiin" id="aiF"><input class="inp" id="aiQ" placeholder="${esc(t('aiPh'))}" autocomplete="off" aria-label="${esc(t('aiPh'))}"><button class="btn" aria-label="send">${ic('send', 18)}</button></form>`;
  const msgs = $('#aiMsgs'); msgs.scrollTop = msgs.scrollHeight;
  $('#aiClose').onclick = () => { p.hidden = true; };
  $('#aiF').onsubmit = e => { e.preventDefault(); const q = $('#aiQ').value.trim(); if (q) ask(q); };
  $$('[data-q]', p).forEach(b => b.onclick = () => ask(b.dataset.q));
  $$('[data-go]', p).forEach(b => b.onclick = () => {
    const go = b.dataset.go, ex = b.dataset.extra; if (go === 'wizard') return connectWizard();
    if (go === 'fees' && ex) { const [tab, k, pr] = ex.split(':'); S.feeTab = tab; if (k) S.calcK = +k; if (pr) S.calcPrice = +pr; }
    location.hash = '#' + go; if (innerWidth < 700) p.hidden = true;
  });
}
function ask(q) {
  if ($('#aiPanel').hidden) openAI();
  CHAT.push({ who: 'me', html: esc(q) }); CHAT.push({ who: 'bot', html: '<span class="typing"><i></i><i></i><i></i></span>' }); renderChat();
  setTimeout(() => { const a = answer(q); CHAT[CHAT.length - 1] = { who: 'bot', ...a }; renderChat(); }, 450 + Math.random() * 350);
}
