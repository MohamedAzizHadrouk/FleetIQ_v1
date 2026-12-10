/* eslint-disable */
// @ts-nocheck
import { parseDate } from '../../../state/mock/dates';
/**
 * Script de la maquette validée Equipements-v3.html (FleetAdmin-maquettes v3), généré par scripts/port-maquette.py.
 * Même données, mêmes calculs, mêmes fenêtres que la maquette ; monté par la page React du back-office.
 */
export function mount(__root, opts = {}) {
  const __listeners = [];
  // écouteurs et minuteries actifs seulement tant que la page est affichée, retirés quand on la quitte
  const __on = (type, fn, capture) => {
    const w = (e) => { if (__root.isConnected) fn(e); };
    document.addEventListener(type, w, capture);
    __listeners.push([type, w, capture]);
  };
  const __timers = [];
  const setTimeout = (fn, ms, ...a) => { const id = window.setTimeout(() => { if (__root.isConnected) fn(...a); }, ms); __timers.push(id); return id; };
  const setInterval = (fn, ms, ...a) => { const id = window.setInterval(() => { if (__root.isConnected) fn(...a); }, ms); __timers.push(id); return id; };
  const clearTimeout = (id) => window.clearTimeout(id);
  const clearInterval = (id) => window.clearInterval(id);
  // compte connecté (fa-view = revendeur, fa-role = profil SAV) fourni par le back-office ; rien n'est écrit dans le navigateur
  const localStorage = {
    getItem: (k) => (k === 'fa-view' ? opts.view || '' : k === 'fa-role' ? opts.role || '' : null),
    setItem: () => {},
    removeItem: () => {}
  };
  // liens vers les autres pages de la maquette → navigation du back-office
  const location = {
    get pathname() { return '/Equipements-v3.html'; },
    get search() { return opts.search || ''; },
    get hash() { return ''; },
    set href(v) { if (opts.navigate) opts.navigate(v); },
    replace: (v) => { if (opts.navigate) opts.navigate(v); },
    reload: () => {}
  };

/* ===================== Données : lues dans le tableau « Équipements : propriétaire et connexion » ===================== */
// Le tableau reste la source : chaque chiffre du tableau de bord est recalculé à partir de ses lignes.
const REF = new Date(opts.data.now);
const $ = s => __root.querySelector(s), $$ = s => [...__root.querySelectorAll(s)];
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const pct = (a,b) => b ? Math.round(a*100/b) : 0;
const fmtD = d => d ? d.toLocaleDateString('fr-FR') : '—';
const daysFrom = d => d ? Math.round((REF - d) / 864e5) : null;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// états d'un équipement : installé (connecté ou non connecté), non installé (affecté, jamais posé), stock
const ST = {
  on:   {l:'Connecté',              c:'#059669', bg:'#D1FAE5', fg:'#065F46'},
  off:  {l:'Non connecté',          c:'#DC2626', bg:'#FEE2E2', fg:'#991B1B'},
  wait: {l:'Non installé',          c:'#D97706', bg:'#FEF3C7', fg:'#92400E'},
  stock:{l:'Stock',                 c:'#94A3B8', bg:'#F1F5F9', fg:'#334155'},
};
const ORDER = ['on','off','wait','stock'];
const stHtml = k => `<span class="st" style="color:${ST[k].fg}"><i style="background:${ST[k].c}"></i>${ST[k].l}</span>`;

/* Les lignes, les fiches et les KPI utilisent le même parc que Gestion Clients. */
const FA_VIEW = localStorage.getItem('fa-view') || '';
__root.classList.toggle('as-rev', !!FA_VIEW);
$('#who').value = FA_VIEW;
const source = opts.data.equipments.filter(e => !FA_VIEW || e.reseller === FA_VIEW);
const packNames = new Map(opts.data.packs.map(p => [p.id,p]));
const simOffers = new Map(opts.data.simOffers.map(o => [o.id,o.name]));
const sims = new Map(opts.data.simCards.filter(s => s.equipmentId != null).map(s => [s.equipmentId,s]));
const RES = [...new Set(source.map(e=>e.reseller))].sort((a,b)=>(a==='Tunav'?-1:b==='Tunav'?1:a.localeCompare(b,'fr')));
const resName = r => r === 'Tunav' ? 'Tunav · clients directs' : r;
const COLORS = {blue:'p-blue',indigo:'p-indigo',amber:'p-amber',emerald:'p-green',slate:'p-gray'};
const EQ = source.map(e => {
  const stock = e.client.endsWith('_Stock');
  const last = e.lastCommunication ? new Date(e.lastCommunication) : null;
  const age = last ? Math.max(0, (opts.data.now-last)/3600000) : null;
  const st = stock ? 'stock' : !e.isInstalled ? 'wait' : age != null && age <= opts.data.connectionHours ? 'on' : 'off';
  const pack = FA_VIEW ? undefined : packNames.get(e.packId);
  const sim = sims.get(e.id);
  return {
    st, client:e.client, reseller:e.reseller, type:e.equipmentType ?? e.type, imei:e.serial,
    pack:pack?.name ?? '',
    packHtml:pack ? `<span class="pill ${COLORS[pack.color] ?? 'p-gray'}">${esc(pack.name)}</span>` : stock ? '—' : 'Aucun pack',
    aff:parseDate(e.assignedAt || (!stock ? e.contractDate : null)), last, ago:age == null ? null : Math.floor(age/24),
    act:e.daysConnected30 ?? null, sim:sim?.phoneNumber || e.sim, simOffer:simOffers.get(sim?.offerId) ?? '—',
    sale:stock ? '—' : fmtD(parseDate(e.contractDate)), install:fmtD(parseDate(e.installDate || e.firstSendDate))
  };
}).sort((a,b)=>(a.st==='stock')-(b.st==='stock') || RES.indexOf(a.reseller)-RES.indexOf(b.reseller)
  || a.client.localeCompare(b.client,'fr') || ORDER.indexOf(a.st)-ORDER.indexOf(b.st));

const tbody = $('#eq-list tbody');
tbody.innerHTML = EQ.map(e => `<tr>
  <td><strong>${esc(e.client)}</strong><span class="sub">${esc(e.reseller)}</span></td>
  <td>${esc(e.type)}<span class="sub num">${esc(e.imei)}</span></td>
  <td>${e.packHtml}</td>
  <td class="num">${fmtD(e.aff)}</td>
  <td class="num">${fmtD(e.last)}${e.ago == null ? '' : `<span class="sub">il y a ${e.ago} j</span>`}</td>
  <td>${e.st==='on'||e.st==='off' ? `${stHtml(e.st)}${e.act == null ? '' : `<span class="sub">${e.act} / 30 j</span>`}` : '—'}</td>
  <td>${e.st==='on'||e.st==='off' ? 'Installé' : stHtml(e.st)}</td>
  <td class="num">${esc(e.sim || '—')}<span class="sub">${esc(e.simOffer)}</span></td>
  <td class="num">${e.sale}</td><td class="num">${e.install}</td>
</tr>`).join('');
EQ.forEach((e,i)=>{ e.i=i; e.tr=tbody.rows[i]; });
const isClient = e => e.st !== 'stock', isInst = e => e.st === 'on' || e.st === 'off';
// les 4 états lus par l'utilisateur : installé / non installé (sur les vendus), connecté / non connecté (sur les installés)
const KS = {
  stock:{l:'Stock',         c:'#64748B', bg:'#F1F5F9', fg:'#334155', test:e => e.st === 'stock', base:() => true, of:'équipements du parc' },
  inst:{ l:'Installés',     c:'#2563EB', bg:'#DBEAFE', fg:'#1E40AF', test:isInst,                base:isClient, of:'des équipements vendus' },
  wait:{ l:'Non installés', c:'#D97706', bg:'#FEF3C7', fg:'#92400E', test:e => e.st === 'wait',  base:isClient, of:'des équipements vendus' },
  on:  { l:'Connectés',     c:'#059669', bg:'#D1FAE5', fg:'#065F46', test:e => e.st === 'on',    base:isInst,   of:'des équipements installés' },
  off: { l:'Non connectés', c:'#DC2626', bg:'#FEE2E2', fg:'#991B1B', test:e => e.st === 'off',   base:isInst,   of:'des équipements installés' },
};
const stat = l => { const a = l.filter(isClient), i = a.filter(isInst), on = i.filter(e => e.st === 'on').length; return { a:a.length, inst:i.length, wait:a.length - i.length, on, off:i.length - on }; };
// tuiles des 4 états (en % ) ; btn = cliquables
const q4 = (l, btn, cls = '') => { const t = stat(l), tag = btn ? 'button' : 'div';
  return `<div class="q4 ${cls}">${[['inst', t.inst, t.a, 'vendus'], ['wait', t.wait, t.a, 'vendus'], ['on', t.on, t.inst, 'installés'], ['off', t.off, t.inst, 'installés']]
    .map(([k, v, b, of]) => `<${tag} class="q"${btn ? ` data-ks="${k}"` : ''}><span>${KS[k].l}</span><b style="color:${KS[k].c}">${pct(v, b)} %</b><small>${v} / ${b} ${of}</small></${tag}>`).join('')}</div>`; };
const by = (k, list = EQ) => ORDER.reduce((o, s) => (o[s] = list.filter(e => e.st === s).length, o), {});

/* ===================== Fenêtre ===================== */
function modal(title, body, w = 720){
  $('#md3').innerHTML = `<div class="ov3" id="ov3"><div class="md3" role="dialog" aria-modal="true" style="max-width:${w}px">
    <div class="md3-h"><h3>${title}</h3><button data-x aria-label="Fermer">×</button></div>
    <div class="md3-b">${body}</div>
    <div class="md3-f"><button data-x>Fermer</button></div></div></div>`;
  $('#ov3').onclick = e => { if (e.target.id === 'ov3' || e.target.closest('[data-x]')) $('#md3').innerHTML = ''; };
}
__on('keydown', e => { if (e.key === 'Escape') $('#md3').innerHTML = ''; });
// tout élément portant data-eq (une ligne de liste) ouvre la fiche de l'équipement
__on('click', e => { const t = e.target.closest('[data-eq]'); if (t){ e.preventDefault(); openEq(EQ[+t.dataset.eq]); } });

const when = e => e.st === 'stock' ? 'en stock' : e.st === 'wait' ? `en attente depuis ${daysFrom(e.aff)} j` : e.ago === null ? '—' : e.ago <= 1 ? 'il y a 1 j' : `dernier envoi il y a ${e.ago} j`;
const eqLi = e => `<li data-eq="${e.i}"><span><span class="mono">${esc(e.imei)}</span> · ${esc(e.type)}<small>${esc(e.client)}${e.pack ? ' · '+esc(e.pack) : ''}</small></span><span style="text-align:right">${stHtml(e.st)}<small>${when(e)}</small></span></li>`;
const eqList = l => l.length ? `<ul class="el">${l.map(eqLi).join('')}</ul>` : '<div class="empty">Aucun équipement</div>';
const tree = (l, base, open = true) => RES.filter(r => l.some(e => e.reseller === r)).map((r, j) => {
  const g = l.filter(e => e.reseller === r), b = base ? EQ.filter(e => e.reseller === r && base(e)).length : 0;
  const cl = [...new Set(g.map(e => e.client))].map(c => ({ c, g:g.filter(e => e.client === c) })).sort((x, y) => y.g.length - x.g.length);
  return `<details class="grp rvg"${open && j === 0 ? ' open' : ''}><summary><b>${esc(resName(r))}</b><span style="color:#475569;font-size:12px">${cl.length} client(s)</span><span class="sp">${g.length} équip.${base ? ` · <b>${pct(g.length, b)} %</b>` : ''}</span></summary><div class="rvb">${cl.map(({ c, g:gc }) => {
    const bc = base ? EQ.filter(e => e.reseller === r && e.client === c && base(e)).length : 0;
    return `<details class="grp"><summary>${esc(c)}<span class="sp">${gc.length}${base ? ` · ${pct(gc.length, bc)} %` : ''}</span></summary>${eqList(gc)}</details>`; }).join('')}</div></details>`; }).join('');
const groupByClient = (l, open = true) => [...new Set(l.map(e => e.client))].map((c, j) => { const g = l.filter(e => e.client === c);
  return `<details class="grp"${open && j === 0 ? ' open' : ''}><summary><b>${esc(c)}</b><span style="color:#475569;font-size:12px">${esc(g[0].reseller)}</span><span class="sp">${g.length} équip.</span></summary>${eqList(g)}</details>`; }).join('');

/* ===================== Cartes du haut ===================== */
function renderKpis(){
  const n = by(), tot = EQ.length, t = stat(EQ);
  $('#refTxt').textContent = fmtD(REF);
  $('#kParc').innerHTML = `${tot}`;
  $('#kParcS').textContent = `${t.a} vendus · ${n.stock} en stock`;
  $('#kParcM').innerHTML = ORDER.map(s => `<i style="flex:${n[s]};background:${ST[s].c}"></i>`).join('');
  [['stock', n.stock], ['wait', t.wait], ['on', t.on], ['off', t.off]].forEach(([k, v]) => {
    $(`#k_${k}`).innerHTML = `${v} <small style="color:${KS[k].c};font-weight:600;font-size:15px">${pct(v, tot)} %</small>`;
    const direct = EQ.filter(e => e.reseller === 'Tunav' && KS[k].test(e)).length;
    $(`#k_${k}S`).textContent = FA_VIEW ? `sur ${tot} équipements` : `Tunav ${direct} · Revendeurs ${v - direct}`;
    $(`#k_${k}M`).style.cssText = `width:${pct(v, tot)}%;background:${KS[k].c}`; });
  $('#stLeg').innerHTML = ORDER.filter(s => n[s]).map(s => `<span><span class="key" style="background:${ST[s].c}"></span>${ST[s].l} <b>${n[s]}</b></span>`).join('') + '<span style="color:#475569">Installé = connecté + non connecté · connecté = un envoi depuis 7 jours ou moins</span>';
}
const WHAT = {
  on:   'Installé et a envoyé des données depuis 7 jours ou moins.',
  off:  'Installé chez le client (donc facturé) mais aucun envoi depuis plus de 7 jours.',
  wait: 'Vendu (affecté à un client) mais jamais installé : il n’a jamais envoyé de données.',
  stock:'Boîtier chez Tunav ou chez un revendeur, affecté à aucun client.',
  inst: 'Posé chez le client : il a déjà envoyé des données (connecté ou non connecté).',
};
// Clic sur une carte : le % en haut, puis la liste par revendeur (Tunav en premier) → client → équipements
function openState(k){
  const K = KS[k], l = EQ.filter(K.test).sort((a, b) => (b.ago ?? daysFrom(b.aff) ?? 0) - (a.ago ?? daysFrom(a.aff) ?? 0)), b = EQ.filter(K.base).length;
  const stockGroups = k === 'stock' ? RES.map((owner, index) => {
    const list = l.filter(e => e.reseller === owner);
    const total = EQ.filter(e => e.reseller === owner).length;
    return list.length ? `<details class="grp rvg"${index === 0 || FA_VIEW ? ' open' : ''}><summary><b>${esc(owner)}</b><span class="sp">${list.length} équip. · <b>${pct(list.length, total)} %</b></span></summary>${eqList(list)}</details>` : '';
  }).join('') : '';
  modal(`${K.l} <span class="tg" style="background:${K.bg};color:${K.fg};vertical-align:middle;margin-left:6px">${l.length} équip.</span>`,
    `<div class="pbig"><b style="color:${K.c}">${pct(l.length, b)} %</b><span>${l.length} sur ${b} ${K.of}</span></div>
    <p class="what">${WHAT[k]} ${k === 'stock' ? 'Le pourcentage est calculé sur le parc de chaque propriétaire.' : 'Le pourcentage de chaque revendeur et de chaque client est calculé sur ses propres équipements.'}</p>
    ${(k === 'stock' ? stockGroups : tree(l, K.base)) || eqList([])}`);
}
function openParc(){
  const columns = [
    { key:'sold', label:'Vendus', test:isClient },
    ...['stock', 'wait', 'on', 'off'].map(key => ({ key, label:KS[key].l, test:KS[key].test })),
  ];
  const cell = (owner, list, column) => {
    const count = list.filter(column.test).length;
    const share = column.key === 'stock' || column.key === 'sold' ? '' : `<small>${pct(count, list.filter(isClient).length)} %</small>`;
    return `<td class="num">${count ? `<button type="button" class="eq-cell-action" data-park-owner="${esc(owner)}" data-park-state="${column.key}" aria-pressed="false" aria-label="${esc(resName(owner))} : ${count} ${column.label}">${count}${share}</button>` : '0'}</td>`;
  };
  const row = owner => {
    const list = EQ.filter(e => e.reseller === owner);
    return `<tr><td>${esc(resName(owner))}</td>${columns.map(column => cell(owner, list, column)).join('')}</tr>`;
  };
  modal(`Parc · ${EQ.length} équipements`, `<h4 class="lbl" style="margin:0 0 6px">Par propriétaire · % des vendus</h4>
    <div style="overflow-x:auto;border:1px solid #E2E8F0;border-radius:10px"><table class="tbl"><thead><tr><th>Propriétaire</th>${columns.map(column => `<th>${column.label}</th>`).join('')}</tr></thead>
      <tbody>${RES.map(row).join('')}</tbody></table></div>
    <div id="eqParkList" aria-live="polite"></div>`, 860);

  const parkButtons = $$('#md3 [data-park-owner]');
  const listPanel = $('#eqParkList');
  const draw = (selected, list, page) => {
    const { parkOwner: owner, parkState: key } = selected.dataset;
    const column = columns.find(item => item.key === key);
    const perPage = 10;
    const from = page * perPage;
    parkButtons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    listPanel.innerHTML = `<h4 class="lbl" style="margin:12px 0 6px">${esc(resName(owner))} · ${column.label} · ${list.length} équipement(s)</h4>
      <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>IMEI / N° série</th><th>Type</th><th>Client</th><th>Pack</th><th>État</th></tr></thead>
      <tbody>${list.slice(from, from + perPage).map(e => `<tr><td><button type="button" class="eq-cell-action mono" data-eq="${e.i}">${esc(e.imei)}</button></td><td>${esc(e.type)}</td><td>${e.st === 'stock' ? '—' : esc(e.client)}</td><td>${esc(e.pack || '—')}</td><td>${stHtml(e.st)}<span class="sub">${when(e)}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="eq-park-pager"><span>${from + 1}–${Math.min(from + perPage, list.length)} sur ${list.length}</span>
      <button type="button" class="eq-cell-action" data-park-page="${page - 1}" aria-label="Page précédente"${page === 0 ? ' disabled' : ''}>‹</button>
      <button type="button" class="eq-cell-action" data-park-page="${page + 1}" aria-label="Page suivante"${from + perPage >= list.length ? ' disabled' : ''}>›</button></div>`;
    $$('#eqParkList [data-park-page]').forEach(button => {
      button.onclick = () => {
        const next = button.dataset.parkPage;
        draw(selected, list, Number(next));
        ($('#eqParkList [data-park-page]:not(:disabled)') ?? selected).focus();
      };
    });
  };
  parkButtons.forEach(button => {
    button.onclick = () => {
      const column = columns.find(item => item.key === button.dataset.parkState);
      draw(button, EQ.filter(e => e.reseller === button.dataset.parkOwner && column.test(e)), 0);
      listPanel.scrollIntoView({ block:'nearest' });
    };
  });
}
$$('[data-k]').forEach(b => b.onclick = () => b.dataset.k === 'parc' ? openParc() : openState(b.dataset.k));
__on('click', e => { const t = e.target.closest('[data-ks]'); if (t) openState(t.dataset.ks); });

/* ===================== Alerte : équipement installé sans données depuis plus de 1 jour ===================== */
// l'alerte part dès qu'un équipement installé n'a rien envoyé depuis plus de 1 jour (24 h) ;
// il reste « Connecté » jusqu'à 7 jours, puis passe « Non connecté ». La cloche garde les alertes des 7 derniers jours.
const DECO_D = 1;
const DECO = () => EQ.filter(e => isInst(e) && e.ago > DECO_D && e.ago <= DECO_D + 7).sort((a, b) => a.ago - b.ago);
const decoTxt = e => `aucune donnée depuis ${e.ago} j${e.st === 'off' ? ' · passé « Non connecté »' : ''}`;
function openDeco(){
  const l = DECO(), b = EQ.filter(isInst).length;
  modal(`Déconnectés depuis plus de ${DECO_D} j <span class="tg" style="background:#FEF3C7;color:#92400E;vertical-align:middle;margin-left:6px">${l.length} équip.</span>`,
    `<div class="pbig"><b style="color:#B45309">${pct(l.length, b)} %</b><span>${l.length} sur ${b} équipements installés : alerte envoyée ces 7 derniers jours</span></div>
    <p class="what">L’alerte part dès qu’un équipement installé n’a envoyé aucune donnée depuis plus de ${DECO_D} jour. Il reste « Connecté » jusqu’à 7 jours sans données, puis il passe « Non connecté ».</p>${tree(l, isInst)}`);
}
function renderBell(){
  const l = DECO(), MAX = 30;
  $('#bellCnt').textContent = l.length > 99 ? '99+' : l.length;
  $('#bpanel').innerHTML = `<div class="bh"><b>Déconnectés depuis plus de ${DECO_D} j</b><small>${l.length} équipement(s) installé(s) sans données · alertes des 7 derniers jours</small></div>${eqList(l.slice(0, MAX))}
    <div class="bf"><a href="#" data-deco>${l.length > MAX ? `Voir les ${l.length} alertes` : 'Voir le détail'} →</a></div>`;
  $('#bpanel [data-deco]').onclick = ev => { ev.preventDefault(); $('#bpanel').classList.add('hidden'); openDeco(); };
}
function liveAlert(){
  const l = DECO(), e = l[0]; if (!e) return;
  $('#toast').innerHTML = `<div class="toast" role="status"><span class="live">En direct</span><div><b>${esc(e.imei)} · ${esc(e.type)} ne répond plus depuis plus de ${DECO_D} j</b><small>${esc(e.client)} · ${esc(resName(e.reseller))} · ${decoTxt(e)}${l.length > 1 ? ` · ${l.length - 1} autre(s) cette semaine` : ''}</small></div><button class="btn" data-t="see">Voir</button><button class="x" data-t="x" aria-label="Fermer">×</button></div>`;
  $('#toast [data-t=see]').onclick = () => { $('#toast').innerHTML = ''; openEq(e); };
  $('#toast [data-t=x]').onclick = () => { $('#toast').innerHTML = ''; };
}
$('#bell').onclick = e => { e.stopPropagation(); $('#bpanel').classList.toggle('hidden'); };
__on('click', e => { if (!e.target.closest('#bpanel') && !e.target.closest('#bell')) $('#bpanel').classList.add('hidden'); else if (e.target.closest('#bpanel [data-eq], #bpanel [data-ks]')) $('#bpanel').classList.add('hidden'); });

/* ===================== À traiter ===================== */
const ALERTS = [
  { id:'deco', t:'Déconnectés depuis plus de 1 j', tag:['SAV','amber'], test:e => DECO().includes(e),
    what:'Installés chez le client et aucune donnée depuis plus de 1 jour (alertes envoyées ces 7 derniers jours). Au-delà de 7 jours, ils passent « Non connecté ».' },
  { id:'mute', t:'Non connectés > 30 j', tag:['SAV','red'], test:e => e.st === 'off' && e.ago > 30,
    what:'Installés chez le client mais muets depuis plus de 30 jours : le client paie un boîtier qui ne sert pas.', todo:'Ouvrir un ticket SAV et appeler le client.' },
  { id:'late', t:'Installation en attente > 30 j', tag:['Installation','amber'], test:e => e.st === 'wait' && daysFrom(e.aff) > 30,
    what:'Affectés depuis plus de 30 jours et toujours pas installés.', todo:'Planifier l’installation ; suspendre la facturation si le boîtier n’est pas posé.' },
];
function renderTodo(){
  $('#todo').innerHTML = ALERTS.map(a => { const l = EQ.filter(a.test);
    return `<button class="card al" data-al="${a.id}" title="${esc([...new Set(l.map(e => e.client))].join(', '))}"><span class="h"><span class="t">${a.t}</span><span class="tg ${a.tag[1]}">${a.tag[0]}</span></span>
      <span class="n"><b style="color:${a.tag[1] === 'red' ? '#B91C1C' : '#B45309'}">${l.length}</b>équipement(s)</span></button>`; }).join('');
  $$('[data-al]').forEach(b => b.onclick = () => { const a = ALERTS.find(x => x.id === b.dataset.al), l = EQ.filter(a.test);
    modal(`${a.t} <span class="tg ${a.tag[1]}" style="vertical-align:middle;margin-left:6px">${a.tag[0]}</span>`, `<p class="what">${a.what}</p>${tree(l)}`); });
}

/* ===================== Graphiques ===================== */
const SEL = { client:null, type:null, last:null, month:null };
const detail = (id, head, list, extra = '') => { $(id).innerHTML = `<div class="dh">${head}</div><div class="db">${eqList(list)}${extra}</div>`; };
const hbars = (id, rows, key, max, onPick) => {
  $(id).innerHTML = rows.map(r => `<button class="hb${SEL[key] === r.k ? ' on' : ''}" data-hk="${esc(r.k)}"><span class="nm">${esc(r.k)}</span>
    <span class="bx" style="width:${r.l.length / max * 100}%">${ORDER.map(s => { const n = r.l.filter(e => e.st === s).length; return n ? `<i style="flex:${n};background:${ST[s].c}" title="${ST[s].l} : ${n}"></i>` : ''; }).join('')}</span>
    <span class="c">${r.l.length}</span></button>`).join('');
  $$(`${id} [data-hk]`).forEach(b => b.onclick = () => { SEL[key] = b.dataset.hk; onPick(); });
};

// 1 · Par revendeur et client : barre en % (connecté, non connecté, non installé) ; à droite, les non connectés et les non installés
let OPEN_R = RES[0];
function renderClient(){
  if (!SEL.client) SEL.client = 'r|' + RES[0];
  const bad = l => { const t = stat(l); return t.a ? (t.off + t.wait) / t.a : 0; }, rows = [];
  RES.forEach(r => { const l = EQ.filter(e => e.reseller === r && isClient(e));
    rows.push({ k:'r|' + r, nm:resName(r), l, lvl:'rv', open:OPEN_R === r });
    if (OPEN_R === r) [...new Set(l.map(e => e.client))].map(c => ({ c, l:l.filter(e => e.client === c) })).sort((a, b) => bad(b.l) - bad(a.l))
      .forEach(x => rows.push({ k:'c|' + x.c, nm:x.c, l:x.l, lvl:'cl' })); });
  $('#gClientLeg').innerHTML = ['on', 'off', 'wait'].map(k => `<span><span class="key" style="background:${ST[k].c}"></span>${ST[k].l}</span>`).join('') + '<span style="color:#475569">installé = vert + rouge</span>';
  $('#gClient').innerHTML = rows.map(r => { const t = stat(r.l);
    return `<button class="hb2 ${r.lvl}${SEL.client === r.k ? ' on' : ''}" data-ck="${esc(r.k)}" title="${esc(r.nm)} : ${pct(t.inst, t.a)} % installés · ${pct(t.on, t.inst)} % des installés connectés"><span class="nm">${r.lvl === 'rv' ? `<span class="chev" style="transform:rotate(${r.open ? 90 : 0}deg)">▸</span>` : ''}${esc(r.nm)}</span>
      <span class="bx">${[['on', t.on], ['off', t.off], ['wait', t.wait]].map(([k, v]) => v ? `<i style="flex:${v};background:${ST[k].c}" title="${ST[k].l} : ${v} (${pct(v, t.a)} %)">${pct(v, t.a) >= 9 ? pct(v, t.a) + ' %' : ''}</i>` : '').join('')}</span>
      <span class="c">${t.a}</span></button>`; }).join('');
  $$('#gClient [data-ck]').forEach(b => b.onclick = () => { const k = b.dataset.ck;
    if (k.startsWith('r|')) { const r = k.slice(2); OPEN_R = OPEN_R === r && SEL.client === k ? null : r; }
    SEL.client = k; renderClient(); });
  const [lv, nm] = [SEL.client.slice(0, 1), SEL.client.slice(2)];
  const l = EQ.filter(e => isClient(e) && (lv === 'r' ? e.reseller === nm : e.client === nm)), t = stat(l);
  const nc = l.filter(e => e.st === 'off').sort((a, b) => b.ago - a.ago), ni = l.filter(e => e.st === 'wait').sort((a, b) => daysFrom(b.aff) - daysFrom(a.aff));
  $('#dClient').innerHTML = `<div class="dh"><b>${esc(lv === 'r' ? resName(nm) : nm)}</b><span style="font-size:12px;color:#475569">${lv === 'c' ? esc(resName(l[0]?.reseller || '')) + ' · ' : ''}${t.a} équip. vendus</span></div>${q4(l)}
    <div class="db" style="max-height:420px"><div class="sh" style="color:#991B1B">Non connectés · ${nc.length}</div>${eqList(nc)}<div class="sh" style="color:#92400E">Non installés · ${ni.length}</div>${eqList(ni)}</div>`;
}
// 2 · Top 5 produits vendus (équipements affectés à un client), détail par revendeur à droite
function renderType(){
  const sold = EQ.filter(isClient), stock = EQ.filter(e => e.st === 'stock');
  const ty = [...new Set(EQ.map(e => e.type))].map(k => ({ k, l:sold.filter(e => e.type === k), s:stock.filter(e => e.type === k).length })).sort((a, b) => b.l.length - a.l.length);
  const top = ty.slice(0, 5), rest = ty.slice(5), max = top[0].l.length, most = [...ty].sort((a, b) => b.s - a.s)[0];
  if (!SEL.type || !top.some(t => t.k === SEL.type)) SEL.type = top[0].k;
  $('#gType').innerHTML = top.map((t, i) => `<button class="hb t5${SEL.type === t.k ? ' on' : ''}" data-tk="${t.k}"><span class="nm"><span class="rk">${i + 1}</span>${t.k}</span>
      <span class="bx" style="width:${t.l.length / max * 100}%"><i style="flex:1;background:#2563EB"></i></span><span class="c"><b>${t.l.length}</b> · ${pct(t.l.length, sold.length)} %</span></button>`).join('')
    + `<p class="t5n">${rest.length ? `Autres modèles : ${rest.map(t => `${t.k} ${t.l.length}`).join(' · ')}. ` : ''}${most.s ? `Le plus en stock : <b>${most.k}</b>, ${most.s} en stock pour ${most.l.length} vendus.` : ''}</p>`;
  $$('#gType [data-tk]').forEach(b => b.onclick = () => { SEL.type = b.dataset.tk; renderType(); });
  const t = ty.find(x => x.k === SEL.type);
  $('#dType').innerHTML = `<div class="dh"><b>${t.k}</b><span style="font-size:12px;color:#475569">${t.l.length} vendus · ${pct(t.l.length, sold.length)} % des ventes · ${t.s} en stock</span></div>${q4(t.l)}
    <div class="db"><ul class="el">${RES.map(r => { const g = t.l.filter(e => e.reseller === r), x = stat(g); return g.length ? `<li data-t5="${r}"><span><b>${esc(resName(r))}</b><small>${x.inst} installés · ${x.on} connectés · ${x.wait} non installés</small></span><span style="text-align:right" class="mono">${g.length}<small>${pct(g.length, t.l.length)} % des ventes</small></span></li>` : ''; }).join('')}</ul></div>`;
  $$('#dType [data-t5]').forEach(li => li.onclick = () => { const r = li.dataset.t5, g = t.l.filter(e => e.reseller === r);
    modal(`${t.k} · ${esc(resName(r))} <span class="tg" style="background:#DBEAFE;color:#1E40AF;vertical-align:middle;margin-left:6px">${g.length} vendus</span>`, `${q4(g, false, 'box')}${tree(g)}`); });
}
// 3 · Dernière communication (tranches)
const BUCKETS = [
  { k:'1',   l:'≤ 1 j',   c:'#059669', test:e => e.ago !== null && e.ago <= 1 },
  { k:'7',   l:'2–7 j',   c:'#34D399', test:e => e.ago !== null && e.ago > 1 && e.ago <= 7 },
  { k:'30',  l:'8–30 j',  c:'#F59E0B', test:e => e.ago !== null && e.ago > 7 && e.ago <= 30 },
  { k:'90',  l:'31–180 j',c:'#F87171', test:e => e.ago !== null && e.ago > 30 && e.ago <= 180 },
  { k:'max', l:'> 180 j', c:'#DC2626', test:e => e.ago !== null && e.ago > 180 },
  { k:'never', l:'Jamais', c:'#D97706', test:e => e.st === 'wait' },
];
function vcols(id, keys, labels, vals, sel, fut, onPick){
  const max = Math.max(1, ...vals.map(v => v.reduce((a, x) => a + x.n, 0)));
  $(id).innerHTML = keys.map((k, i) => { const t = vals[i].reduce((a, x) => a + x.n, 0);
    return `<button class="${sel === k ? 'on' : ''}${fut(i) ? ' fut' : ''}" ${fut(i) ? '' : `data-vk="${k}"`} title="${labels[i]} : ${t} équipement(s)">
      <span class="vl">${t || ''}</span><span class="stk2" style="height:${t / max * 82}%">${vals[i].map(x => x.n ? `<i style="flex:${x.n};background:${x.c}"></i>` : '').join('')}</span></button>`; }).join('');
  $(id + 'X').innerHTML = labels.map((l, i) => `<span class="${sel === keys[i] ? 'on' : ''}${fut(i) ? ' fut' : ''}">${l}</span>`).join('');
  $$(`${id} [data-vk]`).forEach(b => b.onclick = () => onPick(b.dataset.vk));
}
function renderLast(){
  const lists = BUCKETS.map(b => EQ.filter(b.test));
  if (!SEL.last) SEL.last = 'max';
  vcols('#gLast', BUCKETS.map(b => b.k), BUCKETS.map(b => b.l), lists.map((l, i) => [{ n:l.length, c:BUCKETS[i].c }]), SEL.last, () => false, k => { SEL.last = k; renderLast(); });
  const b = BUCKETS.find(x => x.k === SEL.last);
  detail('#dLast', `<b>${b.k === 'never' ? 'Jamais connectés' : 'Dernier envoi ' + b.l}</b><span style="font-size:12px;color:#475569">${EQ.filter(b.test).length} équip.</span>`, EQ.filter(b.test).sort((x, y) => (y.ago ?? 0) - (x.ago ?? 0)));
}
// 4 · Affectations par mois, janvier → décembre (‹ année ›)
let YEAR = REF.getFullYear();
function renderMonth(){
  const keys = Array.from({ length:12 }, (_, i) => `${YEAR}-${i}`), inM = (e, i) => e.aff && e.aff.getFullYear() === YEAR && e.aff.getMonth() === i;
  const fut = i => new Date(YEAR, i, 1) > REF;
  if (!SEL.month || !keys.includes(SEL.month)) { const last = [...keys].reverse().find((k, j) => EQ.some(e => inM(e, 11 - j))); SEL.month = last || keys[REF.getFullYear() === YEAR ? REF.getMonth() : 0]; }
  vcols('#gMonth', keys, keys.map((k, i) => MOIS[i].replace('.', '') + (i === 0 ? ` ${String(YEAR).slice(2)}` : '')),
    keys.map((k, i) => ORDER.map(s => ({ n:EQ.filter(e => inM(e, i) && e.st === s).length, c:ST[s].c }))), SEL.month, fut, k => { SEL.month = k; renderMonth(); });
  const yTot = EQ.filter(e => e.aff && e.aff.getFullYear() === YEAR).length;
  $('#gMonthS').innerHTML = `<span class="ynav"><button data-y="-1" aria-label="Année précédente">‹</button><b>${YEAR}</b><button data-y="1" aria-label="Année suivante">›</button></span> · ${yTot} équipement(s) affecté(s) · couleur = état actuel`;
  $$('#gMonthS [data-y]').forEach(b => b.onclick = () => { YEAR += +b.dataset.y; SEL.month = null; renderMonth(); });
  const m = +SEL.month.split('-')[1], l = EQ.filter(e => inM(e, m));
  detail('#dMonth', `<b>Affectés en ${MOIS[m]} ${YEAR}</b><span style="font-size:12px;color:#475569">${l.length} équip.</span>`, l);
}

/* ===================== Fiche d'un équipement ===================== */
function openEq(e){
  const tile = (t, v, s = '') => `<div><span>${t}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  const others = EQ.filter(x => x.client === e.client && x !== e && e.st !== 'stock');
  modal(`<span style="font-family:'IBM Plex Mono',monospace">${esc(e.imei)}</span> · ${esc(e.type)} <span class="tg" style="background:${ST[e.st].bg};color:${ST[e.st].fg};vertical-align:middle;margin-left:6px">${ST[e.st].l}</span>`,
    `<p class="what">${WHAT[e.st]}</p>
    <div class="ft">
      ${tile('Client', esc(e.client), 'revendeur : ' + esc(e.reseller))}
      ${tile('Pack', e.packHtml)}
      ${tile('Affecté le', fmtD(e.aff), e.aff ? `il y a ${daysFrom(e.aff)} j` : '')}
      ${tile('Dernier envoi', e.last ? fmtD(e.last) : 'jamais', e.ago !== null ? `il y a ${e.ago} j` : e.st === 'wait' ? `en attente depuis ${daysFrom(e.aff)} j` : '')}
      ${tile('Activité 30 j', e.act !== null ? `${e.act} / 30 j` : '—', e.act !== null ? `<span class="act" style="display:block"><i style="width:${e.act / 30 * 100}%"></i></span>` : 'aucun envoi')}
      ${tile('SIM', esc(e.sim || '—'), esc(e.simOffer))}
    </div>
    ${others.length ? `<h4 class="lbl" style="margin:14px 0 6px">Autres équipements de ${esc(e.client)} (${others.length})</h4>${eqList(others.slice(0, 8))}${others.length > 8 ? `<p style="font-size:12px;color:#475569;margin:6px 0 0">… et ${others.length - 8} autre(s) : filtrez la liste sur ${esc(e.client)}.</p>` : ''}` : ''}`, 680);
}
$$('#eq-list tbody tr').forEach((tr, i) => tr.onclick = () => openEq(EQ[i]));

/* ===================== Filtres de la liste (le tableau n'est pas modifié, seules les lignes sont masquées) ===================== */
$('#fOwner').innerHTML = '<option>Tous les clients</option>' + RES.map(r => `<optgroup label="${resName(r)}">${[...new Set(EQ.filter(e => e.reseller === r && isClient(e)).map(e => e.client))].sort((a, b) => a.localeCompare(b, 'fr')).map(c => `<option>${esc(c)}</option>`).join('')}</optgroup>`).join('') + `<optgroup label="Stock">${RES.map(r => `<option>Stock ${esc(r)}</option>`).join('')}</optgroup>`;
{ const t = stat(EQ), n = by(); $('#eqSub').textContent = `${EQ.length} équipements · ${t.on} connectés · ${t.off} non connectés · ${t.wait} non installés · ${n.stock} en stock — ${FA_VIEW ? `clients de ${FA_VIEW}` : 'Réseau Tunav et revendeurs'}`; }
if (FA_VIEW) $('#pSub').textContent = `Boîtiers GPS de vos clients (${FA_VIEW}) : installés ou non, connectés ou non, quoi faire.`;
const DEFAULT_PAGE_SIZE = 25;
let ETAT = 'all', limit = DEFAULT_PAGE_SIZE, alertFilter = '';
const ETABS = [
  { k:'all',  l:'Tous',          c:'#334155', bg:'#F1F5F9', test:() => true },
  { k:'stock',l:'Stock',         test:KS.stock.test },
  { k:'wait', l:'Non installés', test:KS.wait.test },
  { k:'on',   l:'Connectés',     test:KS.on.test },
  { k:'off',  l:'Non connectés', test:KS.off.test },
];
function renderTabs(l){
  $('#eqTabs').style.setProperty('--n', ETABS.length);
  $('#eqTabs').innerHTML = ETABS.map(x => { const K = KS[x.k] || x, group = l.filter(x.test);
    const tunav = group.filter(e => e.reseller === 'Tunav').length;
    const sub = FA_VIEW ? `${pct(group.length, l.length)} % du parc filtré` : `Tunav ${tunav} · Revendeurs ${group.length - tunav}`;
    return `<button role="tab" aria-selected="${ETAT === x.k}" class="${ETAT === x.k ? 'on' : ''}" data-et="${x.k}" style="--c:${K.c};--bg:${K.bg}"><span>${x.l}</span><b>${group.length}</b><em>${sub}</em></button>`; }).join('');
  $$('#eqTabs [data-et]').forEach(b => b.onclick = () => { ETAT = b.dataset.et; applyFilters(); });
}
const FI = $$('#eq-filters input, #eq-filters select');   // recherche, type, revendeur, client, statut, pack, connexion
const options = values => values.map(value=>`<option>${esc(value)}</option>`).join('');
FI[1].innerHTML = options(['Tous les types', ...[...new Set(EQ.map(e=>e.type))].sort()]);
FI[2].innerHTML = options(['Tous', ...RES]);
FI[5].innerHTML = options(['Tous les packs', ...[...packNames.values()].map(pack=>pack.name), 'Aucun pack']);
FI[6].options[1].textContent = `Connecté (≤ ${opts.data.connectionHours} h)`;
const DEF = FI.map(f => f.value);
const ALERT_FILTERS = {
  direct: { label:'Sans données depuis plus de 24 h · alertes des 7 derniers jours', test:e => isInst(e) && e.ago > DECO_D && e.ago <= DECO_D + 7 },
  non_connecte_30: { label:'Sans communication depuis plus de 30 jours', test:e => isInst(e) && e.ago > 30 },
  attente_30: { label:'En attente d’installation depuis plus de 30 jours', test:e => e.st === 'wait' && daysFrom(e.aff) > 30 },
};
function applyFilters(keep){
  if (keep !== true) limit = DEFAULT_PAGE_SIZE;
  const [q, type, res, owner, stat, pack, conn] = FI.map(f => f.value);
  const pass = [], matched = [];
  EQ.forEach(e => {
    const ok0 = (!q || e.tr.textContent.toLowerCase().includes(q.toLowerCase()))
      && (type.startsWith('Tous') || e.type === type)
      && (res === 'Tous' || e.reseller === res)
      && (owner.startsWith('Tous') || e.client === owner || (e.st === 'stock' && owner === `Stock ${e.reseller}`))
      && (stat.startsWith('Tous') || (stat === 'Installé' && (e.st === 'on' || e.st === 'off')) || (stat === 'Non installé' && e.st === 'wait') || (stat === 'Stock' && e.st === 'stock') || (stat.startsWith('Hors ligne') && e.ago !== null && e.ago > 1))
      && (pack.startsWith('Tous') || (pack === 'Aucun pack' ? !e.pack || e.pack === 'Aucun pack' : e.pack === pack))
      && (conn === 'Tous' || (conn.startsWith('Connecté') ? e.st === 'on' : e.st === 'off'))
      && (!alertFilter || ALERT_FILTERS[alertFilter].test(e));
    if (ok0) pass.push(e);
    const ok = ok0 && ETABS.find(x => x.k === ETAT).test(e);
    if (ok) matched.push(e);
  });
  const shown = new Set(matched.slice(0, limit));
  EQ.forEach(e => { e.tr.style.display = shown.has(e) ? '' : 'none'; });
  renderTabs(pass);
  $('#eqCount').textContent = `${matched.length} / ${EQ.length} équipement(s)${alertFilter ? ` · ${ALERT_FILTERS[alertFilter].label}` : ''}`;
  $('#eqMore').innerHTML = limit < matched.length ? `<button type="button" data-limit="more">Afficher 25 de plus</button><button type="button" data-limit="all">Tout afficher (${matched.length})</button>` : '';
  $$('#eqMore [data-limit]').forEach(button => {
    button.onclick = () => {
      const action = button.dataset.limit;
      limit = action === 'all' ? matched.length : limit + DEFAULT_PAGE_SIZE;
      applyFilters(true);
      ($('#eqMore [data-limit="more"]') ?? $('#eqReset'))?.focus();
    };
  });
}
FI.forEach(f => f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', () => applyFilters()));
$('#eqReset').onclick = () => { FI.forEach((f, i) => f.value = DEF[i]); ETAT = 'all'; alertFilter = ''; applyFilters(); };

const routeFilters = new URLSearchParams(location.search);
const tabAliases = { tous:'all', non_installe:'wait', connecte:'on', non_connecte:'off' };
const routeTab = routeFilters.get('etat');
const selectedTab = Object.hasOwn(tabAliases, routeTab) ? tabAliases[routeTab] : routeTab;
if (ETABS.some(tab => tab.k === selectedTab)) ETAT = selectedTab;
if (routeTab === 'installe') FI[4].value = 'Installé';
const routeAlert = routeFilters.get('alerte');
if (Object.hasOwn(ALERT_FILTERS, routeAlert)) alertFilter = routeAlert;
for (const [key, index] of [['q', 0], ['type', 1], ['revendeur', 2], ['proprietaire', 3], ['pack', 5]]) {
  const requested = routeFilters.get(key);
  const value = key === 'pack' ? packNames.get(Number(requested))?.name ?? requested : requested;
  if (!value || (key === 'revendeur' && FA_VIEW)) continue;
  const field = FI[index];
  if (key === 'q') field.value = value;
  else {
    const match = [...field.options].find(option => option.value === (value === 'none' ? 'Aucun pack' : value));
    if (match) field.value = match.value;
  }
}

renderKpis(); renderClient(); renderType(); renderLast(); renderMonth(); applyFilters(); renderBell();
if (location.search) setTimeout(() => $('#eqTabs').scrollIntoView({ block:'start' }), 100);
setTimeout(liveAlert, 1500);

  if (typeof opts.after === 'function') opts.after({ setView: typeof setView === 'function' ? setView : null });
  return () => {
    __listeners.forEach(([t, f, c]) => document.removeEventListener(t, f, c));
    __timers.forEach((id) => { window.clearTimeout(id); window.clearInterval(id); });
  };
}
