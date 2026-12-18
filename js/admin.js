/* Seller Hub — admin panel (director only): team CRUD, products CRUD, marketplace connections, audit log, role rights.
   Also: connect-marketplace wizard, store switcher, settings. */
'use strict';
V.admin = host => {
  if (S.role !== 'director') { host.innerHTML = `<div class="card">${emptyState(t('noAccess'), t('noAccessS'))}</div>`; return; }
  const tab = S.admTab || 'team';
  host.innerHTML = ph(esc(t('nav_admin')), esc(t('adminLead')), '') + `<div class="tabs" role="tablist">${[['team', t('admTeam')], ['products', t('admProducts')], ['mps', t('admMps')], ['log', t('admLog')], ['rights', t('admRights')]].map(([v, l]) => `<button role="tab" data-tab="${v}" aria-selected="${tab === v}">${esc(l)}</button>`).join('')}</div><div id="admBody" style="display:grid;gap:18px;margin-top:16px"></div>`;
  $$('[data-tab]', host).forEach(b => b.onclick = () => { S.admTab = b.dataset.tab; route(); });
  ({ team: admTeam, products: admProducts, mps: admMps, log: admLog, rights: admRights })[tab]($('#admBody'));
};

/* ---- team ---- */
function admTeam(el) {
  const M = members(S.store);
  el.innerHTML = `<div class="kpis">${kpi(t('people'), nf(M.length))}${kpi(t('active'), nf(M.filter(m => m.status === 'active').length))}${kpi(t('invited'), nf(M.filter(m => m.status === 'invited').length))}${kpi(t('blocked'), nf(M.filter(m => m.status === 'blocked').length))}</div>
  <div class="card pad0"><div class="ch" style="padding:16px 16px 0"><div><h2>${esc(t('admTeam'))}</h2><p class="sub">${esc(t('teamS'))}</p></div><button class="btn" id="mAdd">${ic('plus', 18)} ${esc(t('addPerson'))}</button></div>
  <div class="tw" style="border:0;border-top:1px solid var(--line)"><table><thead><tr><th>${esc(t('person'))}</th><th>${esc(t('role'))}</th><th>${esc(t('status'))}</th><th class="n">${esc(t('actions'))}</th></tr></thead><tbody>
  ${M.map(m => `<tr><td><div style="display:flex;gap:10px;align-items:center"><span class="ava">${avatar(m.r, 36, m.n)}</span><div><b>${esc(m.n)}</b>${m.e === S.user ? ` <span class="tag blue">${esc(t('you'))}</span>` : ''}<br><small class="mut">${esc(m.e)}</small></div></div></td>
   <td><span class="rolepill">${esc(t('role_' + m.r))}</span></td><td><span class="tag ${m.status === 'active' ? 'pos' : m.status === 'blocked' ? 'neg' : 'warn'}">${esc(t('ms_' + m.status))}</span></td>
   <td class="n">${m.e === S.user ? '' : `<button class="btn sm alt" data-ed="${esc(m.e)}">${ic('edit', 16)}</button> <button class="btn sm alt" data-bl="${esc(m.e)}">${esc(t(m.status === 'blocked' ? 'unblock' : 'block'))}</button> <button class="btn sm ghost" data-rm="${esc(m.e)}" aria-label="${esc(t('delete'))}">${ic('trash', 16)}</button>`}</td></tr>`).join('')}</tbody></table></div></div>
  <p class="note">${esc(t('teamNote'))}</p>`;
  const form = m => `<form id="mf"><label class="fl" for="me">Email</label><input class="inp" id="me" type="email" required value="${esc(m ? m.e : '')}" ${m ? 'readonly' : ''}><label class="fl" for="mn">${esc(t('yourName'))}</label><input class="inp" id="mn" required value="${esc(m ? m.n : '')}">
    <label class="fl" for="mr">${esc(t('role'))}</label><select class="inp" id="mr">${ROLES.map(r => `<option value="${r}" ${m && m.r === r ? 'selected' : ''}>${esc(t('role_' + r))} — ${esc(t('rd_' + r))}</option>`).join('')}</select><button class="btn" style="width:100%;margin-top:14px">${esc(t(m ? 'save' : 'invite'))}</button></form>`;
  const submit = (m) => mm => mm.querySelector('#mf').onsubmit = e => { e.preventDefault(); const em = $('#me').value.trim().toLowerCase(); if (!m && members(S.store).some(x => x.e === em)) { toast(t('exists'), 'err'); return; }
    saveMember(S.store, em, { n: $('#mn').value.trim(), r: $('#mr').value, ...(m ? {} : { status: 'invited', since: todayISO() }) }); log(t(m ? 'logEdit' : 'logInvite', { x: em, r: t('role_' + $('#mr').value) })); closeModal(); route(); toast(t(m ? 'saved' : 'invSent', { e: em })); };
  $('#mAdd').onclick = () => modal(t('addPerson'), form(null) + `<p class="note" style="margin-top:12px">${esc(t('invNote'))}</p>`, { onOpen: submit(null) });
  $$('[data-ed]', el).forEach(b => b.onclick = () => { const m = members(S.store).find(x => x.e === b.dataset.ed); modal(t('editPerson'), form(m), { onOpen: submit(m) }); });
  $$('[data-bl]', el).forEach(b => b.onclick = () => { const m = members(S.store).find(x => x.e === b.dataset.bl), ns = m.status === 'blocked' ? 'active' : 'blocked'; saveMember(S.store, m.e, { status: ns }); log(t(ns === 'blocked' ? 'logBlock' : 'logUnblock', { x: m.e })); route(); });
  $$('[data-rm]', el).forEach(b => b.onclick = async () => { if (!await askYes(t('confirmDel'))) return; saveMember(S.store, b.dataset.rm, { deleted: true }); log(t('logRemove', { x: b.dataset.rm })); route(); toast(t('deleted')); });
}

