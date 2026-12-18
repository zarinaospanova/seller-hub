/* Seller Hub — boot, login/registration, app shell, router, search (Ctrl+K), notifications, tour */
'use strict';
const DEMO = [['dana.sultanova@gmail.com', 'director'], ['timur.abenov@icloud.com', 'analyst'], ['aruzhan.kairat@outlook.com', 'manager'], ['saule.mukhamed@mail.ru', 'accountant'], ['arman.bekov@yandex.kz', 'director']];
let regMode = false;

function applyTheme() { document.documentElement.dataset.theme = S.theme; document.documentElement.lang = S.lang === 'kk' ? 'kk' : S.lang; }
const langSeg = () => segmented('lang', [['ru', 'RU'], ['kk', 'KZ'], ['en', 'EN']], S.lang);
function bindLang(root) { $$('[data-seg=lang] button', root).forEach(b => b.onclick = () => { if (!$('#modal').hidden) closeModal(); S.lang = b.dataset.v; LS.set('sp_lang', S.lang); applyTheme(); S.user ? (shell(), route(), renderChat()) : showLogin(); }); }
function toggleTheme() { S.theme = S.theme === 'dark' ? 'light' : 'dark'; LS.set('sp_theme', S.theme); applyTheme(); S.user ? shell() : showLogin(); }

/* ---------- login & registration ---------- */
function showLogin() {
  $$('.mark').forEach(el => el.innerHTML = LOGO(34));
  $('#app').hidden = true; $('#aiFab').hidden = true; $('#aiPanel').hidden = true; $('#login').hidden = false;
  $$('[data-i]').forEach(e => e.textContent = t(e.dataset.i)); $('[data-i=lTitle]').innerHTML = t('lTitle');
  $('#lLang').innerHTML = langSeg(); bindLang($('#lLang'));
  $('#lFeat').innerHTML = ['f1', 'f2', 'f3', 'f4', 'f5'].map(k => `<span>${ic('check', 14)}${esc(t(k))}</span>`).join('');
  $('#lIll').innerHTML = ILL.hero();
  $('#lTheme').innerHTML = ic(S.theme === 'dark' ? 'sun' : 'moon'); $('#lTheme').onclick = toggleTheme;
  $('#lH').textContent = t(regMode ? 'regT' : 'loginT'); $('#lSub').textContent = t(regMode ? 'regS' : 'loginS');
  $('#regName').hidden = !regMode; $('#rName').required = regMode; $('#rStore').required = regMode;
  $('#lBtn').textContent = t(regMode ? 'regBtn' : 'loginBtn'); $('#lSw1').textContent = t(regMode ? 'haveAcc' : 'noAcc'); $('#lSwitch').textContent = t(regMode ? 'loginBtn' : 'regLink');
  $('#lPass').autocomplete = regMode ? 'new-password' : 'current-password';
  $('#lSwitch').onclick = e => { e.preventDefault(); regMode = !regMode; $('#lErr').textContent = ''; showLogin(); };
  $('#demoBox').innerHTML = regMode ? '' : `<b style="font-size:14px">${esc(t('demoT'))}</b><p class="mut" style="margin:2px 0 4px;font-size:13px">${esc(t('demoS'))}</p>` + DEMO.map(([e, r]) => `<button type="button" data-demo="${e}"><span style="display:flex;gap:10px;align-items:center">${avatar(r, 38, USERS0[e].name)}<span><b>${esc(USERS0[e].name)}</b><br><small>${esc(e === 'arman.bekov@yandex.kz' ? t('twoStores') : e)}</small></span></span><span class="rolepill">${esc(t('role_' + r))}</span></button>`).join('');
  $$('[data-demo]').forEach(b => b.onclick = () => { $('#lEmail').value = b.dataset.demo; $('#lPass').value = PASS; enter(b.dataset.demo); });
  $('#fLogin').onsubmit = e => {
    e.preventDefault(); const em = $('#lEmail').value.trim().toLowerCase(), pw = $('#lPass').value;
    if (regMode) {
      if (pw.length < 6) return $('#lErr').textContent = t('passShort');
      const U = LS.get('sp_users', {}); if (U[em] || USERS0[em]) return $('#lErr').textContent = t('exists');
      const id = 's' + Date.now(), st = LS.get('sp_stores', {}); st[id] = { name: $('#rStore').value.trim(), conn: [] }; LS.set('sp_stores', st);
      U[em] = { name: $('#rName').value.trim(), pass: pw, mem: [{ s: id, r: 'director' }] }; LS.set('sp_users', U); regMode = false; enter(em, true); return;
    }
    if (!memberships(em).length) return $('#lErr').textContent = t(Object.keys(stores()).some(st => members(st).some(m => m.e === em && m.status === 'blocked')) ? 'blockedUser' : 'noUser');
    if (pw !== checkPass(em)) return $('#lErr').textContent = t('badPass');
    enter(em);
  };
}
function enter(email, isNew = false) {
  const ms = memberships(email); if (!ms.length) { $('#lErr').textContent = t('blockedUser'); return; }
  S.user = email; S.uname = (USERS0[email] || LS.get('sp_users', {})[email] || {}).name || ms[0].n; S.store = ms[0].s; S.role = ms[0].r;
  LS.set('sp_session', email); log(t('logLogin'));
  $('#login').hidden = true; $('#app').hidden = false; $('#aiFab').hidden = false;
  location.hash = '#home'; shell(); route();
  if (isNew) setTimeout(() => connectWizard(), 400);
  else if (!LS.get('sp_toured_' + S.role)) setTimeout(startTour, 900);
}
function logout() { log(t('logLogout')); S.user = null; LS.set('sp_session', null); CHAT.length = 0; location.hash = ''; showLogin(); }

