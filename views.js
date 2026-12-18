/* Seller Hub — pages. Each role gets its own home screen; shared pages adapt to the role. */
'use strict';
const V = {};
const mpOn = id => conn().has(id);
/* margin tag; when revenue is ~0 or negative (returns exceed sales) a % is meaningless */
const mtag = o => o.rev > 0 && Math.abs(o.m) <= 100 ? `<span class="tag ${o.m < 0 ? 'neg' : o.m < 5 ? 'warn' : 'pos'}">${p1(o.m)}</span>` : `<span class="tag">${esc(t('mNa'))}</span>`;
/* a price above 1.6× the current one cannot fix the item: suggest a scheme change / delisting instead */
const recOk = (u, m) => u && isFinite(u.priceFor(m)) && u.priceFor(m) <= u.price * 1.6;
const recCell = (u, m) => recOk(u, m) ? money(u.priceFor(m)) : `<span class="tag warn">${esc(t('noPriceFix'))}</span>`;
const hello = () => { const h = new Date().getHours(); return t(h < 12 ? 'morning' : h < 18 ? 'day' : 'evening') + ', ' + (S.uname || '').split(' ')[0] + ' 👋'; };
function periodBar() {
  const o = [['p7', t('p7')], ['p30', t('p30')], ['pm', t('pm')], ['p90', t('p90')], ['py', t('py')], ['pc', t('pc')]];
  return `<div class="period noprint"><select id="perSel" aria-label="${esc(t('period'))}">${o.map(([v, l]) => `<option value="${v}" ${S.preset === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  <input type="date" id="perA" value="${DAY[S.P.a]}" min="${DAY[0]}" max="${DAY[LAST()]}" aria-label="from"><input type="date" id="perB" value="${DAY[S.P.b]}" min="${DAY[0]}" max="${DAY[LAST()]}" aria-label="to"></div>`;
}
const ph = (title, lead, right = periodBar()) => `<div class="ph"><div><h1>${title}</h1>${lead ? `<p>${lead}</p>` : ''}</div>${right}</div>`;
function dailyNet(P) { const m = agg(P, ({ d }) => d); const idx = []; for (let d = P.a; d <= P.b; d++) idx.push(d); return { idx, vals: idx.map(d => (m.get(d) || empty()).net) }; }
function briefBox() {
  const b = briefing(); return `<div class="brief">${ILL.orb(42)}<div><b>${esc(t('aiBrief'))}</b><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="acts noprint"><button class="btn sm" data-ai-open>${ic('spark', 16)} ${esc(t('askAi'))}</button></div></div>`;
}

/* ---------- insights shared by homes, AI and notifications ---------- */
const uOk = (u, k) => u && u.price >= D.skus[k][5] * .5 ? u : null;
function insights(P = S.P) {
  const out = [], pairs = [...agg(P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o }));
  const losing = pairs.filter(x => x.o.rev > 0 && x.o.net < 0).sort((a, b) => a.o.net - b.o.net);
  if (losing.length) { const w = losing[0], u = unit(w.o), rec = recOk(u, .1) ? u.priceFor(.1) : null;
    out.push({ kind: 'neg', icon: 'alert', key: 'losing', text: t('insLosing', { n: losing.length, p: D.skus[w.k][1], mp: mpName(w.mp), v: money(w.o.net) }) + ' ' + (rec ? t('insRaise', { v: money(rec) }) : t('insScheme')), task: t('taskLosing', { p: D.skus[w.k][1], mp: mpName(w.mp) }), who: 'manager', losing }); }
  byMp(P).filter(x => mpOn(x.id) && x.o.rev > 0 && x.o.m < 0).forEach(x => out.push({ kind: 'neg', icon: 'store', key: 'mpneg', text: t('insMpNeg', { mp: mpName(x.id), m: p1(x.o.m), v: money(x.o.net, { short: true }) }), task: t('taskMpNeg', { mp: mpName(x.id) }), who: 'analyst' }));
  const low = stockRows().filter(r => r.days < 14 && r.r > 0);
  if (low.length) out.push({ kind: 'warn', icon: 'stock', key: 'stock', text: t('insStock', { n: low.length, v: money(sum(low.map(r => r.lost)), { short: true }) }), task: t('taskStock', { n: low.length }), who: 'manager', go: 'stock' });
  byMp(P).filter(x => mpOn(x.id) && x.o.drr > 9).forEach(x => out.push({ kind: 'warn', icon: 'fees', key: 'drr', text: t('insDrr', { mp: mpName(x.id), v: p1(x.o.drr) }), task: t('taskDrr', { mp: mpName(x.id) }), who: 'manager' }));
  const best = byMp(P).filter(x => mpOn(x.id) && x.o.rev > 0).sort((a, b) => b.o.m - a.o.m)[0];
  if (best && best.o.m > 0) out.push({ kind: 'pos', icon: 'spark', key: 'best', text: t('insBest', { mp: mpName(best.id), m: p1(best.o.m) }) });
  return out;
}
function makeTask(title, who) { if (!(ASSIGN[S.role] || []).includes(who)) { toast(t('cantAssign'), 'err'); return; } const T = tasks(); T.unshift({ id: 'u' + Date.now(), title, who, st: 'new', due: 3, by: S.role }); saveTasks(T); log(t('logTask', { x: title })); toast(t('taskCreated', { r: t('role_' + who) })); }
function insightList(list, withTask = true) {
  if (!list.length) return `<p class="mut">${esc(t('allGood'))}</p>`;
  return `<ul class="list">${list.map((x, i) => `<li class="li"><span class="ico ${x.kind}">${ic(x.icon, 18)}</span><div class="tx">${esc(x.text)}</div>
   ${withTask && x.task && (ASSIGN[S.role] || []).includes(x.who) ? `<button class="btn sm alt" data-mk="${i}">${esc(t('assign'))} → ${esc(t('role_' + x.who))}</button>` : x.go ? `<a class="btn sm alt" href="#${x.go}">${esc(t('open'))}</a>` : ''}</li>`).join('')}</ul>`;
}
function bindInsights(host, list) { $$('[data-mk]', host).forEach(b => b.onclick = () => { const x = list[+b.dataset.mk]; makeTask(x.task, x.who); b.disabled = true; b.textContent = '✓'; }); }

/* ---------- marketplace cards ---------- */
function mpCards(P) {
  return `<div class="g3">${byMp(P).map(({ id, o }) => {
    if (!mpOn(id)) return `<div class="card mpc locked"><div class="nm">${mpDot(id)}${esc(mpName(id))} ${ic('lock', 16)}</div><p class="mut" style="margin:0">${esc(t('notConnected'))}</p>${S.role === 'director' ? `<button class="btn sm alt" data-connect="${id}">${ic('plus', 16)} ${esc(t('connect'))}</button>` : ''}</div>`;
    const h = health(o), per100 = o.rev ? o.net / o.rev * 100 : 0;
    return `<a class="card mpc" href="#reports" data-rep="${id}"><div class="row">${ring(h && h.score, 84, mpName(id))}<div><div class="nm">${mpDot(id)}${esc(mpName(id))}</div>
    <div class="pf num ${o.net < 0 ? 'neg' : 'pos'}">${money(o.net, { short: true, sign: true })}</div><div class="mut" style="font-size:13px">${esc(t('per100', { v: nf(per100, 0) }))}</div></div></div>
    ${stack([{ n: t('kept'), v: o.mpk, c: '#93c5fd' }, { n: t('cogsShort'), v: o.cogs + o.own, c: '#94a3b8' }, { n: t('tax'), v: o.tax, c: '#cbd5e1' }, { n: t('profit'), v: Math.max(0, o.net), c: '#10b981' }])}
    <div class="minirows"><div><span class="mut">${esc(t('revenue'))}</span><b class="num">${money(o.rev, { short: true })}</b></div><div><span class="mut">${esc(t('drr'))}</span><b>${p1(o.drr)}</b></div><div><span class="mut">${esc(t('buyout'))}</span><b>${p1(o.buyout)}</b></div></div></a>`;
  }).join('')}</div>`;
}
function bindCommon(host) {
  $$('[data-rep]', host).forEach(a => a.onclick = () => { S.repMp = +a.dataset.rep; });
  $$('[data-connect]', host).forEach(b => b.onclick = () => connectWizard(+b.dataset.connect));
  $$('[data-ai-open]', host).forEach(b => b.onclick = () => openAI());
  $$('[data-ask]', host).forEach(b => b.onclick = () => { openAI(); ask(b.dataset.ask); });
}

/* ---------- HOME per role ---------- */
V.home = host => {
  if (!conn().size) { host.innerHTML = ph(esc(hello()), '', '') + `<div class="card">${emptyState(t('noConnTitle'), t('noConnText'), S.role === 'director' ? `<button class="btn" data-connect="0">${ic('plus', 18)} ${esc(t('connectFirst'))}</button>` : '')}</div>`; bindCommon(host); return; }
  ({ director: homeDirector, analyst: homeAnalyst, manager: homeManager, accountant: homeAccountant }[S.role])(host);
};
function heroCards(P) {
  const o = one(P), pv = one(prevP(P)), dn = dailyNet(P), nx = nextPayout(), tr = sum(upcomingPayouts().map(e => e.a));
  const days = nx ? daysBetween(todayISO(), nx.date) : 0;
  return `<div class="hero">
   <div class="hcard main"><div class="lbl">${ic('money', 16)} ${esc(t('netProfit'))} · ${esc(perLabel())}</div><div class="big num">${money(o.net, { sign: true })}</div>
     <div class="ks">${delta(o.net, pv.net)} ${esc(t('fromRevenue', { v: money(o.rev, { short: true }) }))}</div>${spark(dn.vals.reduce((a, v) => (a.push((a[a.length - 1] || 0) + v), a), []), '#fff')}</div>
   <div class="hcard">${ILL.calendar()}<div class="lbl">${ic('calendar', 16)} ${esc(t('nextPayout'))}</div>
     ${nx ? `<div class="count"><b>${days === 0 ? esc(t('today')) : days}</b>${days ? `<span class="mut">${esc(t('daysShort'))}</span>` : ''}</div><div class="num" style="font-weight:800;font-size:18px">${money(nx.a)}</div><div class="mut" style="font-size:13px">${mpDot(nx.mp)} ${esc(mpName(nx.mp))} · ${esc(dLabel(nx.date))}</div>` : `<p class="mut">—</p>`}</div>
   <div class="hcard">${ILL.coins()}<div class="lbl">${ic('arrow', 16)} ${esc(t('inTransit'))} ${tip('tipTransit')}</div><div class="big num" style="font-size:28px">${money(tr, { short: true })}</div>
     <div class="minirows" style="max-width:60%">${[1, 2, 3].filter(mpOn).map(id => `<div><span>${mpDot(id)} ${esc(mpName(id))}</span><b class="num">${money(sum(upcomingPayouts().filter(e => e.mp === id).map(e => e.a)), { short: true })}</b></div>`).join('')}</div></div>
  </div>`;
}
function illusionBanner(P) {
  const o = one(P), pv = one(prevP(P)); if (!pv.rev) return '';
  if (o.rev > pv.rev * 1.03 && o.net < pv.net * .95) return `<div class="banner">${ic('alert', 22)}<div><b>${esc(t('illusionT'))}</b><div class="mut">${esc(t('illusionX', { r: nf((o.rev / pv.rev - 1) * 100, 0), p: nf((1 - o.net / (pv.net || 1)) * 100, 0) }))}</div></div><button class="btn sm alt" data-ask="${esc(t('qWhy'))}" style="margin-left:auto">${esc(t('whyBtn'))}</button></div>`;
  return '';
}
function goalCard(P) {
  const e = LAST(); let a = e; while (a > 0 && MON[a - 1] === MON[e]) a--;
  const mtd = one({ a, b: e }), dim = new Date(Date.UTC(+DAY[e].slice(0, 4), +DAY[e].slice(5, 7), 0)).getUTCDate(), el = e - a + 1, fc = mtd.net / el * dim, pr = Math.max(0, Math.min(100, fc / S.goal * 100));
  return `<div class="card"><div class="ch"><div><h2>${esc(t('goalT'))}</h2><p class="sub">${esc(t('goalS'))}</p></div>${S.role === 'director' ? `<button class="btn sm alt" id="goalEdit">${ic('edit', 16)}</button>` : ''}</div>
   <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b class="num" style="font-size:22px">${money(fc, { short: true })}</b><span class="mut num">${esc(t('of'))} ${money(S.goal, { short: true })}</span></div>
   <div class="progress" style="margin:8px 0"><span style="width:${pr}%"></span></div>
   <p class="mut" style="margin:0;font-size:13px">${esc(t(fc >= S.goal ? 'goalOk' : 'goalNo', { v: money(Math.max(0, S.goal - fc), { short: true }), m: money(mtd.net, { short: true }), d: el }))}</p></div>`;
}
function homeDirector(host) {
  const P = S.P, o = one(P), pv = one(prevP(P)), ins = insights(P), dn = dailyNet(P);
  host.innerHTML = ph(esc(hello()), esc(t('helloDirector'))) + briefBox() + illusionBanner(P) + heroCards(P) +
    `<div class="kpis">${kpi(t('revenue'), money(o.rev, { short: true }), { sub: delta(o.rev, pv.rev) + ' ' + esc(t('vsPrev')) })}${kpi(t('kept'), money(o.mpk, { short: true }), { sub: esc(t('ofRevenue', { v: p1(pct(o.mpk, o.rev)) })), tipKey: 'tipKept' })}
     ${kpi(t('margin'), p1(o.m), { sub: dpp(o.m, pv.m), tipKey: 'tipMargin' })}${kpi(t('orders'), nf(o.del), { sub: esc(t('returnsN', { n: o.ret })) })}</div>` +
    `<div class="ch" style="margin:0"><h2>${esc(t('byMarketplace'))}</h2><span class="mut" style="font-size:13px">${esc(t('healthHint'))} ${tip('tipHealth')}</span></div>` + mpCards(P) +
    `<div class="g21"><div class="card"><div class="ch"><div><h2>${esc(t('profitByDay'))}</h2><p class="sub">${esc(t('profitByDayS'))}</p></div></div>${barChart(dn.vals, dn.idx.map(d => dLabel(DAY[d])))}</div>${goalCard(P)}</div>
     <div class="card"><div class="ch"><div><h2>${esc(t('decisions'))}</h2><p class="sub">${esc(t('decisionsS'))}</p></div></div><div id="ins">${insightList(ins)}</div></div>`;
  bindInsights(host, ins); bindCommon(host);
  const ge = $('#goalEdit'); ge && (ge.onclick = () => openSettings());
}
function homeAnalyst(host) {
  const P = S.P, o = one(P), pv = one(prevP(P)), stk = stockRows(), cover = sum(stk.map(r => r.q)) / Math.max(.01, sum(stk.map(r => r.r)));
  const roi = pct(o.net, o.cogs + o.costs), proi = pct(pv.net, pv.cogs + pv.costs);
  const m = agg({ a: 0, b: LAST() }, ({ d, mp }) => MON[d] * 10 + mp), ms = D.months.map((_, i) => i);
  host.innerHTML = ph(esc(hello()), esc(t('helloAnalyst'))) + briefBox() + illusionBanner(P) +
    `<div class="kpis">${kpi(t('drr'), p1(o.drr), { sub: dpp(-o.drr, -pv.drr) + ' ' + esc(t('drrNorm')), tipKey: 'tipDrr' })}${kpi(t('buyout'), p1(o.buyout), { sub: dpp(o.buyout, pv.buyout), tipKey: 'tipBuyout' })}
     ${kpi(t('turnover'), nf(cover, 0) + ' ' + t('daysShort'), { sub: esc(t('turnoverS')), tipKey: 'tipTurnover' })}${kpi('ROI', p1(roi), { sub: dpp(roi, proi), tipKey: 'tipRoi' })}</div>` +
    `<div class="kpis">${kpi(t('avgCheck'), money(o.del ? o.rev / o.del : 0), { sub: delta(o.del ? o.rev / o.del : 0, pv.del ? pv.rev / pv.del : 0) })}${kpi(t('cancelRate'), p1(pct(o.can, o.n)), { sub: dpp(-pct(o.can, o.n), -pct(pv.can, pv.n)), tipKey: 'tipCancel' })}
     ${kpi(t('ordersTotal'), nf(o.n), { sub: delta(o.n, pv.n) + ' ' + esc(t('perDayN', { n: nf(o.n / (P.b - P.a + 1), 1) })) })}${kpi(t('adSpend'), money(o.ads, { short: true }), { sub: esc(t('adPerOrder', { v: money(o.del ? o.ads / o.del : 0), d: money(o.ads / (P.b - P.a + 1), { short: true }) })), tipKey: 'tipAdSpend' })}</div>` +
    `<div class="card"><div class="ch"><div><h2>${esc(t('catT'))}</h2><p class="sub">${esc(t('catS'))}</p></div><a class="btn sm alt" href="#products" data-pview="cats">${esc(t('open'))}</a></div>${catMatrix(P)}</div>` +
    `<div class="card"><div class="ch"><div><h2>${esc(t('trend12'))}</h2><p class="sub">${esc(t('trend12S'))}</p></div></div>${lineChart([1, 2, 3].filter(mpOn).map(id => ({ name: mpName(id), color: MPS[id].c, vals: ms.map(i => (m.get(i * 10 + id) || empty()).net) })), D.months.map(monLabel))}</div>` +
    `<div class="g2"><div class="card"><h2>${esc(t('whyChanged'))}</h2><p class="sub">${esc(t('whyChangedS'))}</p>${whyTable(P)}</div><div class="card"><h2>${esc(t('abcT'))}</h2><p class="sub">${esc(t('abcS'))}</p>${abcBlock(P)}</div></div>` + `<div class="g2"><div class="card"><h2>${esc(t('funnelT'))}</h2><p class="sub">${esc(t('funnelS'))}</p>${funnel(P)}</div><div class="card"><h2>${esc(t('wdT'))}</h2><p class="sub">${esc(t('wdS'))}</p>${weekdays(P)}</div></div>` + mpCards(P) + anomalyCard(P);
  bindCommon(host); $$('[data-pview]', host).forEach(a => a.onclick = () => { S.prodView = a.dataset.pview; });
}
/* categories × marketplaces: profit and margin in each cell */
function catMatrix(P) {
  const m = agg(P, ({ mp, k }) => k < 0 ? null : D.skus[k][2] * 10 + mp), mps = [1, 2, 3].filter(mpOn);
  const rows = D.cats.map((_, i) => { const c = i + 1, cells = mps.map(id => m.get(c * 10 + id) || empty()), tot = cells.reduce((a, o) => (GROUPS.forEach(g => a.g[g] += o.g[g]), a.cogs += o.cogs, a.del += o.del, a.ret += o.ret, a.n += o.n, a.can += o.can, a), empty()); finish(tot); return { c, cells, tot }; }).sort((a, b) => b.tot.net - a.tot.net);
  const cell = o => o.n ? `<b class="num ${o.net < 0 ? 'neg' : 'pos'}">${money(o.net, { short: true })}</b><br>${mtag(o)}` : '<span class="mut">—</span>';
  return `<div class="tw"><table><thead><tr><th>${esc(t('category'))}</th>${mps.map(id => `<th class="n">${mpDot(id)} ${esc(mpName(id))}</th>`).join('')}<th class="n">${esc(t('total'))}</th><th class="n">${esc(t('revenue'))}</th></tr></thead><tbody>
   ${rows.map(r => `<tr><td><b>${esc(catName(r.c))}</b></td>${r.cells.map(o => `<td class="n">${cell(o)}</td>`).join('')}<td class="n">${cell(r.tot)}</td><td class="n num mut">${money(r.tot.rev, { short: true })}</td></tr>`).join('')}</tbody></table></div>`;
}
/* order funnel per marketplace: placed → delivered / returned / cancelled */
function funnel(P) {
  return byMp(P).filter(x => mpOn(x.id) && x.o.n).map(({ id, o }) => `<div style="margin-bottom:12px"><div class="minirows"><div><b>${mpDot(id)} ${esc(mpName(id))}</b><span class="mut">${esc(t('ordersN', { n: o.n }))}</span></div></div>
   <div class="stackbar" style="height:16px;margin-top:6px"><span style="width:${pct(o.del, o.n)}%;background:var(--pos)" title="${esc(t('f_del'))}"></span><span style="width:${pct(o.ret, o.n)}%;background:var(--warn)" title="${esc(t('f_ret'))}"></span><span style="width:${pct(o.can, o.n)}%;background:var(--neg)" title="${esc(t('f_can'))}"></span></div>
   <div class="legend"><span><i class="dot" style="background:var(--pos)"></i>${esc(t('f_del'))} <b>${p1(pct(o.del, o.n))}</b></span><span><i class="dot" style="background:var(--warn)"></i>${esc(t('f_ret'))} <b>${p1(pct(o.ret, o.n))}</b></span><span><i class="dot" style="background:var(--neg)"></i>${esc(t('f_can'))} <b>${p1(pct(o.can, o.n))}</b></span></div></div>`).join('');
}
/* average profit by weekday */
function weekdays(P) {
  const dn = dailyNet(P), s7 = Array(7).fill(0), c7 = Array(7).fill(0); dn.idx.forEach((d, i) => { const w = dow(DAY[d]); s7[w] += dn.vals[i]; c7[w]++; });
  const av = s7.map((v, i) => c7[i] ? v / c7[i] : 0), mx = Math.max(...av.map(Math.abs), 1), best = av.indexOf(Math.max(...av)), names = t('dowShort').split(',');
  return `<div style="display:grid;gap:7px">${av.map((v, i) => `<div style="display:grid;grid-template-columns:34px 1fr 90px;gap:8px;align-items:center;font-size:13px"><b>${names[i]}</b><div class="progress" style="height:14px"><span style="width:${Math.abs(v) / mx * 100}%;background:${v < 0 ? 'var(--neg)' : i === best ? 'var(--grad)' : 'color-mix(in srgb,var(--pos) 55%,transparent)'}"></span></div><span class="num ${v < 0 ? 'neg' : ''}" style="text-align:right">${money(v, { short: true })}</span></div>`).join('')}</div>
   <p class="mut" style="font-size:13px;margin:10px 0 0">${esc(t('wdBest', { d: names[best] }))}</p>`;
}
function homeManager(host) {
  const P = S.P, my = tasks().filter(x => x.who === 'manager' && x.st !== 'done'), ins = insights(P);
  const pairs = [...agg(P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o })).filter(x => x.o.rev > 0 && x.o.net < 0).sort((a, b) => a.o.net - b.o.net);
  const low = stockRows().filter(r => r.days < 14 && r.r > 0).sort((a, b) => a.days - b.days), o = one(P);
  host.innerHTML = ph(esc(hello()), esc(t('helloManager'))) + briefBox() +
    `<div class="kpis">${kpi(t('myTasks'), nf(my.length), { sub: esc(t('openTasks')) })}${kpi(t('losingItems'), nf(pairs.length), { sub: esc(t('losingItemsS')), cls: pairs.length ? 'neg' : '' })}
     ${kpi(t('runningOut'), nf(low.length), { sub: esc(t('runningOutS')) })}${kpi(t('margin'), p1(o.m), { tipKey: 'tipMargin' })}</div>` +
    `<div class="g2"><div class="card"><div class="ch"><h2>${esc(t('myTasks'))}</h2><a class="btn sm alt" href="#tasks">${esc(t('allTasks'))}</a></div>${my.length ? `<ul class="list">${my.map(x => `<li class="li"><span class="ico ${x.st === 'doing' ? 'warn' : ''}">${ic('tasks', 18)}</span><div class="tx">${esc(taskTitle(x))}<small>${esc(t('st_' + x.st))} · ${esc(t('dueIn', { n: x.due || 3 }))}</small></div></li>`).join('')}</ul>` : `<p class="mut">${esc(t('noTasks'))}</p>`}</div>
     <div class="card"><div class="ch"><h2>${esc(t('runningOut'))}</h2><a class="btn sm alt" href="#stock">${esc(t('open'))}</a></div>${low.length ? `<ul class="list">${low.slice(0, 5).map(r => `<li class="li"><span class="ico ${r.days < 7 ? 'neg' : 'warn'}">${ic('stock', 18)}</span><div class="tx">${esc(D.skus[r.k][1])}<small>${mpDot(r.mp)} ${esc(mpName(r.mp))} ${esc(SCODE[r.sc])} · ${esc(t('leftQty', { q: r.q }))}</small></div><span class="tag ${r.days < 7 ? 'neg' : 'warn'}">${nf(r.days, 0)} ${esc(t('daysShort'))}</span></li>`).join('')}</ul>` : `<p class="mut">${esc(t('allGood'))}</p>`}</div></div>` +
    `<div class="card"><div class="ch"><div><h2>${esc(t('fixPrices'))}</h2><p class="sub">${esc(t('fixPricesS'))}</p></div></div>${pairs.length ? `<div class="tw"><table><thead><tr><th>${esc(t('product'))}</th><th>${esc(t('mp'))}</th><th class="n">${esc(t('profit'))}</th><th class="n">${esc(t('nowPrice'))}</th><th class="n">${esc(t('bePrice'))}</th><th class="n">${esc(t('recPrice'))}</th></tr></thead><tbody>${pairs.slice(0, 8).map(x => { const u = uOk(unit(x.o), x.k); return `<tr><td><b>${esc(D.skus[x.k][1])}</b></td><td>${mpChip(x.mp)}</td><td class="n num neg">${money(x.o.net)}</td><td class="n num">${u ? money(u.price) : '—'}</td><td class="n num">${u && isFinite(u.be) ? money(u.be) : '—'}</td><td class="n num pos"><b>${recCell(u, .1)}</b></td></tr>`; }).join('')}</tbody></table></div>` : `<p class="mut">${esc(t('allGood'))}</p>`}</div>` +
    `<div class="g2"><div class="card"><h2>${esc(t('retT'))}</h2><p class="sub">${esc(t('retS'))}</p>${retList(P)}</div><div class="card"><h2>${esc(t('decisions'))}</h2><p class="sub">${esc(t('decisionsS'))}</p>${insightList(ins.filter(x => x.who === 'manager' || x.kind === 'pos'), false)}</div></div>`;
  bindCommon(host);
}
function retList(P) {
  const r = [...agg(P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o, r: pct(o.ret, o.del + o.ret) })).filter(x => x.o.ret >= 2).sort((a, b) => b.r - a.r).slice(0, 5);
  return r.length ? `<ul class="list">${r.map(x => `<li class="li"><span class="ico warn">${ic('refresh', 18)}</span><div class="tx">${esc(D.skus[x.k][1])}<small>${mpDot(x.mp)} ${esc(mpName(x.mp))} · ${esc(t('returnsN', { n: x.o.ret }))}</small></div><span class="tag ${x.r > 10 ? 'neg' : 'warn'}">${p1(x.r)}</span></li>`).join('')}</ul>` : `<p class="mut">${esc(t('allGood'))}</p>`;
}
function homeAccountant(host) {
  const P = S.P, o = one(P), up = upcomingPayouts(), past = payouts().filter(e => e.date < todayISO()).slice(-12), diffs = past.filter(e => received(e) !== e.a);
  host.innerHTML = ph(esc(hello()), esc(t('helloAccountant'))) + briefBox() +
    `<div class="kpis">${kpi(t('inTransit'), money(sum(up.map(e => e.a)), { short: true }), { sub: esc(t('payoutsN', { n: up.length })), tipKey: 'tipTransit' })}${kpi(t('taxPeriod'), money(o.tax, { short: true }), { sub: esc(t('taxRate', { v: S.tax })) })}
     ${kpi(t('kept'), money(o.mpk, { short: true }), { sub: esc(t('ofRevenue', { v: p1(pct(o.mpk, o.rev)) })) })}${kpi(t('mismatch'), nf(diffs.length), { sub: diffs.length ? `<span class="neg">${money(sum(diffs.map(e => received(e) - e.a)))}</span>` : esc(t('allMatch')), cls: diffs.length ? 'neg' : '' })}</div>` +
    `<div class="g21"><div class="card"><div class="ch"><div><h2>${esc(t('payCal'))}</h2><p class="sub">${esc(t('payCalS'))}</p></div><a class="btn sm alt" href="#money">${esc(t('open'))}</a></div>${calendar(DAY[LAST()].slice(0, 7))}</div>
     <div class="card"><h2>${esc(t('nextPayouts'))}</h2><p class="sub">${esc(t('nextPayoutsS'))}</p><ul class="list">${up.slice(0, 6).map(e => `<li class="li"><span class="ico">${mpDot(e.mp)}</span><div class="tx"><b class="num">${money(e.a)}</b><small>${esc(mpName(e.mp))} · ${esc(t('forPeriod', { a: dLabel(e.from), b: dLabel(e.to) }))}</small></div><span class="tag blue">${esc(dLabel(e.date))}</span></li>`).join('')}</ul></div></div>` +
    `<div class="card"><div class="ch"><div><h2>${esc(t('recon'))}</h2><p class="sub">${esc(t('reconS'))}</p></div></div>${reconTable(past)}</div>`;
  bindCommon(host);
}

/* ---------- analytic blocks ---------- */
function whyTable(P) {
  const a = one(P), b = one(prevP(P)); if (!b.rev) return `<p class="mut">—</p>`;
  const rows = [[t('revenue'), a.rev - b.rev]].concat(GROUPS.filter(g => g !== 'Revenue').map(g => [t('g_' + g), a.g[g] - b.g[g]]), [[t('cogs'), -(a.cogs - b.cogs)], [t('tax'), -(a.tax - b.tax)]]).filter(r => Math.abs(r[1]) > 1).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 6);
  return `<div class="minirows" style="font-size:14px;gap:8px"><div><b>${esc(t('profitChange'))}</b><b class="num ${a.net - b.net < 0 ? 'neg' : 'pos'}">${money(a.net - b.net, { sign: true })}</b></div>${rows.map(([n, v]) => `<div><span>${esc(n)}</span><span class="num ${v < 0 ? 'neg' : 'pos'}">${money(v, { sign: true, short: true })}</span></div>`).join('')}</div>`;
}
function abc(P) {
  const m = agg(P, ({ k }) => k < 0 ? null : k), rows = [...m.entries()].map(([k, o]) => ({ k, o })).sort((a, b) => b.o.net - a.o.net), pos = sum(rows.filter(r => r.o.net > 0).map(r => r.o.net)) || 1;
  let acc = 0; rows.forEach(r => { if (r.o.net > 0) { acc += r.o.net; r.cls = acc / pos <= .8 ? 'A' : acc / pos <= .95 ? 'B' : 'C'; } else r.cls = 'C'; }); return rows;
}
function abcBlock(P) {
  const rows = abc(P), c = x => rows.filter(r => r.cls === x), A = c('A');
  return `<div class="g3" style="gap:10px;margin-bottom:10px">${['A', 'B', 'C'].map(x => `<div class="kpi"><div class="kl">${esc(t('class'))} ${x}</div><div class="kv">${c(x).length}</div><div class="ks num">${money(sum(c(x).map(r => r.o.net)), { short: true })}</div></div>`).join('')}</div>
   <p class="mut" style="margin:0 0 6px;font-size:13px">${esc(t('abcA', { n: A.length, all: rows.length }))}</p><div class="minirows">${A.slice(0, 5).map(r => `<div><span>${esc(D.skus[r.k][1])}</span><b class="num pos">${money(r.o.net, { short: true })}</b></div>`).join('')}</div>`;
}
function anomalyCard(P) {
  const dn = dailyNet(P), v = dn.vals, mu = sum(v) / v.length, sd = Math.sqrt(sum(v.map(x => (x - mu) ** 2)) / v.length), i = v.indexOf(Math.min(...v));
  if (!(v[i] < mu - 2 * sd)) return '';
  const d = dn.idx[i], o = one({ a: d, b: d }), g = GROUPS.filter(x => x !== 'Revenue').sort((a, b) => o.g[a] - o.g[b])[0];
  return `<div class="banner neg">${ic('alert', 22)}<div><b>${esc(t('anomT', { d: dLabel(DAY[d]) }))}</b><div class="mut">${esc(t('anomX', { v: money(v[i]), g: t('g_' + g), a: money(o.g[g]) }))}</div></div></div>`;
}
function reconTable(past) {
  return `<div class="tw"><table><thead><tr><th>${esc(t('date'))}</th><th>${esc(t('mp'))}</th><th class="n">${esc(t('expected'))}</th><th class="n">${esc(t('received'))}</th><th class="n">${esc(t('diff'))}</th><th>${esc(t('status'))}</th></tr></thead><tbody>
  ${past.slice().reverse().map(e => { const r = received(e), d = r - e.a; return `<tr><td>${esc(dLabelY(e.date))}</td><td>${mpChip(e.mp)}</td><td class="n num">${money(e.a)}</td><td class="n num">${money(r)}</td><td class="n num ${d ? 'neg' : ''}">${d ? money(d) : '0'}</td><td>${d ? `<span class="tag neg">${esc(t('check'))}</span>` : `<span class="tag pos">✓ ${esc(t('ok'))}</span>`}</td></tr>`; }).join('')}</tbody></table></div><p class="note" style="margin:10px 0 0">${esc(t('reconNote'))}</p>`;
}
function calendar(ym) {
  const first = ym + '-01', start = dateAdd(first, -dow(first)), ev = payouts(), td = todayISO(); let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = dateAdd(start, i); if (i >= 35 && d.slice(0, 7) !== ym) break;
    const es = ev.filter(e => e.date === d);
    cells += `<div class="d ${d.slice(0, 7) !== ym ? 'out' : ''} ${d === td ? 'today' : ''}"><span class="dn">${+d.slice(8)}</span>${es.map(e => `<span class="p" style="background:color-mix(in srgb,${MPS[e.mp].c} 16%,transparent);color:${MPS[e.mp].c}" title="${esc(mpName(e.mp))}: ${esc(money(e.a))}"><i class="dot" style="background:${MPS[e.mp].c}"></i>${esc(money(e.a, { short: true }).replace(/\s[₸₽$€]$/, ''))}</span>`).join('')}</div>`;
  }
  return `<div class="cal">${t('dowShort').split(',').map(x => `<div class="dh">${esc(x)}</div>`).join('')}${cells}</div>`;
}

/* ---------- MONEY (payouts) ---------- */
V.money = host => {
  const up = upcomingPayouts(), past = payouts().filter(e => e.date < todayISO()), nx = up[0], ym = S.calM || todayISO().slice(0, 7);
  const months = [...new Set(payouts().map(e => e.date.slice(0, 7)))].sort(), mi = months.indexOf(ym);
  const in30 = sum(up.filter(e => daysBetween(todayISO(), e.date) <= 30).map(e => e.a)), thisM = sum(past.filter(e => e.date.slice(0, 7) === todayISO().slice(0, 7)).map(e => e.a));
  const series = [], lbl = []; let acc = 0; for (let i = 0; i <= 30; i++) { const d = dateAdd(todayISO(), i); acc += sum(up.filter(e => e.date === d).map(e => e.a)); series.push(acc); lbl.push(dLabel(d)); }
  host.innerHTML = ph(esc(t('nav_money')), esc(t('moneyLead')), '') +
    `<div class="kpis">${kpi(t('inTransit'), money(sum(up.map(e => e.a)), { short: true }), { tipKey: 'tipTransit' })}${kpi(t('nextPayout'), nx ? money(nx.a, { short: true }) : '—', { sub: nx ? mpDot(nx.mp) + ' ' + esc(mpName(nx.mp) + ' · ' + dLabel(nx.date)) : '' })}
     ${kpi(t('in30'), money(in30, { short: true }))}${kpi(t('paidMonth'), money(thisM, { short: true }))}</div>
    <div class="g21"><div class="card"><div class="ch"><div><h2>${esc(t('payCal'))}</h2><p class="sub">${esc(monthNames()[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4))}</p></div><div class="noprint" style="display:flex;gap:6px"><button class="iconbtn" id="calPrev" ${mi <= 0 ? 'disabled' : ''} aria-label="prev" style="transform:scaleX(-1)">${ic('arrow', 18)}</button><button class="iconbtn" id="calNext" ${mi >= months.length - 1 ? 'disabled' : ''} aria-label="next">${ic('arrow', 18)}</button></div></div>${calendar(ym)}
     <div class="legend" style="margin-top:10px">${[1, 2, 3].filter(mpOn).map(id => `<span>${mpDot(id)} ${esc(mpName(id))}: ${esc(t('rule' + id))}</span>`).join('')}</div></div>
     <div class="card"><h2>${esc(t('cash30'))}</h2><p class="sub">${esc(t('cash30S'))}</p>${lineChart([{ name: t('inTransit'), color: '#10b981', vals: series }], lbl, { h: 200 })}
     <ul class="list" style="margin-top:10px">${up.slice(0, 5).map(e => `<li class="li"><span class="ico">${mpDot(e.mp)}</span><div class="tx"><b class="num">${money(e.a)}</b><small>${esc(mpName(e.mp))} · ${esc(t('forPeriod', { a: dLabel(e.from), b: dLabel(e.to) }))}</small></div><span class="tag blue">${esc(dLabel(e.date))}</span></li>`).join('')}</ul></div></div>
    ${S.role === 'accountant' || S.role === 'director' ? `<div class="card"><h2>${esc(t('recon'))}</h2><p class="sub">${esc(t('reconS'))}</p>${reconTable(past.slice(-12))}</div>` : ''}`;
  $('#calPrev').onclick = () => { S.calM = months[mi - 1]; route(); }; $('#calNext').onclick = () => { S.calM = months[mi + 1]; route(); };
};

/* ---------- REPORTS (P&L per marketplace) ---------- */
V.reports = host => {
  const mp = S.repMp && mpOn(S.repMp) ? S.repMp : 0, P = S.P, F = { ...P, mp: mp || undefined }, o = one(F), pv = one({ ...prevP(P), mp: mp || undefined }), full = S.role === 'accountant' && S.repFull;
  const dn = (() => { const m = agg(F, ({ d }) => d), idx = []; for (let d = P.a; d <= P.b; d++) idx.push(d); return { idx, vals: idx.map(d => (m.get(d) || empty()).net) }; })();
  const per = v => o.rev ? nf(Math.abs(v) / o.rev * 100, 0) : 0;
  const OWN = ['Own warehouse', 'Own delivery'], all = full ? lineItems(F) : GROUPS.filter(g => g !== 'Revenue').map(g => [t('g_' + g), o.g[g], g]).filter(r => Math.abs(r[1]) > 0);
  const lines = all.filter(r => !OWN.includes(r[2])), own = all.filter(r => OWN.includes(r[2]));
  host.innerHTML = ph(esc(mp ? t('reportOf', { mp: mpName(mp) }) : t('reportAll')), esc(t('reportLead'))) +
    `<div class="toprow noprint">${segmented('repmp', [[0, t('allMp')], ...[1, 2, 3].filter(mpOn).map(id => [id, mpName(id)])], mp)}<div style="display:flex;gap:8px;flex-wrap:wrap">${S.role === 'accountant' ? segmented('repfull', [[0, t('short')], [1, t('lineByLine')]], full ? 1 : 0) : ''}<button class="btn sm alt" id="csvBtn">${ic('download', 16)} Excel/CSV</button><button class="btn sm alt" onclick="print()">${ic('download', 16)} PDF</button></div></div>
    <div class="kpis">${kpi(t('revenue'), money(o.rev, { short: true }), { sub: delta(o.rev, pv.rev) })}${kpi(t('payoutMp'), money(o.payout, { short: true }), { sub: esc(t('ofRevenue', { v: p1(pct(o.payout, o.rev)) })), tipKey: 'tipPayout' })}
     ${kpi(t('netProfit'), money(o.net, { short: true, sign: true }), { sub: delta(o.net, pv.net), cls: o.net < 0 ? 'neg' : '' })}${kpi(t('margin'), p1(o.m), { sub: esc(t('ordersReturns', { a: o.del, b: o.ret })) })}</div>
    <div class="banner" style="border-color:var(--line);background:var(--grad-soft)">${ic('info', 22)}<div>${esc(t('plain', { c: per(o.g.Commission), l: per(o.g.Logistics + o.g['Own delivery']), a: per(o.g.Advertising), s: per(o.cogs), n: nf(o.m, 0) }))}</div></div>
    <div class="g2"><div class="card"><h2>${esc(t('statement'))}</h2><p class="sub">${esc(t('statementS'))}</p><div class="tw"><table><thead><tr><th>${esc(t('item'))}</th><th class="n">${esc(t('amount'))}</th><th class="n">%</th></tr></thead><tbody>
      <tr class="tot"><td>${esc(t('revenue'))}</td><td class="n num pos">${money(o.rev)}</td><td class="n">100%</td></tr>
      ${lines.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="n num ${v < 0 ? 'neg' : 'pos'}">${money(v)}</td><td class="n mut">${nf(pct(v, o.rev), 1)}%</td></tr>`).join('')}
      <tr class="tot"><td>${esc(t('payoutMp'))}</td><td class="n num">${money(o.payout)}</td><td class="n">${nf(pct(o.payout, o.rev), 1)}%</td></tr>
      ${own.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="n num neg">${money(v)}</td><td class="n mut">${nf(pct(v, o.rev), 1)}%</td></tr>`).join('')}
      <tr><td>${esc(t('cogs'))}</td><td class="n num neg">${money(-o.cogs)}</td><td class="n mut">${nf(pct(-o.cogs, o.rev), 1)}%</td></tr>
      <tr><td>${esc(t('tax'))} (${S.tax}%)</td><td class="n num neg">${money(-o.tax)}</td><td class="n mut">−${S.tax}%</td></tr>
      <tr class="tot"><td>${esc(t('netProfit'))}</td><td class="n num ${o.net < 0 ? 'neg' : 'pos'}">${money(o.net)}</td><td class="n">${nf(o.m, 1)}%</td></tr></tbody></table></div></div>
     <div style="display:grid;gap:18px;align-content:start"><div class="card"><h2>${esc(t('from100'))}</h2>${stack([{ n: t('kept'), v: o.mpk, c: '#93c5fd' }, { n: t('cogsShort'), v: o.cogs + o.own, c: '#94a3b8' }, { n: t('tax'), v: o.tax, c: '#cbd5e1' }, { n: t('profit'), v: Math.max(0, o.net), c: '#10b981' }])}</div>
     <div class="card"><h2>${esc(t('profitByDay'))}</h2><p class="sub">${esc(t('profitByDayS'))}</p>${barChart(dn.vals, dn.idx.map(d => dLabel(DAY[d])), { h: 200 })}</div></div></div>`;
  $$('[data-seg=repmp] button', host).forEach(b => b.onclick = () => { S.repMp = +b.dataset.v; route(); });
  $$('[data-seg=repfull] button', host).forEach(b => b.onclick = () => { S.repFull = b.dataset.v === '1'; route(); });
  $('#csvBtn').onclick = () => downloadCSV(`seller-hub-${mp ? mpName(mp) : 'all'}-${DAY[P.a]}_${DAY[P.b]}.csv`, [[t('item'), t('amount') + ' (₸)'], [t('revenue'), o.rev], ...lines.map(([n, v]) => [n, Math.round(v)]), [t('payoutMp'), Math.round(o.payout)], ...own.map(([n, v]) => [n, Math.round(v)]), [t('cogs'), -Math.round(o.cogs)], [t('tax'), -Math.round(o.tax)], [t('netProfit'), Math.round(o.net)]]);
};
function lineItems(F) {
  const T = D.tx, C = conn(), s = {};
  for (let i = 0; i < T.d.length; i++) { const d = T.d[i]; if (d < F.a || d > F.b || !C.has(T.mp[i]) || (F.mp && T.mp[i] !== F.mp) || FGRP[T.f[i]] === 'Revenue') continue; s[T.f[i]] = (s[T.f[i]] || 0) + T.a[i]; }
  return Object.entries(s).map(([f, v]) => [FCODE[f].replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) + ' · ' + t('g_' + FGRP[f]), v, FGRP[f]]).sort((a, b) => a[1] - b[1]);
}
function downloadCSV(name, rows) {
  const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); log(t('logExport', { x: name })); toast(t('downloaded'));
}

/* ---------- PRODUCTS (unit economics) ---------- */
V.products = host => {
  const P = S.P, mpF = S.prodMp || 0, q = (S.prodQ || '').toLowerCase(), cls = Object.fromEntries(abc(P).map(r => [r.k, r.cls]));
  const rows = [...agg({ ...P, mp: mpF || undefined }, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o, u: uOk(unit(o), key % 1000) }))
    .filter(r => !q || (D.skus[r.k][1] + ' ' + D.skus[r.k][0] + ' ' + catName(D.skus[r.k][2])).toLowerCase().includes(q)).sort((a, b) => (S.prodSort === 'rev' ? b.o.rev - a.o.rev : a.o.net - b.o.net));
  const neg = rows.filter(r => r.o.net < 0).length, edit = S.role === 'manager' || S.role === 'director';
  if (S.prodView === 'cats') { host.innerHTML = ph(esc(t('nav_products')), esc(t('productsLead'))) + `<div class="toprow noprint">${segmented('pview', [['items', t('viewItems')], ['cats', t('viewCats')]], 'cats')}</div>` + catPage(P); $$('[data-seg=pview] button', host).forEach(b => b.onclick = () => { S.prodView = b.dataset.v; route(); }); $$('[data-cat]', host).forEach(tr => tr.onclick = () => { S.prodView = 'items'; S.prodQ = catName(+tr.dataset.cat); route(); }); return; }
  host.innerHTML = ph(esc(t('nav_products')), esc(t('productsLead'))) + `<div class="noprint" style="margin-bottom:-4px">${segmented('pview', [['items', t('viewItems')], ['cats', t('viewCats')]], 'items')}</div>` +
    `<div class="toprow noprint" style="flex-wrap:wrap">${segmented('pmp', [[0, t('allMp')], ...[1, 2, 3].filter(mpOn).map(id => [id, mpName(id)])], mpF)}<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="pq" placeholder="${esc(t('filterProducts'))}" value="${esc(S.prodQ || '')}" style="width:220px">${segmented('psort', [['net', t('sortLoss')], ['rev', t('sortRev')]], S.prodSort || 'net')}</div></div>
    <div class="kpis">${kpi(t('positions'), nf(rows.length))}${kpi(t('losingItems'), nf(neg), { cls: neg ? 'neg' : '' })}${kpi(t('class') + ' A', nf(Object.values(cls).filter(x => x === 'A').length), { tipKey: 'tipAbc' })}${kpi(t('avgMargin'), p1(pct(sum(rows.map(r => r.o.net)), sum(rows.map(r => r.o.rev)))))}</div>
    <div class="card pad0"><div class="tw" style="border:0"><table><thead><tr><th>${esc(t('product'))}</th><th>${esc(t('mp'))}</th><th class="n">${esc(t('sold'))}</th><th class="n">${esc(t('revenue'))}</th><th class="n">${esc(t('profit'))}</th><th class="n">${esc(t('margin'))}</th><th>ABC</th><th class="n">${esc(t('bePrice'))} ${tip('tipBe')}</th><th class="n">${esc(t('recPrice'))}</th>${edit ? `<th class="n">${esc(t('costPrice'))}</th>` : ''}</tr></thead><tbody>
    ${rows.map(r => `<tr data-prod="${r.k}" data-pmp="${r.mp}" style="cursor:pointer"><td><b>${esc(D.skus[r.k][1])}</b><br><small class="mut">${esc(D.skus[r.k][0])} · ${esc(catName(D.skus[r.k][2]))}</small></td><td>${mpChip(r.mp)}</td><td class="n num">${nf(r.o.del)}</td><td class="n num">${money(r.o.rev, { short: true })}</td>
     <td class="n num ${r.o.net < 0 ? 'neg' : 'pos'}"><b>${money(r.o.net, { short: true })}</b></td><td class="n">${mtag(r.o)}</td><td><span class="tag blue">${cls[r.k] || 'C'}</span></td>
     <td class="n num">${r.u && isFinite(r.u.be) ? money(r.u.be) : '—'}</td><td class="n num">${r.u && r.o.del ? recCell(r.u, .15) : '—'}</td>
     ${edit ? `<td class="n"><input class="inp num" style="width:110px;min-height:34px;text-align:right" type="number" min="0" data-cost="${r.k}" value="${Math.round(costOf(r.k))}" aria-label="${esc(t('costPrice'))}"></td>` : ''}</tr>`).join('') || `<tr><td colspan="10">${emptyState(t('nothingFound'), t('tryOther'))}</td></tr>`}
    </tbody></table></div></div>`;
  $$('[data-seg=pview] button', host).forEach(b => b.onclick = () => { S.prodView = b.dataset.v; route(); });
  $$('[data-seg=pmp] button', host).forEach(b => b.onclick = () => { S.prodMp = +b.dataset.v; route(); });
  $$('[data-seg=psort] button', host).forEach(b => b.onclick = () => { S.prodSort = b.dataset.v; route(); });
  const pq = $('#pq'); pq.oninput = () => { S.prodQ = pq.value; clearTimeout(pq._t); pq._t = setTimeout(() => { route(); const n = $('#pq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  $$('[data-cost]', host).forEach(i => { i.onclick = e => e.stopPropagation(); i.onchange = () => { const ed = PEDIT(), s = D.skus[+i.dataset.cost][0]; ed[s] = { ...(ed[s] || {}), cost: Math.max(0, +i.value || 0) }; LS.set('sp_pedit', ed); log(t('logCost', { p: D.skus[+i.dataset.cost][1], v: money(+i.value) })); toast(t('saved')); route(); }; });
  $$('[data-prod]', host).forEach(tr => tr.onclick = () => productCard(+tr.dataset.prod, +tr.dataset.pmp));
};
function catPage(P) {
  const m = agg(P, ({ k }) => k < 0 ? null : D.skus[k][2]), pm = agg(P, ({ mp, k }) => k < 0 ? null : D.skus[k][2] * 10 + mp), items = agg(P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k), mps = [1, 2, 3].filter(mpOn);
  const rows = D.cats.map((_, i) => ({ c: i + 1, o: m.get(i + 1) || empty() })).filter(r => r.o.n).sort((a, b) => b.o.net - a.o.net), tot = sum(rows.map(r => r.o.net));
  return `<div class="kpis">${kpi(t('categories'), nf(rows.length))}${kpi(t('bestCat'), rows[0] ? esc(catName(rows[0].c)) : '—', { sub: rows[0] ? p1(rows[0].o.m) : '' })}${kpi(t('worstCat'), rows.length ? esc(catName(rows[rows.length - 1].c)) : '—', { sub: rows.length ? p1(rows[rows.length - 1].o.m) : '', cls: 'neg' })}${kpi(t('netProfit'), money(tot, { short: true }))}</div>
  <div class="card pad0"><div class="tw" style="border:0"><table><thead><tr><th>${esc(t('category'))}</th><th class="n">${esc(t('revenue'))}</th><th class="n">${esc(t('profit'))}</th><th class="n">${esc(t('margin'))}</th>${mps.map(id => `<th class="n">${mpDot(id)} ${esc(mpName(id))}</th>`).join('')}<th class="n">${esc(t('share'))}</th><th class="n">${esc(t('losingItems'))}</th></tr></thead><tbody>
  ${rows.map(r => { const lose = [...items.entries()].filter(([key, o]) => D.skus[key % 1000][2] === r.c && o.rev > 0 && o.net < 0).length;
    return `<tr data-cat="${r.c}" style="cursor:pointer"><td><b>${esc(catName(r.c))}</b><br><small class="mut">${esc(t('itemsN', { n: D.skus.filter(s => s[2] === r.c).length }))}</small></td><td class="n num">${money(r.o.rev, { short: true })}</td><td class="n num ${r.o.net < 0 ? 'neg' : 'pos'}"><b>${money(r.o.net, { short: true })}</b></td><td class="n">${mtag(r.o)}</td>
    ${mps.map(id => { const o = pm.get(r.c * 10 + id); return `<td class="n">${o && o.n ? mtag(o) : '<span class="mut">—</span>'}</td>`; }).join('')}
    <td class="n"><div class="progress" style="height:8px;width:80px;margin-left:auto"><span style="width:${Math.max(0, pct(r.o.rev, sum(rows.map(x => x.o.rev))))}%"></span></div></td><td class="n">${lose ? `<span class="tag neg">${lose}</span>` : '<span class="tag pos">0</span>'}</td></tr>`; }).join('')}</tbody></table></div></div>
  <p class="note">${esc(t('catNote'))}</p>`;
}
function productCard(k, mp) {
  const s = D.skus[k], o = one({ ...S.P, k }), cur = (unit(agg({ ...S.P, mp, k }, () => 0).get(0)) || {}).price || s[5];
  const res = [1, 2, 3].filter(mpOn).map(id => ({ id, c: calc(id, k, Math.round(cur)) })).filter(x => x.c), best = res.slice().sort((a, b) => b.c.net - a.c.net)[0];
  const mine = res.find(x => x.id === mp) || res[0];
  modal(s[1], `<p class="mut" style="margin-top:0">${esc(s[0])} · ${esc(catName(s[2]))} · ${esc(t('costPrice'))}: <b>${money(costOf(k))}</b></p>
   <div class="kpis" style="grid-template-columns:repeat(4,1fr)">${kpi(t('revenue'), money(o.rev, { short: true }))}${kpi(t('profit'), money(o.net, { short: true }), { cls: o.net < 0 ? 'neg' : '' })}${kpi(t('sold'), nf(o.del))}${kpi(t('buyout'), p1(o.buyout))}</div>
   <h3 style="margin:16px 0 8px">${esc(t('samePrice', { v: money(cur) }))}</h3>
   <div class="g3" style="gap:10px">${res.map(x => `<div class="kpi" style="${x === best ? 'border-color:var(--pos)' : ''}"><div class="kl">${mpDot(x.id)} ${esc(mpName(x.id))} ${x === best ? `<span class="tag pos">${esc(t('best'))}</span>` : ''}</div><div class="kv num ${x.c.net < 0 ? 'neg' : ''}">${money(x.c.net)}</div><div class="ks">${esc(t('margin'))} ${p1(x.c.m)}</div></div>`).join('')}</div>
   ${mine ? `<h3 style="margin:16px 0 8px">${esc(t('whereMoney', { mp: mpName(mine.id) }))}</h3>${waterfall(mine.c.price, mine.c.lines.map(([n, v]) => [t('l_' + n), v]), t('price'), t('youGet'))}` : ''}
   <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><a class="btn sm" href="#fees" data-close-go="${k}">${esc(t('openCalc'))}</a>${S.role !== 'manager' ? `<button class="btn sm alt" id="pcTask">${esc(t('assign'))} → ${esc(t('role_manager'))}</button>` : ''}</div>`, { wide: true, onOpen: m => {
    const g = m.querySelector('[data-close-go]'); g && (g.onclick = () => { S.calcK = k; closeModal(); });
    const tk = m.querySelector('#pcTask'); tk && (tk.onclick = () => { makeTask(t('taskCheck', { p: s[1] }), 'manager'); tk.disabled = true; });
  } });
}

/* ---------- FEES: calculator, tariffs, simulator, payout rules ---------- */
V.fees = host => {
  const tab = S.feeTab || 'calc';
  host.innerHTML = ph(esc(t('nav_fees')), esc(t('feesLead')), '') + `<div class="tabs" role="tablist">${[['calc', t('tabCalc')], ['tariffs', t('tabTariffs')], ['sim', t('tabSim')], ['rules', t('tabRules')]].map(([v, l]) => `<button role="tab" data-tab="${v}" aria-selected="${tab === v}">${esc(l)}</button>`).join('')}</div><div id="feeBody"></div>`;
  $$('[data-tab]', host).forEach(b => b.onclick = () => { S.feeTab = b.dataset.tab; route(); });
  ({ calc: feeCalc, tariffs: feeTariffs, sim: feeSim, rules: feeRules })[tab]($('#feeBody'));
};
function feeCalc(el) {
  const k = S.calcK ?? 0, mps = [1, 2, 3].filter(mpOn), mp = mps.includes(S.calcMp) ? S.calcMp : mps[0], price = S.calcPrice || D.skus[k][5];
  const res = mps.map(id => ({ id, c: calc(id, k, price) })).filter(x => x.c), best = res.slice().sort((a, b) => b.c.net - a.c.net)[0], sel = res.find(x => x.id === mp) || res[0];
  el.innerHTML = `<div class="g12" style="margin-top:16px"><div class="card"><h2>${esc(t('calcT'))}</h2><p class="sub">${esc(t('calcS'))}</p>
    <label class="fl" for="cProd">${esc(t('product'))}</label><select class="inp" id="cProd">${D.skus.map((s, i) => `<option value="${i}" ${i === k ? 'selected' : ''}>${esc(s[1])}</option>`).join('')}</select>
    <label class="fl" for="cPrice">${esc(t('priceFor'))} (₸)</label><input class="inp num" id="cPrice" type="number" min="1" step="100" value="${price}">
    <label class="fl">${esc(t('mp'))}</label>${segmented('cmp', mps.map(id => [id, mpName(id)]), mp)}
    <p class="mut" style="font-size:13px;margin:12px 0 0">${esc(t('costPrice'))}: <b>${money(costOf(k))}</b> · ${esc(t('taxRate', { v: S.tax }))}</p>
    ${sel && sel.c.rate != null ? `<p class="note" style="margin-top:10px">${esc(t('rateNote', { mp: mpName(sel.id), r: nf(sel.c.rate, 1), e: nf(-sel.c.lines[0][1] / price * 100, 1) }))}</p>` : ''}</div>
   <div style="display:grid;gap:18px;align-content:start"><div class="g3" style="gap:12px">${res.map(x => `<div class="kpi" style="${x === best ? 'border-color:var(--pos);box-shadow:0 0 0 3px color-mix(in srgb,var(--pos) 15%,transparent)' : ''}"><div class="kl">${mpDot(x.id)} ${esc(mpName(x.id))} ${x === best ? `<span class="tag pos">${esc(t('best'))}</span>` : ''}</div>
      <div class="kv num ${x.c.net < 0 ? 'neg' : 'pos'}">${money(x.c.net)}</div><div class="ks">${esc(t('netPerUnit'))} · ${p1(x.c.m)}</div><div class="ks">${esc(t('payoutMp'))}: <b class="num">${money(x.c.payout)}</b></div></div>`).join('')}</div>
    ${sel ? `<div class="card"><h2>${esc(t('whereMoney', { mp: mpName(sel.id) }))}</h2><p class="sub">${esc(t('wfS'))}</p>${waterfall(price, sel.c.lines.map(([n, v]) => [t('l_' + n), v]), t('price'), t('youGet'))}</div>` : ''}</div></div>`;
  $('#cProd').onchange = e => { S.calcK = +e.target.value; S.calcPrice = 0; route(); };
  const cp = $('#cPrice'); cp.onchange = () => { S.calcPrice = Math.max(1, +cp.value || 1); route(); };
  $$('[data-seg=cmp] button', el).forEach(b => b.onclick = () => { S.calcMp = +b.dataset.v; route(); });
}
function feeTariffs(el) {
  el.innerHTML = `<div class="g3" style="margin-top:16px">${[1, 2, 3].map(id => { const rs = D.rates.filter(r => r[0] === id), sch = [...new Set(rs.map(r => r[1]))];
    return `<div class="card"><h2>${mpDot(id)} ${esc(mpName(id))}</h2><p class="sub">${esc(t('tariffNote' + id))}</p><div class="tw"><table><thead><tr><th>${esc(t('category'))}</th>${sch.map(s => `<th class="n">${esc(s)}</th>`).join('')}</tr></thead><tbody>
    ${D.cats.map((c, ci) => `<tr><td>${esc(catName(ci + 1))}</td>${sch.map(s => { const r = rs.find(x => x[1] === s && x[2] === c); return `<td class="n num">${r ? nf(r[3], 1) + '%' : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>`; }).join('')}</div>
   <p class="note" style="margin-top:14px">${esc(t('tariffSrc'))}</p>`;
}
function feeSim(el) {
  const pp = S.simPP ?? 2, pairs = [...agg(S.P, ({ mp, k }) => k < 0 ? null : mp * 1000 + k).entries()].map(([key, o]) => ({ mp: Math.floor(key / 1000), k: key % 1000, o })).filter(x => x.o.rev > 0);
  const now = sum(pairs.map(x => x.o.net)), after = sum(pairs.map(x => x.o.net - x.o.rev * pp / 100)), flip = pairs.filter(x => x.o.net >= 0 && x.o.net - x.o.rev * pp / 100 < 0);
  el.innerHTML = `<div class="g12" style="margin-top:16px"><div class="card"><h2>${esc(t('simT'))}</h2><p class="sub">${esc(t('simS'))}</p><label class="fl" for="simR">${esc(t('simUp', { v: pp }))}</label><input type="range" id="simR" min="0" max="10" step="0.5" value="${pp}" style="width:100%">
    <div class="minirows" style="margin-top:12px;font-size:14px"><div><span>${esc(t('profitNow'))}</span><b class="num">${money(now, { short: true })}</b></div><div><span>${esc(t('profitAfter'))}</span><b class="num ${after < 0 ? 'neg' : ''}">${money(after, { short: true })}</b></div><div><span>${esc(t('loss'))}</span><b class="num neg">${money(after - now, { short: true })}</b></div></div></div>
   <div class="card"><h2>${esc(t('simFlip', { n: flip.length }))}</h2><p class="sub">${esc(t('simFlipS'))}</p>${flip.length ? `<ul class="list">${flip.slice(0, 8).map(x => `<li class="li"><span class="ico neg">${ic('alert', 18)}</span><div class="tx">${esc(D.skus[x.k][1])}<small>${esc(mpName(x.mp))} · ${esc(t('margin'))} ${p1(x.o.m)} → ${p1(pct(x.o.net - x.o.rev * pp / 100, x.o.rev))}</small></div></li>`).join('')}</ul>` : `<p class="mut">${esc(t('simSafe'))}</p>`}</div></div>`;
  const r = $('#simR'); r.oninput = () => { S.simPP = +r.value; feeSim(el); $('#simR').focus(); };
}
function feeRules(el) {
  el.innerHTML = `<div class="g3" style="margin-top:16px">${[1, 2, 3].map(id => { const nx = nextPayout(id); return `<div class="card"><h2>${mpDot(id)} ${esc(mpName(id))}</h2><p class="sub">${esc(t('rule' + id))}</p><p>${esc(t('ruleX' + id))}</p>${nx && mpOn(id) ? `<div class="note">${esc(t('nextFor', { d: dLabelY(nx.date), v: money(nx.a) }))}</div>` : ''}</div>`; }).join('')}</div><p class="note" style="margin-top:14px">${esc(t('rulesNote'))}</p>`;
}

/* ---------- STOCK ---------- */
V.stock = host => {
  const all = stockRows().sort((a, b) => a.days - b.days), low = all.filter(r => r.days < 14 && r.r > 0), slow = all.filter(r => r.slow), f = S.stF || 'all', lead = 14;
  const R = f === 'urgent' ? all.filter(r => r.need > 0) : f === 'frozen' ? slow : all, budget = sum(all.map(r => r.need * costOf(r.k)));
  const by = r => { if (!(r.need > 0) || !isFinite(r.days)) return '—'; const d = Math.floor(r.days - lead); return d <= 0 ? `<span class="tag neg">${esc(t('orderNow'))}</span>` : esc(dLabel(dateAdd(todayISO(), d))); };
  host.innerHTML = ph(esc(t('nav_stock')), esc(t('stockLead')), '') +
    `<div class="kpis">${kpi(t('runningOut'), nf(low.length), { sub: esc(t('runningOutS')), cls: low.length ? 'neg' : '' })}${kpi(t('lostRev'), money(sum(all.map(r => r.lost)), { short: true }), { tipKey: 'tipLost' })}${kpi(t('frozen'), money(sum(slow.map(r => r.frozen)), { short: true }), { sub: esc(t('frozenS', { n: slow.length })), tipKey: 'tipFrozen' })}${kpi(t('budget'), money(budget, { short: true }), { sub: esc(t('budgetS', { n: sum(all.map(r => r.need)) })) })}</div>
    <div class="card pad0"><div class="ch" style="padding:16px 16px 0"><div><h2>${esc(t('stockPlan'))}</h2><p class="sub">${esc(t('stockPlanS'))}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${segmented('stf', [['all', t('stAll') + ' ' + all.length], ['urgent', t('stUrgent') + ' ' + all.filter(r => r.need > 0).length], ['frozen', t('stFrozen') + ' ' + slow.length]], f)}${(ASSIGN[S.role] || []).includes('manager') && low.length ? `<button class="btn sm" id="stTask">${esc(t('assign'))} → ${esc(t('role_manager'))}</button>` : ''}</div></div>
    <div class="tw" style="border:0;border-top:1px solid var(--line)"><table><thead><tr><th>${esc(t('product'))}</th><th>${esc(t('scheme'))}</th><th class="n">${esc(t('qty'))}</th><th class="n">${esc(t('perDay'))}</th><th class="n">${esc(t('daysLeft'))}</th><th class="n">${esc(t('toOrder'))}</th><th class="n">${esc(t('orderSum'))}</th><th class="n">${esc(t('orderBy'))}</th><th class="n">${esc(t('frozen'))}</th></tr></thead><tbody>
    ${R.map(r => `<tr><td><b>${esc(D.skus[r.k][1])}</b><br><small class="mut">${esc(D.skus[r.k][0])}</small></td><td>${mpChip(r.mp)} <small class="mut">${esc(SCODE[r.sc])}</small></td><td class="n num">${r.q}</td><td class="n num">${nf(r.r, 1)}</td>
      <td class="n">${isFinite(r.days) ? `<span class="tag ${r.days < 7 ? 'neg' : r.days < 14 ? 'warn' : r.slow ? 'blue' : 'pos'}">${nf(r.days, 0)} ${esc(t('daysShort'))}</span>` : `<span class="tag blue">${esc(t('noSales'))}</span>`}</td><td class="n num">${r.need ? `<b>${r.need}</b>` : '—'}</td><td class="n num">${r.need ? money(r.need * costOf(r.k), { short: true }) : '—'}</td><td class="n">${by(r)}</td><td class="n num ${r.slow ? 'warn' : 'mut'}">${money(r.frozen, { short: true })}</td></tr>`).join('') || `<tr><td colspan="9">${emptyState(t('allGood'), '')}</td></tr>`}</tbody></table></div></div>
    <p class="note">${esc(t('stockNote'))}</p>`;
  $$('[data-seg=stf] button', host).forEach(b => b.onclick = () => { S.stF = b.dataset.v; route(); });
  const b = $('#stTask'); b && (b.onclick = () => { makeTask(t('taskStock', { n: low.length }), 'manager'); b.disabled = true; });
};

/* ---------- TASKS (kanban, CRUD) ---------- */
V.tasks = host => {
  const T = tasks(), mine = S.taskMine, list = mine ? T.filter(x => x.who === S.role) : T, canAssign = !!ASSIGN[S.role], canDel = x => S.role === 'director' || x.by === S.role;
  host.innerHTML = ph(esc(t('nav_tasks')), esc(t('tasksLead')), `<div style="display:flex;gap:8px">${segmented('tmine', [[0, t('allTasks')], [1, t('onlyMine')]], mine ? 1 : 0)}${canAssign ? `<button class="btn" id="tNew">${ic('plus', 18)} ${esc(t('newTask'))}</button>` : ''}</div>`) +
    `<div class="kan">${['new', 'doing', 'done'].map(st => `<div class="kcol"><h3>${esc(t('st_' + st))} <span class="tag">${list.filter(x => x.st === st).length}</span></h3>
    ${list.filter(x => x.st === st).map(x => `<div class="kt"><b>${esc(taskTitle(x))}</b><small class="mut" style="display:flex;gap:6px;align-items:center">${avatar(x.who, 22)}${esc(t('role_' + x.who))}${x.by ? ' · ' + esc(t('fromRole', { r: t('role_' + x.by) })) : ''} · ${esc(t('dueIn', { n: x.due || 3 }))}</small><div class="acts">
      ${x.who === S.role ? ['new', 'doing', 'done'].filter(s => s !== st).map(s => `<button class="btn sm alt" data-mv="${x.id}" data-st="${s}">→ ${esc(t('st_' + s))}</button>`).join('') : ''}
      ${canDel(x) ? `<button class="btn sm ghost" data-del="${x.id}" aria-label="${esc(t('delete'))}">${ic('trash', 16)}</button>` : ''}</div></div>`).join('') || `<p class="mut" style="font-size:13px">${esc(t('empty'))}</p>`}</div>`).join('')}</div>`;
  $$('[data-seg=tmine] button', host).forEach(b => b.onclick = () => { S.taskMine = b.dataset.v === '1'; route(); });
  $$('[data-mv]', host).forEach(b => b.onclick = () => { const T2 = tasks(), x = T2.find(y => y.id === b.dataset.mv); x.st = b.dataset.st; saveTasks(T2); log(t('logTaskSt', { x: taskTitle(x), s: t('st_' + x.st) })); route(); });
  $$('[data-del]', host).forEach(b => b.onclick = async () => { if (!await askYes(t('confirmDel'))) return; saveTasks(tasks().filter(y => y.id !== b.dataset.del)); log(t('logTaskDel')); route(); });
  const n = $('#tNew'); n && (n.onclick = () => modal(t('newTask'), `<form id="tf"><label class="fl" for="tt">${esc(t('taskName'))}</label><input class="inp" id="tt" required maxlength="140"><label class="fl" for="tw">${esc(t('assignee'))}</label><select class="inp" id="tw">${ASSIGN[S.role].map(r => `<option value="${r}">${esc(t('role_' + r))}</option>`).join('')}</select><label class="fl" for="td">${esc(t('dueDays'))}</label><input class="inp" id="td" type="number" min="1" max="60" value="3"><button class="btn" style="margin-top:14px;width:100%">${esc(t('create'))}</button></form>`, { onOpen: m => m.querySelector('#tf').onsubmit = e => { e.preventDefault(); const T2 = tasks(); T2.unshift({ id: 'u' + Date.now(), title: $('#tt').value.trim(), who: $('#tw').value, st: 'new', due: +$('#td').value || 3, by: S.role }); saveTasks(T2); log(t('logTask', { x: $('#tt').value.trim() })); closeModal(); route(); toast(t('saved')); } }));
};

/* ---------- DOCS: taxes, export, import (accountant) ---------- */
V.docs = host => {
  const months = D.months.map((ym, i) => { let a = MON.indexOf(i), b = MON.lastIndexOf(i); return { ym, o: one({ a, b }) }; });
  host.innerHTML = ph(esc(t('nav_docs')), esc(t('docsLead')), '') +
    `<div class="g21"><div class="card"><div class="ch"><div><h2>${esc(t('taxes'))}</h2><p class="sub">${esc(t('taxesS', { v: S.tax }))}</p></div><button class="btn sm alt" id="taxSet">${ic('gear', 16)} ${esc(t('settings'))}</button></div>
     <div class="tw"><table><thead><tr><th>${esc(t('month'))}</th><th class="n">${esc(t('revenue'))}</th><th class="n">${esc(t('tax'))}</th><th class="n">${esc(t('netProfit'))}</th></tr></thead><tbody>${months.slice().reverse().map(m => `<tr><td>${esc(monLabel(m.ym))}</td><td class="n num">${money(m.o.rev)}</td><td class="n num"><b>${money(m.o.tax)}</b></td><td class="n num ${m.o.net < 0 ? 'neg' : ''}">${money(m.o.net)}</td></tr>`).join('')}
     <tr class="tot"><td>${esc(t('total'))}</td><td class="n num">${money(sum(months.map(m => m.o.rev)))}</td><td class="n num">${money(sum(months.map(m => m.o.tax)))}</td><td class="n num">${money(sum(months.map(m => m.o.net)))}</td></tr></tbody></table></div></div>
     <div style="display:grid;gap:18px;align-content:start"><div class="card"><h2>${esc(t('export'))}</h2><p class="sub">${esc(t('exportS'))}</p><div style="display:grid;gap:8px"><button class="btn alt" id="exTx">${ic('download', 18)} ${esc(t('exTx'))}</button><button class="btn alt" id="exTax">${ic('download', 18)} ${esc(t('exTax'))}</button><button class="btn alt" onclick="print()">${ic('download', 18)} PDF</button></div></div>
     <div class="card"><h2>${esc(t('import'))}</h2><p class="sub">${esc(t('importS'))}</p><label class="drop" id="drop">${ic('upload', 28)}<div><b>${esc(t('dropHere'))}</b></div><small class="mut">CSV · Ozon / Wildberries / Kaspi</small><input type="file" id="file" accept=".csv,text/csv" hidden></label><button class="btn sm ghost" id="demoCsv" style="margin-top:6px">${esc(t('tryDemo'))}</button><div id="impRes"></div></div></div></div>`;
  $('#taxSet').onclick = openSettings;
  $('#exTax').onclick = () => downloadCSV('taxes.csv', [[t('month'), t('revenue'), t('tax'), t('netProfit')], ...months.map(m => [m.ym, Math.round(m.o.rev), Math.round(m.o.tax), Math.round(m.o.net)])]);
  $('#exTx').onclick = () => { const T = D.tx, C = conn(), rows = [['date', 'marketplace', 'scheme', 'sku', 'fee_type', 'group', 'amount_kzt']]; for (let i = 0; i < T.d.length; i++) { if (T.d[i] < S.P.a || T.d[i] > S.P.b || !C.has(T.mp[i])) continue; rows.push([DAY[T.d[i]], mpName(T.mp[i]), SCODE[T.sc[i]], T.k[i] >= 0 ? D.skus[T.k[i]][0] : '', FCODE[T.f[i]], FGRP[T.f[i]], T.a[i]]); } downloadCSV(`transactions_${DAY[S.P.a]}_${DAY[S.P.b]}.csv`, rows); };
  const show = txt => { const lines = txt.split(/\r?\n/).filter(Boolean), head = lines[0].split(/[;,]/), ai = head.findIndex(h => /сумм|amount|итого/i.test(h)); let tot = 0; lines.slice(1).forEach(l => { const v = parseFloat((l.split(/;|,(?=(?:[^"]*"[^"]*")*[^"]*$)/)[ai] || '0').replace(/[^\d.-]/g, '')); if (isFinite(v)) tot += v; });
    $('#impRes').innerHTML = `<div class="note" style="margin-top:10px">✓ ${esc(t('imported', { n: lines.length - 1, c: head.length }))}${ai >= 0 ? ' · ' + esc(t('sumCol')) + ': <b>' + nf(tot) + '</b>' : ''}</div>`; log(t('logImport', { n: lines.length - 1 })); toast(t('importOk')); };
  $('#file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(show); };
  $('#demoCsv').onclick = () => fetch('demo_ozon.csv').then(r => r.text()).then(show).catch(() => toast(t('needServer'), 'err'));
};