/* ---- products ---- */
function admProducts(el) {
  const PR = products();
  el.innerHTML = `<div class="card pad0"><div class="ch" style="padding:16px 16px 0"><div><h2>${esc(t('admProducts'))}</h2><p class="sub">${esc(t('prodAdmS'))}</p></div><button class="btn" id="pAdd">${ic('plus', 18)} ${esc(t('addProduct'))}</button></div>
  <div class="tw" style="border:0;border-top:1px solid var(--line)"><table><thead><tr><th>SKU</th><th>${esc(t('product'))}</th><th>${esc(t('category'))}</th><th class="n">${esc(t('costPrice'))}</th><th class="n">${esc(t('price'))}</th><th class="n">${esc(t('actions'))}</th></tr></thead><tbody>
  ${PR.map(p => `<tr><td><code>${esc(p.sku)}</code></td><td><b>${esc(p.name)}</b>${p.base ? '' : ` <span class="tag blue">${esc(t('new'))}</span>`}${p.archived ? ` <span class="tag">${esc(t('archived'))}</span>` : ''}</td><td>${esc(catName(p.cat))}</td><td class="n num">${money(p.cost)}</td><td class="n num">${money(p.price)}</td>
   <td class="n"><button class="btn sm alt" data-pe="${esc(p.sku)}">${ic('edit', 16)}</button> <button class="btn sm ghost" data-pd="${esc(p.sku)}" aria-label="${esc(t('delete'))}">${ic('trash', 16)}</button></td></tr>`).join('')}</tbody></table></div></div>
  <p class="note">${esc(t('prodNote'))}</p>`;
  const form = p => `<form id="pf"><label class="fl" for="ps">SKU</label><input class="inp" id="ps" required pattern="[A-Za-z0-9-]{3,20}" value="${esc(p ? p.sku : 'TH-NEW-' + (PNEW().length + 1))}" ${p ? 'readonly' : ''}>
   <label class="fl" for="pn">${esc(t('product'))}</label><input class="inp" id="pn" required value="${esc(p ? p.name : '')}"><label class="fl" for="pc">${esc(t('category'))}</label><select class="inp" id="pc">${D.cats.map((c, i) => `<option value="${i + 1}" ${p && p.cat === i + 1 ? 'selected' : ''}>${esc(catName(i + 1))}</option>`).join('')}</select>
   <div class="g2" style="gap:10px"><div><label class="fl" for="pco">${esc(t('costPrice'))} (₸)</label><input class="inp" id="pco" type="number" min="0" required value="${p ? Math.round(p.cost) : ''}"></div><div><label class="fl" for="ppr">${esc(t('price'))} (₸)</label><input class="inp" id="ppr" type="number" min="0" required value="${p ? Math.round(p.price) : ''}"></div></div>
   <button class="btn" style="width:100%;margin-top:14px">${esc(t('save'))}</button></form>`;
  const submit = p => m => m.querySelector('#pf').onsubmit = e => { e.preventDefault(); const sku = $('#ps').value.trim().toUpperCase(), data = { name: $('#pn').value.trim(), cat: +$('#pc').value, cost: +$('#pco').value, price: +$('#ppr').value };
    if (!p) { if (products().some(x => x.sku === sku)) { toast(t('exists'), 'err'); return; } LS.set('sp_pnew', [...PNEW(), { sku, ...data, weight: 1, vol: 1 }]); }
    else { const ed = PEDIT(); ed[sku] = { ...(ed[sku] || {}), ...data }; LS.set('sp_pedit', ed); if (p.base) { const k = D.skus.findIndex(s => s[0] === sku); D.skus[k][1] = data.name; D.skus[k][2] = data.cat; D.skus[k][5] = data.price; } }
    log(t(p ? 'logProdEdit' : 'logProdAdd', { x: data.name })); closeModal(); route(); toast(t('saved')); };
  $('#pAdd').onclick = () => modal(t('addProduct'), form(null), { onOpen: submit(null) });
  $$('[data-pe]', el).forEach(b => b.onclick = () => { const p = products().find(x => x.sku === b.dataset.pe); modal(t('editProduct'), form(p), { onOpen: submit(p) }); });
  $$('[data-pd]', el).forEach(b => b.onclick = async () => { const p = products().find(x => x.sku === b.dataset.pd); if (!await askYes(t(p.base ? 'confirmArch' : 'confirmDel'))) return;
    if (p.base) { const ed = PEDIT(); ed[p.sku] = { ...(ed[p.sku] || {}), deleted: true }; LS.set('sp_pedit', ed); } else LS.set('sp_pnew', PNEW().filter(x => x.sku !== p.sku));
    log(t('logProdDel', { x: p.name })); route(); toast(t('deleted')); });
}
/* apply saved product edits to the catalogue at start (names, categories, prices) */
(function applyProductEdits() { const ed = PEDIT(); D.skus.forEach(s => { const e = ed[s[0]]; if (!e) return; if (e.name) s[1] = e.name; if (e.cat) s[2] = e.cat; if (e.price) s[5] = e.price; }); })();