/* ---------- shell ---------- */
function notifications() {
  const N = [], td = todayISO();
  upcomingPayouts().filter(e => daysBetween(td, e.date) <= 1).forEach(e => N.push({ k: 'pos', i: 'money', x: t(e.date === td ? 'nPayToday' : 'nPayTom', { mp: mpName(e.mp), v: money(e.a, { short: true }) }), go: 'money' }));
  insights().filter(x => x.kind !== 'pos').forEach(x => N.push({ k: x.kind, i: x.icon, x: x.text, go: x.go || (x.key === 'losing' ? 'products' : 'reports') }));
  tasks().filter(x => x.who === S.role && x.st === 'new').forEach(x => N.push({ k: 'warn', i: 'tasks', x: t('nTask', { x: taskTitle(x) }), go: 'tasks' }));
  return N.filter(n => NAV[S.role].includes(n.go) || n.go === 'home');
}
function shell() {
  applyTheme(); $$('.mark').forEach(el => el.innerHTML = LOGO(34));
  const open = tasks().filter(x => x.who === S.role && x.st !== 'done').length;
  $('#nav').innerHTML = NAV[S.role].map(k => `<a href="#${k}" data-nav="${k}">${ic(k === 'money' ? 'money' : k)}<span>${esc(t('nav_' + k))}</span>${k === 'tasks' && open ? `<span class="cnt">${open}</span>` : ''}</a>`).join('');
  $('#storeBtn').innerHTML = `<span class="sa">${ic('store', 18)}</span><span style="flex:1;min-width:0"><b>${esc(storeName(S.store))}</b><small>${[...conn()].map(mpName).join(' · ') || esc(t('notConnectedShort'))}</small></span>${ic('arrow', 16)}`;
  $('#storeBtn').onclick = storeSwitcher;
  $('#sideAiT').textContent = t('aiName'); $('#sideAiP').textContent = t('aiSide'); $('#sideAiB').textContent = t('askAi'); $('#sideAiB').onclick = openAI;
  $('#burger').innerHTML = ic('tasks'); $('#burger').onclick = () => $('#side').classList.toggle('open');
  $('#searchBtn').innerHTML = `${ic('search', 18)}<span>${esc(t('searchPh'))}</span><kbd>Ctrl K</kbd>`; $('#searchBtn').onclick = openPalette; $('#searchBtn').onkeydown = e => { if (e.key === 'Enter') openPalette(); };
  $('#fxBox').innerHTML = `${S.rates.live ? '🟢' : '⚪'} ₽ <b>${nf(S.rates.RUB, 2)}</b> · $ <b>${nf(S.rates.USD, 0)}</b> · € <b>${nf(S.rates.EUR, 0)}</b> ₸`; $('#fxBox').title = S.rates.live ? t('ratesLive', { d: S.rates.date }) : t('ratesSaved');
  $('#curSeg').innerHTML = segmented('cur', [['KZT', '₸'], ['RUB', '₽'], ['USD', '$']], S.cur);
  $$('[data-seg=cur] button').forEach(b => b.onclick = () => { S.cur = b.dataset.v; LS.set('sp_cur', S.cur); shell(); route(); });
  $('#langSeg').innerHTML = langSeg(); bindLang($('#langSeg'));
  $('#themeBtn').innerHTML = ic(S.theme === 'dark' ? 'sun' : 'moon'); $('#themeBtn').title = t(S.theme === 'dark' ? 'lightMode' : 'darkMode'); $('#themeBtn').setAttribute('aria-label', $('#themeBtn').title); $('#themeBtn').onclick = toggleTheme;
  const N = notifications(); $('#bellBtn').innerHTML = ic('bell') + (N.length ? `<span class="badge-dot">${N.length}</span>` : ''); $('#bellBtn').setAttribute('aria-label', t('notifs')); $('#bellBtn').onclick = () => toggleNotif(N);
  $('#userBtn').innerHTML = `<span class="ava">${avatar(S.role, 34, S.uname)}</span><span class="uinfo"><b>${esc(S.uname.split(' ')[0])}</b><small>${esc(t('role_' + S.role))}</small></span>`;
  $('#userBtn').onclick = userMenu;
  $('#aiFab').innerHTML = ILL.orb(34); $('#aiFab').setAttribute('aria-label', t('aiName')); $('#aiFab').onclick = () => $('#aiPanel').hidden ? openAI() : ($('#aiPanel').hidden = true);
}
function userMenu() {
  modal(S.uname, `<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">${avatar(S.role, 56, S.uname)}<div><b style="font-size:17px">${esc(S.uname)}</b><br><span class="rolepill">${esc(t('role_' + S.role))}</span></div></div><div class="minirows" style="font-size:14px"><div><span class="mut">Email</span><b>${esc(S.user)}</b></div><div><span class="mut">${esc(t('role'))}</span><b>${esc(t('role_' + S.role))}</b></div><div><span class="mut">${esc(t('store'))}</span><b>${esc(storeName(S.store))}</b></div></div>
   <p class="note" style="margin-top:12px">${esc(t('rd_' + S.role))}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px" id="umSeg">${langSeg()}${segmented('cur', [['KZT', '₸'], ['RUB', '₽'], ['USD', '$']], S.cur)}</div><div style="display:grid;gap:8px;margin-top:12px"><button class="btn alt" id="umS">${ic('gear', 18)} ${esc(t('settings'))}</button><button class="btn alt" id="umSt">${ic('store', 18)} ${esc(t('myStores'))}</button><button class="btn alt" id="umT">${ic('play', 18)} ${esc(t('tourStart'))}</button><button class="btn danger" id="umL">${ic('logout', 18)} ${esc(t('logout'))}</button></div>`, { onOpen: m => {
    bindLang(m); $$('[data-seg=cur] button', m).forEach(b => b.onclick = () => { S.cur = b.dataset.v; LS.set('sp_cur', S.cur); closeModal(); shell(); route(); });
    m.querySelector('#umS').onclick = openSettings; m.querySelector('#umSt').onclick = storeSwitcher; m.querySelector('#umT').onclick = () => { closeModal(); startTour(); }; m.querySelector('#umL').onclick = () => { closeModal(); logout(); };
  } });
}
function toggleNotif(N) {
  const n = $('#notif'); if (!n.hidden) { n.hidden = true; return; }
  n.innerHTML = `<div class="ch" style="margin-bottom:8px"><h2>${esc(t('notifs'))}</h2><button class="iconbtn" id="nClose" aria-label="${esc(t('close'))}">${ic('close', 18)}</button></div>${N.length ? `<ul class="list">${N.map(x => `<li class="li" style="cursor:pointer" data-go="${x.go}"><span class="ico ${x.k}">${ic(x.i, 18)}</span><div class="tx" style="font-size:13.5px">${esc(x.x)}</div></li>`).join('')}</ul>` : `<p class="mut">${esc(t('allGood'))}</p>`}
   <p class="note" style="margin:10px 0 0">${esc(t('tgNote'))}</p>`;
  n.hidden = false; $('#nClose').onclick = () => n.hidden = true; $$('[data-go]', n).forEach(li => li.onclick = () => { n.hidden = true; location.hash = '#' + li.dataset.go; });
}

/* ---------- router ---------- */
function route() {
  if (!S.user) return; const id = (location.hash || '').slice(1).split('?')[0], nav = NAV[S.role];
  S.view = nav.includes(id) ? id : nav[0]; if (id !== S.view) history.replaceState(null, '', '#' + S.view);
  $$('#nav a').forEach(a => a.setAttribute('aria-current', a.dataset.nav === S.view ? 'page' : 'false'));
  $('#side').classList.remove('open'); $('#notif').hidden = true;
  const host = $('#view'); try { V[S.view](host); } catch (e) { console.error(e); host.innerHTML = `<div class="card">${emptyState(t('errT'), String(e.message))}</div>`; }
  const ps = $('#perSel'); if (ps) {
    ps.onchange = () => { if (ps.value !== 'pc') { setPreset(ps.value); route(); } else { $('#perA').focus(); } };
    const cust = () => { const a = DAY.indexOf($('#perA').value), b = DAY.indexOf($('#perB').value); if (a >= 0 && b >= a) { setPreset('pc', a, b); route(); } };
    $('#perA').onchange = cust; $('#perB').onchange = cust;
  }
  document.title = t('nav_' + S.view) + ' · Seller Hub';
}
addEventListener('hashchange', route);

/* ---------- tooltips ---------- */
document.addEventListener('mouseover', e => { const b = e.target.closest('[data-tip]'); const box = $('#tipbox'); if (!b) { box.hidden = true; return; } box.textContent = b.dataset.tip; box.hidden = false; const r = b.getBoundingClientRect(); box.style.left = Math.min(innerWidth - 300, Math.max(8, r.left - 20)) + 'px'; box.style.top = (r.bottom + 8) + 'px'; });
document.addEventListener('click', e => { const b = e.target.closest('[data-tip]'); if (b) { e.preventDefault(); const box = $('#tipbox'); box.textContent = b.dataset.tip; box.hidden = false; const r = b.getBoundingClientRect(); box.style.left = Math.min(innerWidth - 300, Math.max(8, r.left - 20)) + 'px'; box.style.top = (r.bottom + 8) + 'px'; } });