/* ---- marketplaces ---- */
function admMps(el) {
  const C = conn(), meta = LS.get('sp_keys_' + S.store, {});
  el.innerHTML = `<div class="g3">${[1, 2, 3].map(id => `<div class="card"><div class="ch"><h2>${mpDot(id)} ${esc(mpName(id))}</h2><span class="tag ${C.has(id) ? 'pos' : ''}">${esc(t(C.has(id) ? 'connected' : 'notConnectedShort'))}</span></div>
    ${C.has(id) ? `<div class="minirows"><div><span class="mut">${esc(t('key'))}</span><code>${esc(meta[id] ? '••••' + meta[id] : t('demoKey'))}</code></div><div><span class="mut">${esc(t('access'))}</span><b>${esc(t('readOnly'))}</b></div><div><span class="mut">${esc(t('lastSync'))}</span><b>${esc(t('minAgo', { n: 4 + id * 3 }))}</b></div></div>
     <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sm alt" data-sync="${id}">${ic('refresh', 16)} ${esc(t('syncNow'))}</button><button class="btn sm ghost" data-off="${id}">${esc(t('disconnect'))}</button></div>`
     : `<p class="mut">${esc(t('mpWhy' + id))}</p><button class="btn sm" data-on="${id}">${ic('plus', 16)} ${esc(t('connect'))}</button>`}</div>`).join('')}</div>
   <div class="card"><h2>${ic('lock', 18)} ${esc(t('secT'))}</h2><ul class="list" style="margin-top:10px">${['sec1', 'sec2', 'sec3', 'sec4'].map(k => `<li class="li"><span class="ico pos">${ic('check', 18)}</span><div class="tx">${esc(t(k))}</div></li>`).join('')}</ul></div>`;
  $$('[data-on]', el).forEach(b => b.onclick = () => connectWizard(+b.dataset.on));
  $$('[data-off]', el).forEach(b => b.onclick = async () => { if (!await askYes(t('confirmOff'))) return; setConn(+b.dataset.off, false); _pay = null; log(t('logOff', { mp: mpName(+b.dataset.off) })); route(); });
  $$('[data-sync]', el).forEach(b => b.onclick = () => { b.disabled = true; b.innerHTML = '<span class="checks"><span class="spin"></span></span>'; setTimeout(() => { toast(t('synced', { mp: mpName(+b.dataset.sync) })); log(t('logSync', { mp: mpName(+b.dataset.sync) })); route(); }, 1200); });
}
function admLog(el) {
  const L = LS.get('sp_log_' + S.store, []);
  el.innerHTML = `<div class="card pad0"><div class="ch" style="padding:16px 16px 0"><div><h2>${esc(t('admLog'))}</h2><p class="sub">${esc(t('logS'))}</p></div></div>${L.length ? `<div class="tw" style="border:0;border-top:1px solid var(--line)"><table><thead><tr><th>${esc(t('when'))}</th><th>${esc(t('who'))}</th><th>${esc(t('action'))}</th></tr></thead><tbody>${L.map(x => `<tr><td class="num">${esc(new Date(x.ts).toLocaleString(LOC()))}</td><td>${esc(x.u)} <small class="mut">${esc(t('role_' + x.r))}</small></td><td>${esc(x.a)}</td></tr>`).join('')}</tbody></table></div>` : emptyState(t('logEmpty'), t('logEmptyS'))}</div>`;
}
function admRights(el) {
  const R = [['r1', 1, 1, 0, 0], ['r2', 1, 1, 0, 1], ['r3', 1, 1, 1, 1], ['r4', 1, 1, 1, 0], ['r5', 0, 1, 1, 0], ['r6', 0, 0, 1, 0], ['r7', 1, 1, 0, 0], ['r8', 0, 0, 0, 1], ['r9', 1, 0, 0, 0]];
  el.innerHTML = `<div class="card pad0"><div class="tw" style="border:0"><table><thead><tr><th></th>${ROLES.map(r => `<th class="n">${esc(t('role_' + r))}</th>`).join('')}</tr></thead><tbody>${R.map(([k, ...v]) => `<tr><td>${esc(t(k))}</td>${v.map(x => `<td class="n">${x ? '<span class="pos">✓</span>' : '<span class="mut">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div><p class="note">${esc(t('rightsNote'))}</p>`;
}

/* ---- connect-marketplace wizard (3 steps). In the prototype the key never leaves the browser; production sends it to the server. ---- */
function connectWizard(mp0 = 0) {
  let mp = mp0 || 0, step = mp ? 2 : 1;
  const render = () => {
    const steps = `<div class="steps">${[1, 2, 3].map(i => `<span class="${i <= step ? 'on' : ''}"></span>`).join('')}</div>`;
    let body = '';
    if (step === 1) body = `<p class="mut" style="margin-top:0">${esc(t('wz1'))}</p><div class="mpgrid">${[1, 2, 3].map(id => `<button type="button" data-mp="${id}" ${conn().has(id) ? 'disabled style="opacity:.5"' : ''}><span class="big" style="background:${MPS[id].c}">${mpName(id)[0]}</span>${esc(mpName(id))}${conn().has(id) ? `<small class="mut">${esc(t('connected'))}</small>` : ''}</button>`).join('')}</div>`;
    if (step === 2) body = `<h3 style="margin-bottom:8px">${mpDot(mp)} ${esc(t('wzWhere', { mp: mpName(mp) }))}</h3><ol class="howto">${t('how' + mp).split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <form id="kf" style="margin-top:12px">${mp === 1 ? `<label class="fl" for="k1">Client-Id</label><input class="inp num" id="k1" required inputmode="numeric" pattern="\\d{3,12}" placeholder="123456">` : mp === 3 ? `<label class="fl" for="k1">${esc(t('merchantId'))}</label><input class="inp" id="k1" required pattern="[A-Za-z0-9_-]{3,30}" placeholder="12345678">` : ''}
      <label class="fl" for="k2">${esc(mp === 1 ? 'Api-Key' : t('apiToken'))}</label><input class="inp" id="k2" required minlength="20" autocomplete="off" spellcheck="false" placeholder="${mp === 1 ? 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' : 'eyJhbGciOi…'}">
      <div class="err" id="kErr"></div><p class="note">${esc(t('wzSafe'))}</p><div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn alt" id="kBack">${esc(t('back'))}</button><button class="btn" style="flex:1">${esc(t('checkConnect'))}</button></div>
      <button type="button" class="btn ghost" id="kDemo" style="margin-top:6px">${esc(t('useDemoKey'))}</button></form>`;
    if (step === 3) body = `<h3>${mpDot(mp)} ${esc(t('wzCheck', { mp: mpName(mp) }))}</h3><div class="checks">${['ck1', 'ck2', 'ck3', 'ck4'].map((k, i) => `<div data-ck="${i}"><span class="spin"></span>${esc(t(k))}</div>`).join('')}</div><div id="wzDone"></div>`;
    modal(t('connectT'), steps + body, { onOpen: m => {
      $$('[data-mp]', m).forEach(b => b.onclick = () => { mp = +b.dataset.mp; step = 2; render(); });
      const f = m.querySelector('#kf'); if (f) {
        m.querySelector('#kBack').onclick = () => { step = 1; mp = 0; render(); };
        m.querySelector('#kDemo').onclick = () => { const a = m.querySelector('#k1'); if (a) a.value = mp === 1 ? '381245' : '30129876'; m.querySelector('#k2').value = mp === 1 ? '4f9c2a7e-1b3d-4c8a-9e6f-2d7b5a1c0e93' : 'eyJhbGciOiJFUzI1NiIsImtpZCI6ImRlbW8ifQ.demo-read-only-token'; };
        f.onsubmit = e => { e.preventDefault(); const key = m.querySelector('#k2').value.trim(); if (mp === 1 && !/^[0-9a-f-]{30,40}$/i.test(key)) { m.querySelector('#kErr').textContent = t('badKey'); return; }
          const meta = LS.get('sp_keys_' + S.store, {}); meta[mp] = key.slice(-4); LS.set('sp_keys_' + S.store, meta); step = 3; render(); };
      }
      if (step === 3) { [0, 1, 2, 3].forEach(i => setTimeout(() => { const d = m.querySelector(`[data-ck="${i}"]`); if (d) { d.classList.add('done'); d.querySelector('.spin').outerHTML = `<span class="pos">${ic('check', 18)}</span>`; } if (i === 3) {
        setConn(mp, true); _pay = null; log(t('logOn', { mp: mpName(mp) }));
        const w = m.querySelector('#wzDone'); if (w) w.innerHTML = `<div class="emptyst">${ILL.calendar()}<h3>${esc(t('wzDone', { mp: mpName(mp) }))}</h3><p class="mut">${esc(t('wzDoneS'))}</p><button class="btn" id="wzOk">${esc(t('toDashboard'))}</button></div>`;
        const ok = m.querySelector('#wzOk'); ok && (ok.onclick = () => { closeModal(); location.hash = '#home'; route(); }); } }, 700 * (i + 1))); }
    } });
  };
  render();
}

/* ---- store switcher ---- */
function storeSwitcher() {
  const ms = memberships(S.user);
  modal(t('myStores'), `<ul class="list">${ms.map(m => `<li class="li" style="cursor:pointer" data-st="${m.s}"><span class="ico">${ic('store', 18)}</span><div class="tx"><b>${esc(storeName(m.s))}</b><small>${esc(t('role_' + m.r))} · ${[...conn(m.s)].map(mpName).join(', ') || esc(t('notConnectedShort'))}</small></div>${m.s === S.store ? `<span class="tag pos">${esc(t('current'))}</span>` : ''}</li>`).join('')}</ul>
   <button class="btn alt" id="newStore" style="width:100%;margin-top:12px">${ic('plus', 18)} ${esc(t('newStore'))}</button>`, { onOpen: m => {
    $$('[data-st]', m).forEach(li => li.onclick = () => { const x = ms.find(y => y.s === li.dataset.st); S.store = x.s; S.role = x.r; _pay = null; closeModal(); location.hash = '#home'; shell(); route(); toast(storeName(x.s)); });
    m.querySelector('#newStore').onclick = async () => { const n = await askText(t('storeNameL')); if (!n) return; const id = 's' + Date.now(), st = LS.get('sp_stores', {}); st[id] = { name: n.trim(), conn: [] }; LS.set('sp_stores', st); saveMember(id, S.user, { n: S.uname, r: 'director', status: 'active' }); S.store = id; S.role = 'director'; closeModal(); location.hash = '#home'; shell(); route(); connectWizard(); };
  } });
}

/* ---- settings ---- */
function openSettings() {
  modal(t('settings'), `<form id="sf"><label class="fl" for="sTax">${esc(t('taxRateL'))}</label><input class="inp" id="sTax" type="number" min="0" max="30" step="0.5" value="${S.tax}">
   <label class="fl" for="sGoal">${esc(t('goalL'))} (₸)</label><input class="inp" id="sGoal" type="number" min="0" step="10000" value="${S.goal}" ${S.role !== 'director' ? 'disabled' : ''}>
   <label class="fl">${esc(t('ratesL'))}</label><div class="note">1 ₽ = ${nf(S.rates.RUB, 2)} ₸ · 1 $ = ${nf(S.rates.USD, 1)} ₸ · 1 € = ${nf(S.rates.EUR, 1)} ₸<br>${esc(S.rates.live ? t('ratesLive', { d: S.rates.date }) : t('ratesSaved'))}</div>
   <button class="btn" style="width:100%;margin-top:14px">${esc(t('save'))}</button><button type="button" class="btn alt" id="sTour" style="width:100%;margin-top:8px">${ic('play', 16)} ${esc(t('tourStart'))}</button><button type="button" class="btn ghost" id="sReset" style="width:100%;margin-top:8px">${esc(t('resetDemo'))}</button></form>`, { onOpen: m => {
    m.querySelector('#sf').onsubmit = e => { e.preventDefault(); S.tax = Math.max(0, +$('#sTax').value || 0); LS.set('sp_tax', S.tax); if (S.role === 'director') { S.goal = Math.max(0, +$('#sGoal').value || 0); LS.set('sp_goal', S.goal); } log(t('logSettings')); closeModal(); route(); toast(t('saved')); };
    m.querySelector('#sTour').onclick = () => { closeModal(); startTour(); };
    m.querySelector('#sReset').onclick = async () => { if (!await askYes(t('resetConfirm'))) return; Object.keys(localStorage).filter(k => k.startsWith('sp_')).forEach(k => localStorage.removeItem(k)); location.reload(); };
  } });
}