/* ---------- search palette: pages, products, orders, team, tasks, help ---------- */
let palSel = 0, palItems = [];
function searchAll(q) {
  const n = q.trim().toLowerCase(), R = [], hit = s => String(s).toLowerCase().includes(n);
  const pages = NAV[S.role].map(k => ({ g: 'gPages', i: k, x: t('nav_' + k), s: t('navd_' + k), go: '#' + k }));
  if (!n) return pages.concat(suggestions().slice(0, 3).map(x => ({ g: 'gAsk', i: 'spark', x, s: t('askAi'), ask: x })));
  pages.filter(p => hit(p.x) || hit(p.s)).forEach(p => R.push(p));
  const can = NAV[S.role].includes('products');
  D.skus.forEach((s, k) => { if (hit(s[1]) || hit(s[0]) || hit(catName(s[2]))) R.push({ g: 'gProducts', i: 'products', x: s[1], s: s[0] + ' · ' + catName(s[2]) + ' · ' + money(s[5]), prod: k, go: can ? '#products' : null }); });
  const m = n.match(/^#?(\d{1,5})$/), O = D.od;
  if (m) { const i = +m[1] - 1; if (O.d[i] != null) R.push({ g: 'gOrders', i: 'reports', x: t('order') + ' #' + (i + 1) + ' · ' + D.skus[O.k[i]][1], s: dLabelY(DAY[O.d[i]]) + ' · ' + mpName(SCMP[O.sc[i]]) + ' ' + SCODE[O.sc[i]] + ' · ' + t('ost_' + O.st[i]) + ' · ' + money(O.bp[i]), order: i }); }
  else { let c = 0; for (let i = O.d.length - 1; i >= 0 && c < 5; i--) if (hit(D.skus[O.k[i]][1]) || hit(D.skus[O.k[i]][0])) { R.push({ g: 'gOrders', i: 'reports', x: t('order') + ' #' + (i + 1) + ' · ' + D.skus[O.k[i]][1], s: dLabelY(DAY[O.d[i]]) + ' · ' + mpName(SCMP[O.sc[i]]) + ' · ' + t('ost_' + O.st[i]) + ' · ' + money(O.bp[i]), order: i }); c++; } }
  members(S.store).forEach(p => { if (hit(p.n) || hit(p.e) || hit(t('role_' + p.r))) R.push({ g: 'gTeam', i: 'admin', x: p.n, s: p.e + ' · ' + t('role_' + p.r), go: S.role === 'director' ? '#admin' : null }); });
  tasks().forEach(x => { if (hit(taskTitle(x))) R.push({ g: 'gTasks', i: 'tasks', x: taskTitle(x), s: t('role_' + x.who) + ' · ' + t('st_' + x.st), go: NAV[S.role].includes('tasks') ? '#tasks' : null }); });
  GROUPS.forEach(g => { if (hit(t('g_' + g))) R.push({ g: 'gFees', i: 'fees', x: t('g_' + g), s: t('feeGroupS'), go: '#reports' }); });
  t('faq').split('||').forEach(f => { const [qq, aa] = f.split('::'); if (hit(qq) || hit(aa)) R.push({ g: 'gHelp', i: 'info', x: qq, s: aa, help: aa }); });
  if (n.length > 2) R.push({ g: 'gAsk', i: 'spark', x: t('askAiQ', { q }), s: t('aiName'), ask: q });
  return R.slice(0, 40);
}
function openPalette() {
  const p = $('#palette'); p.hidden = false; palSel = 0;
  p.innerHTML = `<div class="mback" data-pclose></div><div class="pbox" role="dialog" aria-label="${esc(t('search'))}"><div class="pin">${ic('search', 20)}<input id="palQ" placeholder="${esc(t('searchPh2'))}" autocomplete="off" aria-label="${esc(t('search'))}"><kbd>Esc</kbd></div><div class="pres" id="palR" role="listbox"></div><div class="phint"><span><kbd>↑</kbd><kbd>↓</kbd> ${esc(t('navigate'))}</span><span><kbd>Enter</kbd> ${esc(t('open'))}</span><span>${esc(t('searchTypes'))}</span></div></div>`;
  const q = $('#palQ'), draw = () => {
    palItems = searchAll(q.value); const hl = s => { const n = q.value.trim(); if (!n) return esc(s); const i = s.toLowerCase().indexOf(n.toLowerCase()); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + n.length)) + '</mark>' + esc(s.slice(i + n.length)); };
    let g = ''; $('#palR').innerHTML = palItems.length ? palItems.map((it, i) => (it.g !== g ? `<div class="pgrp">${esc(t((g = it.g)))}</div>` : '') + `<div class="pitem" role="option" data-i="${i}" aria-selected="${i === palSel}"><span class="li" style="padding:0;border:0;background:none"><span class="ico">${ic(it.i, 18)}</span></span><div class="tx"><b>${hl(it.x)}</b><small>${hl(it.s || '')}</small></div></div>`).join('') : emptyState(t('nothingFound'), t('tryOther'));
    $$('.pitem', p).forEach(el => { el.onclick = () => pick(+el.dataset.i); el.onmousemove = () => { palSel = +el.dataset.i; $$('.pitem', p).forEach(x => x.setAttribute('aria-selected', x === el)); }; });
  };
  const pick = i => { const it = palItems[i]; if (!it) return; p.hidden = true;
    if (it.ask) return ask(it.ask); if (it.help) return modal(it.x, `<p>${esc(it.help)}</p>`);
    if (it.prod != null) return productCard(it.prod, [1, 2, 3].find(mpOn) || 1);
    if (it.order != null) { const O = D.od, k = it.order; return modal(t('order') + ' #' + (k + 1), `<div class="minirows" style="font-size:14px"><div><span class="mut">${esc(t('product'))}</span><b>${esc(D.skus[O.k[k]][1])}</b></div><div><span class="mut">${esc(t('date'))}</span><b>${esc(dLabelY(DAY[O.d[k]]))}</b></div><div><span class="mut">${esc(t('scheme'))}</span><b>${esc(mpName(SCMP[O.sc[k]]) + ' ' + SCODE[O.sc[k]])}</b></div><div><span class="mut">${esc(t('status'))}</span><b>${esc(t('ost_' + O.st[k]))}</b></div><div><span class="mut">${esc(t('price'))}</span><b>${money(O.bp[k])}</b></div><div><span class="mut">${esc(t('costPrice'))}</span><b>${money(costOf(O.k[k]))}</b></div></div>`); }
    if (it.go) location.hash = it.go; };
  q.oninput = () => { palSel = 0; draw(); };
  q.onkeydown = e => { if (e.key === 'ArrowDown') { palSel = Math.min(palItems.length - 1, palSel + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') pick(palSel); else if (e.key === 'Escape') p.hidden = true; };
  $('[data-pclose]', p).onclick = () => p.hidden = true; draw(); q.focus();
}
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.user) { e.preventDefault(); openPalette(); }
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); $('#palette').hidden = true; $('#notif').hidden = true; }
  if (e.key === '/' && S.user && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPalette(); }
});

/* ---------- guided tour (for the first visit and for the defense) ---------- */
function startTour() {
  const steps = [['#nav', 'tour1'], ['#searchBtn', 'tour2'], ['.hero, .kpis', 'tour3'], ['#aiFab', 'tour4'], ['#curSeg', 'tour5'], ['#bellBtn', 'tour6']].filter(([s]) => $(s) && $(s).offsetParent !== null);
  let i = 0; const tr = $('#tour'); tr.hidden = false;
  const show = () => {
    if (i >= steps.length) { tr.hidden = true; tr.innerHTML = ''; LS.set('sp_toured_' + S.role, 1); return; }
    const el = $(steps[i][0]); el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), pad = 6;
    const bx = Math.min(innerWidth - 352, Math.max(12, r.left)), by = r.bottom + 180 < innerHeight ? r.bottom + 12 : Math.max(12, r.top - 190);
    tr.innerHTML = `<div class="hole" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div><div class="tbox" style="left:${bx}px;top:${by}px" role="dialog"><small class="mut">${i + 1} / ${steps.length}</small><h3 style="margin:4px 0 6px">${esc(t(steps[i][1] + 't'))}</h3><p style="margin:0 0 12px;font-size:14px">${esc(t(steps[i][1]))}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn sm alt" id="tSkip">${esc(t('skip'))}</button><button class="btn sm" id="tNext">${esc(t(i === steps.length - 1 ? 'done' : 'next'))}</button></div></div>`;
    $('#tNext').onclick = () => { i++; show(); }; $('#tSkip').onclick = () => { i = steps.length; show(); }; $('#tNext').focus();
  };
  show();
}

/* ---------- boot ---------- */
(function boot() {
  applyTheme(); setPreset('p30');
  loadRates().then(() => { if (S.user) shell(); });
  const sess = LS.get('sp_session', null);
  if (sess && memberships(sess).length) enter(sess); else showLogin();
})();
