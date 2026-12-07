/* eslint-disable */
// @ts-nocheck
/**
 * Script de la maquette validée Clients-v3.html (FleetAdmin-maquettes v3), généré par scripts/port-maquette.py.
 * Même données, mêmes calculs, mêmes fenêtres que la maquette ; monté par la page React du back-office.
 */
export function mount(__root, opts = {}) {
  const __listeners = [];
  // Écouteurs actifs tant que la page est affichée, retirés quand on la quitte.
  const __on = (type, fn, capture) => {
    const w = (e) => { if (__root.isConnected) fn(e); };
    document.addEventListener(type, w, capture);
    __listeners.push([type, w, capture]);
  };
  // compte connecté (fa-view = revendeur, fa-role = profil SAV) fourni par le back-office ; rien n'est écrit dans le navigateur
  const localStorage = {
    getItem: (k) => (k === 'fa-view' ? opts.view || '' : k === 'fa-role' ? opts.role || '' : null),
    setItem: () => {},
    removeItem: () => {}
  };
  // liens vers les autres pages de la maquette → navigation du back-office
  const location = {
    get pathname() { return '/Clients-v3.html'; },
    get search() { return opts.search || ''; },
    get hash() { return ''; },
    set href(v) { if (opts.navigate) opts.navigate(v); },
    replace: (v) => { if (opts.navigate) opts.navigate(v); },
    reload: () => {}
  };

/* ---------------- Données fictives (alignées sur la capture actuelle) ---------------- */
// Données fictives écrites pour le 19/10/2026, recalées sur la date du jour à l'ouverture
const DATA_DATE = new Date('2026-10-19T12:00:00');
let TODAY = new Date(); TODAY.setHours(12,0,0,0);
const REAL_TODAY = new Date(TODAY);
const PACKS = [
  {id:1, name:'FleetIQ Secure',   color:'#2563eb'},
  {id:2, name:'FleetIQ Pro',      color:'#4f46e5'},
  {id:3, name:'FleetIQ Mechanic', color:'#d97706'},
  {id:4, name:'FleetIQ Vision',   color:'#059669'},
];
// eq: [serial, dateAffectation(DateContract), dateFirstSend|null, lastPosition|null]
// CLIENTS = clients visibles par le compte connecté (tous pour le super admin Tunav, ceux du revendeur sinon)
const ALL_CLIENTS = [
  {id:12, name:'Distribution Nord',   reseller:'Tunav', rev:false, pack:2, blocked:true,  exp:'2026-09-30', last:'2026-01-05T01:00', eq:[['863719061234501','2025-12-10',null,null]]},
  {id:14, name:'Fret International',  reseller:'Tunav', rev:false, pack:1, blocked:false, exp:'2026-11-20', last:'2026-10-14T09:12', eq:[['863719061234502','2026-02-01','2026-02-03','2026-10-19T08:40'],['863719061234503','2026-06-15','2026-06-16','2026-10-02T17:05']]},
  {id:15, name:'Livraison Rapide',    reseller:'MyCom', rev:false, pack:null, blocked:true, exp:'2026-08-15', last:null, eq:[]},
  {id:16, name:'Logistique Sud',      reseller:'MyCom', rev:false, pack:2, blocked:false, exp:'2027-03-31', last:'2026-04-01T01:00', eq:[['863719061234504','2026-03-20','2026-03-22','2026-10-19T07:55']]},
  {id:17, name:'MyCom',               reseller:'Tunav', rev:true,  pack:1, blocked:false, exp:'2026-12-31', last:'2026-10-17T15:30', eq:[['863719061234505','2026-01-12','2026-01-13','2026-10-19T09:01'],['863719061234506','2026-01-12','2026-01-14','2026-10-18T22:10'],['863719061234507','2026-05-03','2026-05-04','2026-10-19T06:30']]},
  {id:18, name:'Société Médicale ABC',reseller:'Tunav', rev:false, pack:3, blocked:false, exp:'2026-12-05', last:'2025-04-10T01:00', eq:[['863719061234508','2025-03-01','2025-03-02','2026-10-19T05:20'],['863719061234509','2025-03-01','2025-03-03','2026-07-28T11:45']]},
  {id:19, name:'Agri Transport Béja', reseller:'Tunav', rev:false, pack:4, blocked:false, exp:'2027-09-30', last:'2026-10-18T10:05', eq:[['863719061234510','2026-10-01','2026-10-02','2026-10-19T08:15'],['863719061234511','2026-10-01','2026-10-02','2026-10-19T08:16'],['863719061234512','2026-10-01','2026-10-03','2026-10-19T07:59']]},
  {id:20, name:'Transport Sahel',     reseller:'MyCom', rev:false, pack:1, blocked:false, exp:'2026-11-08', last:'2026-09-02T14:20', eq:[['863719061234513','2026-08-25',null,null],['863719061234514','2026-08-25',null,null]]},
  {id:21, name:'BTP Carthage',        reseller:'Tunav', rev:false, pack:2, blocked:false, exp:'2027-02-28', last:'2026-10-16T08:45', eq:[['863719061234515','2026-04-11','2026-04-12','2026-10-19T09:10'],['863719061234516','2026-04-11','2026-04-12','2026-10-18T19:40']]},
];
// VIEW : '' = super admin Tunav, sinon nom du revendeur connecté · OWNER : filtre propriétaire de toute la page (super admin)
let CLIENTS = ALL_CLIENTS, VIEW = '', OWNER = '';

/* ---------------- Helpers ---------------- */
const $ = s => document.querySelector(s);
const DAY = 864e5;
const d0 = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const fmtD = s => s ? new Date(s).toLocaleDateString('fr-FR') : '—';
const fmtDT = s => s ? new Date(s).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
const daysSince = s => Math.floor((d0(TODAY) - d0(s)) / DAY);
const daysUntil = s => Math.round((d0(s) - d0(TODAY)) / DAY);
const pct = (a,b) => b ? Math.round(a*100/b) : 0;
const packOf = id => PACKS.find(p => p.id === id);
const safeText = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

// Un seul délai (filtre « Délai » de À traiter) pour l'échéance et l'inactivité ; 30 j à l'ouverture
const P = { renew:30, inact:30, hours:24, pctOff:50 };
const F = { search:'', type:'', status:'', pack:'', conn:'', alert:'' };

// Blocage 30 j après la date d'expiration : entre l'échéance et le blocage, le client (ou revendeur) reste actif
const GRACE = 30;
const isActive = c => !c.blocked && (!c.exp || daysUntil(c.exp) >= -GRACE);
const inGrace = c => !c.blocked && !!c.exp && daysUntil(c.exp) < 0 && daysUntil(c.exp) >= -GRACE;
const blockIn = c => GRACE + daysUntil(c.exp);                                      // jours restants avant le blocage
const blockDate = c => { const d = new Date(c.exp.length === 10 ? c.exp + 'T12:00:00' : c.exp); d.setDate(d.getDate() + GRACE); return d; };
const eqConnected = e => !!e[3] && (TODAY - new Date(e[3])) <= P.hours * 36e5;
const connCount = c => c.eq.filter(eqConnected).length;
const neverSent = e => !e[2];
const ACTIVITY_DAYS = 3;
const isDirectClient = c => c.reseller === 'Tunav' && !c.rev;
const isRecentlyConnected = c => !!c.last && new Date(c.last) <= TODAY && daysSince(c.last) <= ACTIVITY_DAYS;
const isInactive = c => isDirectClient(c) && isActive(c) && !isRecentlyConnected(c);
const clientStatus = c => isInactive(c) ? '<span class="st warn"><i></i>Non actif</span>'
  : isActive(c) && !isDirectClient(c) ? '<span class="st on"><i></i>Non bloqué</span>' : statusHtml(c);

/* ---------------- Règles des alertes (cf. documentation) ---------------- */
const ALERTS = [
  { id:'grace', ref:'A-04', tag:['Blocage','red'], title:()=>`Bloqués dans ≤ ${GRACE} j`,
    test:inGrace, desc:list => list.length ? `premier : dans ${Math.min(...list.map(blockIn))} j` : 'aucun blocage proche', unit:'client(s)' },
  { id:'renew', ref:'A-01', tag:['Échéance','amber'], title:()=>`Échéance ≤ ${P.renew} j`,
    test:c => isActive(c) && c.exp && daysUntil(c.exp) >= 0 && daysUntil(c.exp) <= P.renew,
    desc:list => list.length ? `première : ${list.map(c=>daysUntil(c.exp)).sort((a,b)=>a-b)[0]} j` : 'aucune échéance proche', unit:'client(s)' },
  { id:'inact', ref:'A-02', tag:['Relance','amber'], title:()=>`Sans connexion > ${P.inact} j`,
    test:c => isActive(c) && (!c.last || daysSince(c.last) > P.inact),
    desc:() => 'clients actifs uniquement', unit:'client(s)' },
];

/* ---------------- Comparaison optionnelle (bouton « Comparer ») ---------------- */
const CMPC = { on:false, mode:'30', date:'' };
const refDate = () => CMPC.mode==='year' ? new Date(TODAY.getFullYear()-1, TODAY.getMonth(), TODAY.getDate(), 12)
  : CMPC.mode==='custom' && CMPC.date ? new Date(CMPC.date+'T12:00:00') : new Date(TODAY.getTime() - 30*DAY);
const existsAt = (c,D) => !c.since || d0(c.since) <= d0(D);
const activeAt = (c,D) => existsAt(c,D) && !(c.blockedOn && d0(c.blockedOn) <= d0(D)) && !(c.blocked && !c.blockedOn) && (!c.exp || (d0(D) - d0(c.exp)) / DAY <= GRACE);
const dlt = (n, p, inverse=false) => { const v = n - p; if (!v) return ' <span class="dlt eq">= 0</span>';
  const good = inverse ? v < 0 : v > 0; return ` <span class="dlt ${good?'pos':'neg'}">${v>0?'+':''}${v}</span>`; };

/* ---------------- Détail d'une carte « À traiter » ---------------- */
function openAlert(id){
  const a = ALERTS.find(x=>x.id===id), list = CLIENTS.filter(a.test);
  // colonnes selon la carte : ce qui explique pourquoi le client est dans la liste
  const COLS = {
    grace:{ h:['Client','Expiré le','Bloqué le','Reste'], row:c=>[c.name + (c.rev ? ' <small class="note">revendeur</small>' : '') + ownSmall(c), fmtD(c.exp), blockDate(c).toLocaleDateString('fr-FR'), `<span class="ago ${blockIn(c)<=10?'bad':'warn'}">dans ${blockIn(c)} j</span>`],
            sort:(x,y)=>blockIn(x)-blockIn(y) },
    renew:{ h:['Client','Pack','Échéance','Reste'], row:c=>{ const du = daysUntil(c.exp); return [c.name + ownSmall(c), packsHtml(c), fmtD(c.exp), `<span class="ago ${du<=10?'bad':'warn'}">J-${du}</span>`]; },
            sort:(x,y)=>daysUntil(x.exp)-daysUntil(y.exp), dec:'Lancer la relance de renouvellement ; à 10 jours, valider le paiement.' },
    inact:{ h:['Client','Dernière connexion','Depuis'], row:c=>[c.name + ownSmall(c), c.last ? fmtD(c.last) : 'jamais', c.last ? `<b style="color:var(--red)">${daysSince(c.last)} j</b>` : '—'],
            sort:(x,y)=>(x.last?daysSince(x.last):1e9) < (y.last?daysSince(y.last):1e9) ? 1 : -1, dec:'Appeler le client : proposer une formation ou une démonstration de son pack.' },
  }[id];
  const rows = list.slice().sort(COLS.sort);
  $('#modal').innerHTML = `<div class="ov" id="ov"><div class="modal" role="dialog" aria-modal="true" style="max-width:620px">
    <div class="mh"><h3>${a.title()} <span class="tag ${a.tag[1]}" style="vertical-align:middle;margin-left:6px">${a.tag[0]}</span></h3><button class="x" data-x aria-label="Fermer">×</button></div>
    <div class="mb">
      <p class="dl" style="margin-top:0"><b>${fmtN(rows.length)} client(s)</b>${splitOwners(rows) ? ` · ${splitOwners(rows)}` : ''} · cliquez sur un client pour ouvrir sa fiche</p>
      ${rows.length ? `<table class="ft-t al-t"><thead><tr>${COLS.h.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(c=>`<tr data-oc="${c.id}">${COLS.row(c).map((v,i)=>`<td>${i===0?`<b>${v}</b>`:v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
        : '<p class="note" style="text-align:center;padding:16px">Aucun client avec ce délai.</p>'}
    </div>
    <div class="mf"><button class="btn" data-filt="${id}">Filtrer le tableau</button><button class="btn primary" data-x>Fermer</button></div></div></div>`;
  $('#ov').onclick = e => { if (e.target.id==='ov' || e.target.closest('[data-x]')) $('#modal').innerHTML = ''; };
  $('#modal [data-filt]').onclick = ()=>{ $('#modal').innerHTML = ''; F.alert = id; renderAll(); $('#rows').scrollIntoView({behavior:'smooth', block:'start'}); };
}

/* ---------------- Rendu KPI ---------------- */
let CONN_PAGE = 0;
const CONN_PAGE_SIZE = 4;
let BI_ON = false, BI_PULSE = false;
function ownerStats(name){
  const cl = ALL_CLIENTS.filter(c=>!c.rev && c.reseller===name);
  const eq = cl.reduce((t,c)=>t+c.eq.length,0);
  const on = cl.reduce((t,c)=>t+connCount(c),0);
  const blk = cl.filter(c=>!isActive(c)).length;
  const ech = cl.filter(ALERTS[1].test).length;
  return {n:cl.length, eq, on, blk, ech, bp:pct(blk,cl.length), cp:pct(on,eq)};
}
function renderStatusKpi(blocked, total){
  const followsActivity = !VIEW && (!OWNER || OWNER==='Tunav');
  const direct = CLIENTS.filter(c=>isDirectClient(c) && isActive(c));
  const inactive = direct.filter(isInactive).length;
  const statuses = [
    {key:'active', label:'Actifs', count:followsActivity ? direct.length-inactive : null, base:direct.length},
    {key:'blocked', label:'Bloqués', count:blocked, base:total},
    {key:'inactive', label:'Non actifs', count:followsActivity ? inactive : null, base:direct.length},
  ];
  $('#k02').innerHTML = statuses.map(({key,label,count,base})=>{
    const value = count===null || (BI_ON && !base) ? '—' : BI_ON ? `${pct(count,base)} %` : fmtN(count);
    return `<span class="status-kpi-metric status-kpi-${key}">
      <span class="status-kpi-label">${label}</span>
      <span class="status-kpi-value">${value}</span>
      ${BI_ON && count!==null ? `<small>${fmtN(count)} client${count>1?'s':''}</small>` : ''}
    </span>`;
  }).join('');
  $('#k02s').textContent = followsActivity
    ? 'Activité des clients directs Tunav non bloqués · Blocage sur les clients affichés'
    : 'Activité suivie pour les clients directs Tunav · Blocage sur les clients affichés';
}
function renderKpis(){
  const total = CLIENTS.length;
  const rev = CLIENTS.filter(c=>c.rev).length;
  const active = CLIENTS.filter(isActive).length;
  const blocked = total-active;
  const equipment = CLIENTS.filter(c=>!c.rev).reduce((count,c)=>count+c.eq.length,0);
  const eqOn = CLIENTS.filter(c=>!c.rev).reduce((t,c)=>t+connCount(c),0);
  $('#k01').textContent = fmtN(total);
  $('#k01s').textContent = VIEW ? `clients de ${VIEW} · ${fmtN(equipment)} équip.`
    : OWNER ? `${fmtN(equipment)} équip. · ${pct(eqOn,equipment)} % connectés`
    : rev ? `dont ${rev} revendeur(s) · ${fmtN(equipment)} équip.` : `${fmtN(equipment)} équip.`;
  renderStatusKpi(blocked, total);
  const echN = expiryClients().length;
  $('#kEchCount').textContent = `${fmtN(echN)} client(s)`;
  const echBi = $('#kEchBi');
  if (echBi){
    const eqOff = equipment - eqOn;
    echBi.textContent = BI_ON
      ? (OWNER
        ? `${fmtN(eqOn)} connectés · ${fmtN(eqOff)} hors ligne · ${fmtN(blocked)} bloqués`
        : `Réseau · ${fmtN(eqOn)} équip. connectés · ${fmtN(blocked)} clients bloqués`)
      : '';
  }
  pulseBiCards();
}
function pulseBiCards(){
  const grid = $('#kpiGrid');
  if (!grid) return;
  grid.classList.toggle('bi-cards-on', BI_ON);
  if (!BI_ON || !BI_PULSE) return;
  BI_PULSE = false;
  grid.classList.remove('bi-anim');
  void grid.offsetWidth;
  grid.classList.add('bi-anim');
}

/* ---------------- Fenêtres de détail des cartes du haut ---------------- */
function modal(title, body, docRef, width=640){
  $('#modal').innerHTML = `<div class="ov" id="ov"><div class="modal" role="dialog" aria-modal="true" style="max-width:${width}px">
    <div class="mh"><h3>${title}</h3><button class="x" data-x aria-label="Fermer">×</button></div>
    <div class="mb">${body}</div>
    <div class="mf"><button class="btn primary" data-x>Fermer</button></div></div></div>`;
  $('#ov').onclick = e => { if (e.target.id==='ov' || e.target.closest('[data-x]')) closeDetail(); };
}
function closeDetail(){
  const opener = $('#ttW') ? $('#kTotal') : $('#stW') ? $('#kStatus') : $('#expiryW') ? $('#kEch') : null;
  $('#modal').innerHTML = '';
  opener?.focus();
}
function prepareDetailDialog(content, className, titleId){
  const dialog = content.closest('[role="dialog"]');
  dialog.classList.add(className);
  const heading = dialog.querySelector('h3');
  heading.id = titleId;
  heading.tabIndex = -1;
  dialog.setAttribute('aria-labelledby', titleId);
  dialog.onkeydown = e => {
    if (e.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled), input, a[href]')];
    const first = controls[0], last = controls.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === heading)){
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last){
      e.preventDefault(); first.focus();
    }
  };
  return heading;
}
// tout élément portant data-oc (nom de client dans un détail) ouvre la fiche du client
__on('click', e=>{ const t = e.target.closest('[data-oc]'); if (!t) return;
  e.preventDefault(); FICHE_TAB = t.dataset.tab || 'syn'; openClient(+t.dataset.oc); });
const cLink = c => `<button class="lnk" data-oc="${c.id}" style="border:0;background:none;padding:0;font:inherit;font-weight:500;color:var(--ink);cursor:pointer;text-align:left">${c.name}</button>`;
const eqState = e => !e[2] ? '<span class="st off"><i></i>Jamais connecté</span>' : eqConnected(e) ? '<span class="st on"><i></i>Connecté</span>' : `<span class="st off"><i></i>Non connecté · ${daysSince(e[3])} j</span>`;

/* Réseau Tunav : clients directs + revendeurs et leurs clients.
   Volumes à l'échelle (fictif) : genNetwork() complète les clients réels par des clients générés
   avec les mêmes champs (dates, connexions, équipements) ; toute la page les utilise. */
const NET = [
  {name:'Tunav',         col:'#64748B', target:5000, direct:true},
  {name:'MyCom',         col:'#2563eb', target:5000},
  {name:'Comafrique',    col:'#d97706', target:1000},
  {name:'Côte d’Ivoire', col:'#059669', target:300},
  {name:'Mali',          col:'#db2777', target:200},
  {name:'Sénégal',       col:'#7c3aed', target:150},
  {name:'Cameroun',      col:'#0891b2', target:120},
  {name:'Burkina Faso',  col:'#65a30d', target:90},
];
const stHtml = off => off ? '<span class="st off"><i></i>Bloqué</span>' : '<span class="st on"><i></i>Actif</span>';
// vue « détail » d'un client (listes paginées des cartes du haut)
const toNet = c => ({id:c.id, name:c.name, n:c.eq.length, packs:packsHtml(c), off:!isActive(c), sig:signals(c).join(' · '), blk:W.block(c),
  exp:c.exp, offN:c.eq.length-connCount(c), owner:c.reseller, rv:c.rev, st:clientStatus(c),
  inactive:isInactive(c), recent:isRecentlyConnected(c), last:c.last, offDays: !isActive(c) ? blockedSince(c) : null});
function blockedSince(c) {
  const date = c.blockedOn ?? (c.exp ? blockDate(c) : null);
  return date ? Math.max(0, daysSince(date)) : null;
}
// propriétaires visibles (Tunav toujours en tête) avec leurs clients finaux, calculés sur CLIENTS (compte + filtre propriétaire)
function netData(){
  return NET.map(o=>{ const clients = CLIENTS.filter(c=>!c.rev && c.reseller===o.name).map(toNet).sort((a,b)=>b.n-a.n || a.name.localeCompare(b.name));
      return {...o, clients, eq:clients.reduce((t,c)=>t+c.n,0)}; })
    .filter(o=>o.direct || o.clients.length || CLIENTS.some(c=>c.rev && c.name===o.name));
}
const resellerAccountCount = name => CLIENTS.filter(c=>c.rev && c.reseller===name).length;
// « Tunav 12 · MyCom 14 · Comafrique 6 · autres 5 » : qui doit agir (super admin, sans filtre propriétaire)
function splitOwners(list){
  if (VIEW || OWNER || !list.length) return '';
  const g = NET.map(o=>[o.name, list.filter(c=>c.reseller===o.name).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  const rest = g.slice(3).reduce((t,x)=>t+x[1],0);
  return g.slice(0,3).map(([n,v])=>`${n} ${fmtN(v)}`).join(' · ') + (rest ? ` · autres ${fmtN(rest)}` : '');
}
/* Section « Revendeurs » : visible seulement en BI + filtre Tous (super admin) */
let RV_VIEW = 'cards'; // cards | table
function syncRvViewSwitch(){
  [...document.querySelectorAll('[data-rv-view]')].forEach(btn=>{
    const on = btn.dataset.rvView === RV_VIEW;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function rvEquipmentChart(rows){
  const peak = Math.max(1, ...rows.map(r=>r.eq));
  const step = Math.pow(10, Math.floor(Math.log10(peak)));
  const max = Math.max(2, Math.ceil(peak / step) * step);
  return `<div class="rv-equip-scroll" id="rvChartEquip">
    <div class="rv-equip-plot" style="--rv-columns:${rows.length}">
      <div class="rv-equip-axis" aria-hidden="true">${[max, max/2, 0].map(n=>`<span>${fmtN(n)}</span>`).join('')}</div>
      <ul class="rv-equip-bars" aria-label="Équipements par propriétaire">${rows.map(({o,eq})=>`<li>
        <button type="button" class="rv-equip-column" data-rvo="${o.name}" style="--rv-color:${o.col};--rv-share:${eq*100/max}%"
          aria-label="Filtrer sur ${o.name} : ${fmtN(eq)} équipements">
          <span class="rv-equip-channel"><span class="rv-equip-number">${fmtN(eq)}</span><i class="rv-equip-fill" aria-hidden="true"></i></span>
          <span class="rv-equip-name">${o.name}</span>
        </button>
      </li>`).join('')}</ul>
    </div>
  </div>`;
}
function rvHealthChart(rows){
  const deadline = `Échéances ≤ ${P.renew} j`;
  // Chaque colonne compare son propre indicateur, sans mélanger taux et volumes.
  const maxOffline = Math.max(0, ...rows.map(r=>r.eq ? 100-r.cp : 0));
  const maxBlocked = Math.max(0, ...rows.map(r=>r.bp));
  const maxExpiring = Math.max(0, ...rows.map(r=>r.ech));
  const cell = (kind, label, value, amount, max) => {
    const heat = amount && max ? 6 + 14*amount/max : 0;
    return `<span class="rv-health-cell rv-health-${kind}" style="--rv-heat:${heat}%">
      <span class="rv-health-mobile-label">${label}</span><span class="rv-health-value">${value}</span>
    </span>`;
  };
  return `<section class="rv-ds-list-wrap" aria-labelledby="rvHealthTitle">
    <h3 class="rv-ds-title" id="rvHealthTitle">Connectés · Bloqués · ${deadline}</h3>
    <p class="rv-health-legend">Les teintes les plus soutenues signalent les valeurs à surveiller dans chaque colonne.</p>
    <div class="rv-health-head" aria-hidden="true">
      <span>Propriétaire</span><span>Connectés</span><span>Bloqués</span><span>${deadline}</span>
    </div>
    <ul class="rv-health-list">${rows.map(({o,eq,cp,blk,bp,ech})=>`<li>
      <button type="button" class="rv-health-row" data-rvo="${o.name}"
        aria-label="Filtrer sur ${o.name}${o.direct?' (direct)':''} : ${cp} % connectés, ${fmtN(blk)} bloqué(s) (${bp} %), ${fmtN(ech)} échéance(s) dans les ${P.renew} prochains jours">
        <span class="rv-health-name"><i style="background:${o.col}" aria-hidden="true"></i><span>${o.name}${o.direct?' <small>direct</small>':''}</span></span>
        ${cell('connected','Connectés',`${cp} %`,eq ? 100-cp : 0,maxOffline)}
        ${cell('blocked','Bloqués',`${fmtN(blk)} <small>· ${bp} %</small>`,bp,maxBlocked)}
        ${cell('expiry',deadline,fmtN(ech),ech,maxExpiring)}
      </button>
    </li>`).join('')}</ul>
  </section>`;
}
function rvClientDonut(rows){
  // Comme le KPI Total clients, la part Tunav inclut les comptes revendeurs.
  const slices = rows.map(({o,n})=>({o, n:n + (o.direct ? resellerAccountCount(o.name) : 0)}));
  const total = slices.reduce((sum, {n})=>sum+n, 0);
  let start = 0;
  const stops = slices.filter(({n})=>n).map(({o,n})=>{
    const end = start + n*100/total;
    const stop = `${o.col} ${start}% ${end}%`;
    start = end;
    return stop;
  });
  const background = stops.length ? `conic-gradient(${stops.join(',')})` : 'var(--line2)';
  return `<div class="rv-client-chart">
    <div class="donut rv-client-donut" style="background:${background}"><div><b>${fmtN(total)}</b><small>clients</small></div></div>
    <ul class="rv-client-legend" aria-label="Répartition des clients par propriétaire">${slices.map(({o,n})=>`<li>
      <button type="button" data-rvo="${o.name}">
        <i style="background:${o.col}" aria-hidden="true"></i>
        <span class="rv-client-name">${o.name}${o.direct ? '<small>Directs et comptes revendeurs</small>' : ''}</span>
        <span class="rv-client-value">${fmtN(n)} <small>· ${pct(n,total)} %</small></span>
      </button>
    </li>`).join('')}</ul>
  </div>`;
}
function renderResellers(){
  if (VIEW) return;
  renderBiOwners();
  syncRvViewSwitch();
  const show = BI_ON && !OWNER;
  const rvSec = $('#rvSec'), rvPanel = $('#rvPanel');
  if (rvSec) rvSec.hidden = !show;
  if (rvPanel) rvPanel.hidden = !show;
  if (!show){
    const body = $('#rvBody');
    if (body) body.innerHTML = '';
    return;
  }
  const rows = NET.map(o=>{ const st = ownerStats(o.name); return {o, ...st}; });
  const body = $('#rvBody');
  if (!body) return;
  if (RV_VIEW === 'table'){
    body.innerHTML = `<div class="bi-table-wrap"><table class="ft-t bi-t rv-t">
      <thead><tr>
        <th>Propriétaire</th><th>Clients</th><th>Équipements</th><th>Connectés</th><th>Bloqués</th><th>Échéances ≤ ${P.renew} j</th>
      </tr></thead>
      <tbody>${rows.map(r=>`<tr data-rvo="${r.o.name}" class="${r.bp>=15?'warn':''}" title="Filtrer sur ${r.o.name}">
          <td><i class="dot" style="background:${r.o.col}"></i><b>${r.o.name}</b>${r.o.direct?' <small class="note">direct</small>':''}</td>
          <td>${fmtN(r.n)}</td><td>${fmtN(r.eq)}</td>
          <td><span class="st-bar"><i style="width:${r.cp}%;background:${r.cp<85?'#C4A878':'#7BA894'}"></i></span><small class="note">${r.cp} %</small></td>
          <td class="bi-td-blk">${fmtN(r.blk)} <small class="note">· ${r.bp} %</small></td>
          <td class="bi-td-ech">${fmtN(r.ech)}</td>
        </tr>`).join('')}</tbody></table></div>
      <div class="rv-chart-foot">${fmtN(rows.length)} propriétaires</div>`;
  } else {
    body.innerHTML = `<div class="rv-ds-grid">
        <div class="rv-ds-chart">
          <div class="rv-ds-title">Répartition des clients</div>
          ${rvClientDonut(rows)}
        </div>
        <section class="rv-ds-chart rv-equip-card" aria-labelledby="rvEquipTitle">
          <h3 class="rv-ds-title" id="rvEquipTitle">Équipements par propriétaire</h3>
          ${rvEquipmentChart(rows)}
        </section>
      </div>
      ${rvHealthChart(rows)}
      <div class="rv-chart-foot">${fmtN(rows.length)} propriétaires · design system Tunav</div>`;
  }
}
function renderBiOwners(){
  const wrap = $('#biOwners'), tags = $('#biTags'), hint = $('#biOwnersHint');
  if (!wrap || !tags) return;
  if (VIEW){ wrap.hidden = true; return; }
  wrap.hidden = !BI_ON;
  if (!BI_ON) return;
  const owners = NET.filter(o=>o.direct || ALL_CLIENTS.some(c=>!c.rev && c.reseller===o.name) || ALL_CLIENTS.some(c=>c.rev && c.name===o.name));
  const tousOn = !OWNER;
  tags.innerHTML = `<button type="button" class="bi-tag bi-tag-all${tousOn?' on':''}" data-bi-own="" role="tab" aria-selected="${tousOn}">
      <span class="bi-tag-ico" aria-hidden="true">◎</span><span>Tous</span>
      <small>${fmtN(owners.reduce((t,o)=>t+ownerStats(o.name).n,0))}</small>
    </button>` + owners.map(o=>{
      const st = ownerStats(o.name), on = OWNER===o.name;
      return `<button type="button" class="bi-tag${on?' on':''}${st.bp>=15?' warn':''}" data-bi-own="${o.name}" role="tab" aria-selected="${on}" style="--own:${o.col}">
        <i class="bi-dot" style="background:${o.col}"></i><span>${o.name}</span>
        ${o.direct ? '<em>direct</em>' : ''}
        <small>${fmtN(st.n)}</small>
      </button>`;
    }).join('');
  if (hint) hint.textContent = tousOn
    ? 'Filtre réseau · sélectionnez un propriétaire pour zoomer'
    : `Filtré sur ${OWNER} · recliquer pour revenir à Tous`;
}
__on('click', e=>{
  const viewBtn = e.target.closest('[data-rv-view]');
  if (viewBtn){
    RV_VIEW = viewBtn.dataset.rvView === 'table' ? 'table' : 'cards';
    renderResellers();
    return;
  }
  const bi = e.target.closest('[data-bi-own]');
  if (bi && BI_ON){
    const v = bi.dataset.biOwn;
    setOwner(OWNER===v ? '' : v);
    return;
  }
  const r = e.target.closest('[data-rvo]');
  if (r){
    const fromButton = r.matches('button');
    setOwner(OWNER===r.dataset.rvo ? '' : r.dataset.rvo);
    if (fromButton) $$('#biTags [data-bi-own]').find(b=>b.dataset.biOwn===OWNER)?.focus();
  }
});
function setBi(on){
  BI_ON = !!on;
  BI_PULSE = BI_ON;
  __root.classList.toggle('bi-mode', BI_ON);
  const btn = $('#biToggle');
  if (btn){
    btn.setAttribute('aria-checked', BI_ON ? 'true' : 'false');
    btn.setAttribute('aria-pressed', BI_ON ? 'true' : 'false');
    btn.classList.toggle('on', BI_ON);
  }
  if (!BI_ON){ const ow=$('#biOwners'); if (ow) ow.hidden=true; }
  renderResellers(); renderKpis();
}
__on('click', e=>{
  const t = e.target.closest('#biToggle');
  if (!t) return;
  setBi(!BI_ON);
});

/* Listes paginées des panneaux de détail (pic, nouveaux / bloqués, échéances, connexions) */
const DP = {}, DP_R = {};
function dpList(key, items, row, render, per=8){
  const pages = Math.max(1, Math.ceil(items.length/per)), p = DP[key] = Math.min(DP[key]||0, pages-1); DP_R[key] = render;
  return `<ul class="dlist">${items.slice(p*per, (p+1)*per).map(row).join('') || li2('Aucun')}</ul>` + (pages > 1 ? `<div class="pgr"><span>${p*per+1}–${Math.min((p+1)*per, items.length)} sur ${fmtN(items.length)}</span><span>
    <button data-dp="${key}:${p-1}"${p?'':' disabled'} aria-label="Page précédente">‹</button><button data-dp="${key}:${p+1}"${p<pages-1?'':' disabled'} aria-label="Page suivante">›</button></span></div>` : '');
}
__on('click', e=>{
  const button = e.target.closest('[data-dp]'); if (!button) return;
  const [key,page] = button.dataset.dp.split(':');
  DP[key] = +page; DP_R[key]();
  if (key==='expiry'){
    const buttons = $$('#echL [data-dp]:not(:disabled)');
    (buttons.find(b=>b.getAttribute('aria-label')===button.getAttribute('aria-label')) || buttons[0])?.focus();
  }
});
// Statut : tous les clients visibles, revendeurs compris côté super admin (clients de Tunav)
const statusPool = () => CLIENTS.map(toNet);
// Équipements : clients finaux visibles (le parc des revendeurs eux-mêmes n'est pas compté)
const eqPool = () => CLIENTS.filter(c=>!c.rev).map(toNet);
// bloqués d'abord (échéance la plus ancienne en tête), puis actifs avec alerte, puis actifs sans alerte
const stRank = c => c.off ? 0 : c.sig ? 1 : 2;
const stSort = list => [...list].sort((a,b)=>stRank(a)-stRank(b) || (a.off ? (a.exp||'').localeCompare(b.exp||'') : 0) || a.name.localeCompare(b.name));
const fmtN = n => n.toLocaleString('fr-FR');
const TT = {q:'', p:{}}, TT_PER = {d:10, q:10};
const ttSlice = (k, list) => list.slice((TT.p[k]||0)*TT_PER[k], ((TT.p[k]||0)+1)*TT_PER[k]);
function ttPager(k, total){
  const per = TT_PER[k], pages = Math.ceil(total/per); if (pages <= 1) return '';
  const p = TT.p[k] || 0, a = p*per;
  let btns = '', prev = -1;
  [...new Set([0, p-1, p, p+1, pages-1])].filter(i=>i>=0 && i<pages).sort((x,y)=>x-y).forEach(i=>{
    if (i-prev > 1) btns += '<span class="gap">…</span>';
    btns += `<button data-pg="${k}:${i}" aria-label="Page ${i+1}"${i===p?' class="on" aria-current="page"':''}>${i+1}</button>`; prev = i; });
  return `<div class="pgr"><span>${a+1}–${Math.min(a+per,total)} sur ${fmtN(total)}</span><span>
    <button data-pg="${k}:${p-1}"${p?'':' disabled'} aria-label="Page précédente">‹</button>${btns}<button data-pg="${k}:${p+1}"${p<pages-1?'':' disabled'} aria-label="Page suivante">›</button></span></div>`;
}
const ttRow = (c, via) => {
  const initials = c.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  return `<li class="tt-client">
    <span class="tt-avatar" aria-hidden="true">${initials}</span>
    <div class="tt-client-main">
      <div class="tt-client-title">${cLink(c)} ${c.st}</div>
      <div class="tt-client-meta">${via ? `<small>Via ${via}</small>` : ''}${c.packs}</div>
    </div>
    <span class="tt-equipment"><strong>${fmtN(c.n)}</strong><small>équip.</small></span>
  </li>`;
};
const ttRv = (o, searchResult = false) => `<li class="tt-rv-card">
  <div class="tt-rv-name"><i style="background:${o.col}" aria-hidden="true"></i><strong>${o.name}</strong>
    ${searchResult ? '<small>Revendeur</small>' : ''}</div>
  <div class="tt-rv-metrics">
    <span><b>${fmtN(o.clients.length)}</b> clients</span>
    <span><b>${fmtN(o.eq)}</b> équip.</span>
  </div>
</li>`;
const ttEmpty = text => `<p class="tt-empty">${text}</p>`;
const ttClientList = (key, list, empty, via) => list.length
  ? `<ul class="tt-client-list">${ttSlice(key,list).map(item=>via ? ttRow(item.c,item.via) : ttRow(item)).join('')}</ul>${ttPager(key,list.length)}`
  : ttEmpty(empty);
function ttRender(){
  const el = $('#ttL'); if (!el) return;
  const [tun, ...rv] = TT.net;
  const q = TT.q.toLocaleLowerCase('fr');
  const matches = name => name.toLocaleLowerCase('fr').includes(q);
  const owner = VIEW || (OWNER !== 'Tunav' ? OWNER : '');
  const announcement = $('#ttAnnouncement');
  if (q){
    const matchingResellers = owner ? [] : rv.filter(o=>matches(o.name));
    const matchingClients = TT.net.flatMap(o=>o.clients.filter(c=>matches(c.name)).map(c=>({c, via:!owner && o.name!=='Tunav' ? o.name : ''})));
    const total = matchingResellers.length + matchingClients.length;
    announcement.textContent = `${fmtN(total)} résultat${total===1?'':'s'}`;
    el.innerHTML = `<section class="tt-sec" aria-labelledby="ttResults">
      <h4 id="ttResults">Résultats <span class="tt-count">${fmtN(total)}</span></h4>
      ${matchingResellers.length ? `<ul class="tt-rv-list" aria-label="Revendeurs trouvés">${matchingResellers.map(o=>ttRv(o,true)).join('')}</ul>` : ''}
      ${matchingClients.length ? ttClientList('q',matchingClients,'',true) : total ? '' : ttEmpty(owner ? 'Aucun client trouvé.' : 'Aucun client ni revendeur trouvé.')}
    </section>`;
    return;
  }
  announcement.textContent = '';
  if (owner){
    const list = rv.find(o=>o.name===owner)?.clients ?? [];
    el.innerHTML = `<section class="tt-sec" aria-labelledby="ttD">
      <h4 id="ttD">Clients de ${owner} <span class="tt-count">${fmtN(list.length)}</span></h4>
      ${ttClientList('d',list,'Aucun client.')}
    </section>`;
    return;
  }
  const blocked = tun.clients.filter(c=>c.off).sort((a,b)=>(b.offDays ?? -1)-(a.offDays ?? -1));
  const direct = TT.allDirect ? tun.clients : blocked;
  el.innerHTML = `${rv.length ? `<section class="tt-sec" aria-labelledby="ttResellers">
      <h4 id="ttResellers">Revendeurs <span class="tt-count">${fmtN(rv.length)}</span></h4>
      <ul class="tt-rv-list">${rv.map(o=>ttRv(o)).join('')}</ul>
    </section>` : ''}
    <section class="tt-sec" aria-labelledby="ttD">
      <div class="tt-sec-head">
        <h4 id="ttD">Clients directs de Tunav</h4>
        <div class="tt-segments" role="group" aria-label="Filtrer les clients directs">
          <button type="button" data-tt-direct="blocked" aria-pressed="${!TT.allDirect}">Bloqués <span>${fmtN(blocked.length)}</span></button>
          <button type="button" data-tt-direct="all" aria-pressed="${TT.allDirect}">Tous <span>${fmtN(tun.clients.length)}</span></button>
        </div>
      </div>
      ${ttClientList('d',direct,TT.allDirect ? 'Aucun client direct.' : 'Aucun client direct bloqué.')}
    </section>`;
}
// Conserve le point d'interaction après le nouveau rendu de la liste.
__on('click', e=>{
  if (!e.target.closest('#ttW') || e.target.closest('[data-oc]')) return;
  const direct = e.target.closest('[data-tt-direct]');
  if (direct){
    TT.allDirect = direct.dataset.ttDirect === 'all'; TT.p.d = 0; ttRender();
    $('#ttL [data-tt-direct][aria-pressed="true"]').focus(); return;
  }
  const pg = e.target.closest('[data-pg]');
  if (pg){
    const [k,i] = pg.dataset.pg.split(':'); TT.p[k] = +i; ttRender();
    $(`#ttL [data-pg="${k}:${i}"][aria-current="page"]`)?.focus();
  }
});
function openTotal(){
  const net = netData();
  const owner = VIEW || OWNER;
  const equipment = net.reduce((total,o)=>total+o.eq,0);
  const off = VIEW ? net.find(o=>o.name===VIEW)?.clients.filter(c=>c.off).length ?? 0 : 0;
  const searchLabel = owner && owner !== 'Tunav' ? 'Rechercher un client' : 'Rechercher un client ou un revendeur';
  Object.assign(TT, {q:'', p:{}, allDirect:false, net});
  const metric = (value, label) => `<div><dt>${label}</dt><dd>${fmtN(value)}</dd></div>`;
  modal(owner ? `Total clients · ${owner}` : 'Total clients', `<div id="ttW">
    <dl class="tt-overview">
      ${metric(CLIENTS.length, 'Clients')}
      ${metric(equipment, 'Équipements')}
      ${VIEW ? metric(CLIENTS.length-off, 'Actifs') + metric(off, 'Bloqués') : ''}
    </dl>
    <div class="tt-search">
      <label for="ttQ">${searchLabel}</label>
      <div class="tt-search-field">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4" stroke-linecap="round"/></svg>
        <input class="tt-q" id="ttQ" type="search" placeholder="Saisir un nom">
      </div>
    </div>
    <span class="tt-sr-only" id="ttAnnouncement" role="status"></span>
    <div id="ttL"></div>
  </div>`, 'K-01', 760);
  const heading = prepareDetailDialog($('#ttW'), 'tt-dialog', 'ttTitle');
  $('#ttQ').oninput = e => { TT.q = e.target.value.trim(); TT.p.q = TT.p.d = 0; ttRender(); };
  ttRender();
  heading.focus();
}

/* Ligne du graphique « par pack » : clients du pack et leurs équipements */
function openPack(id){
  const p = id === 'none' ? null : packOf(+id), list = CLIENTS.filter(c=> p ? hasPack(c,p.id) : !c.packs.length);
  const eqIn = c => p ? eqOfPack(c,p.id) : c.eq, onIn = c => eqIn(c).filter(eqConnected).length;   // équipements de ce pack uniquement
  const eq = list.reduce((t,c)=>t+eqIn(c).length,0), on = list.reduce((t,c)=>t+onIn(c),0);
  modal(p ? `<i class="dot" style="background:${p.color}"></i>${p.name}` : 'Sans pack', `
    <div class="ft-grid" style="margin-bottom:12px"><div class="ft-k"><span>Clients</span><b>${list.length}</b><small>${list.filter(isActive).length} actif(s)</small></div>
      <div class="ft-k"><span>Équipements</span><b>${eq}</b><small>affectés</small></div>
      <div class="ft-k ${on<eq?'warn':''}"><span>Connectés</span><b>${on} / ${eq}</b><small>${pct(on,eq)} %</small></div></div>
    <table class="ft-t al-t"><thead><tr><th>Client</th><th>Statut</th><th>Équipements connectés</th><th>Échéance</th></tr></thead><tbody>
      ${list.map(c=>`<tr data-oc="${c.id}"><td><b>${c.name}</b>${c.packs.length > 1 ? `<br><small class="note">aussi : ${c.packs.filter(x=>!p || x!==p.id).map(x=>packOf(x).name).join(', ')}</small>` : ''}</td><td>${statusHtml(c)}</td><td>${eqIn(c).length ? `${onIn(c)} / ${eqIn(c).length}` : '—'}</td><td>${fmtD(c.exp)}</td></tr>`).join('') || '<tr><td colspan="4" class="note">Aucun client</td></tr>'}</tbody></table>
    <p class="note">Cliquez sur un client pour ouvrir sa fiche.</p>`, 'D-01');
}

/* ---- Légendes cliquables : un clic = n'afficher que cette série, re-clic = tout ---- */
const SOLO = {};
const shown = (chart, k) => !SOLO[chart] || SOLO[chart] === String(k);
function legend(el, chart, items){
  $(el).innerHTML = items.map(it=>`<button class="lg${SOLO[chart]===String(it.k)?' on':''}${SOLO[chart] && SOLO[chart]!==String(it.k)?' off':''}" data-lg="${chart}" data-k="${it.k}"><i class="dot" style="background:${it.c}"></i>${it.l}</button>`).join('')
    + (SOLO[chart] ? `<button class="lg reset" data-lg="${chart}" data-k="">Tout afficher</button>` : '');
}

/* ---------------- Tableau ---------------- */
const open = new Set();
// vue par défaut (super admin) : une ligne « Tunav » (ses clients directs rangés dessous) puis une ligne par revendeur
// (ses clients rangés dessous). Recherche, filtre « Client final » ou filtre propriétaire → liste à plat.
const nestOn = () => !VIEW && !OWNER && !F.search && F.type!=='simple';
const subMatch = name => subClients(name).filter(x=>matchF(x, true));
const TUNAV_ROW = {name:'Tunav', group:true};
function filtered(){
  if (!nestOn()) return CLIENTS.filter(c=>matchF(c));
  // un revendeur reste affiché si lui-même ou au moins un de ses clients passe les filtres (ordre du réseau)
  const rk = c => NET.findIndex(o=>o.name===c.name);
  const rv = CLIENTS.filter(c=>c.rev && c.reseller==='Tunav' && (matchF(c) || subMatch(c.name).length)).sort((a,b)=>rk(a)-rk(b));
  return (F.type!=='rev' && subMatch('Tunav').length ? [TUNAV_ROW] : []).concat(rv);
}
// filtres du tableau ; sub = client d'un revendeur déplié (le filtre « Type » ne s'applique pas)
function matchF(c, sub){
  const a = ALERTS.find(x=>x.id===F.alert);
  {
    if (F.search && !c.name.toLowerCase().includes(F.search.toLowerCase())) return false;
    if (!sub && F.type==='rev' && !c.rev) return false;
    if (!sub && F.type==='simple' && c.rev) return false;
    if (F.status==='on' && !isActive(c)) return false;
    if (F.status==='act' && !(isDirectClient(c) && isActive(c) && isRecentlyConnected(c))) return false;
    if (F.status==='na' && !isInactive(c)) return false;
    if (F.status==='off' && isActive(c)) return false;
    if (F.pack==='none' && c.packs.length) return false;
    if (F.pack && F.pack!=='none' && !hasPack(c, +F.pack)) return false;   // un client à 2 packs apparaît dans les deux filtres
    if (F.conn==='none' && c.eq.length) return false;
    if (F.conn==='all' && (!c.eq.length || connCount(c)<c.eq.length)) return false;
    if (F.conn==='some' && !(c.eq.length && connCount(c)<c.eq.length)) return false;
    if (a && !a.test(c)) return false;
    return true;
  }
}
const ACTION_ICONS = {
  view: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>',
  pay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
};

// Pagination : 5 lignes par page dans la maquette (9 clients) pour la montrer ; 10 / 25 / 50 au choix
const PG = { page:1, size:10 };
// revendeurs dépliés dans le tableau : nom → page de la sous-liste de ses clients
const RVX = new Map(), RVX_PER = 10;
const subClients = name => ALL_CLIENTS.filter(x=>!x.rev && x.reseller===name);
const subFilters = new Map();
const defaultSubFilter = { offline:false, expiry:'' };

function subExpiryMatches(c, filter) {
  if (!filter) return true;
  if (filter === 'period') return inExpiryPeriod(c);
  const days = c.exp ? daysUntil(c.exp) : -1;
  return days >= 0 && days <= Number(filter);
}

// sous-tableau d'un revendeur : statut, pack et équipements connectés de chacun de ses clients (bloqués en tête)
function rvSubRow(c){
  const filter = subFilters.get(c.name) ?? defaultSubFilter;
  const all = subMatch(c.name);
  const subs = all.filter(x=>(!filter.offline || connCount(x) < x.eq.length) && subExpiryMatches(x, filter.expiry))
    .sort((a,b)=>isActive(a)-isActive(b) || a.name.localeCompare(b.name));
  const blk = all.filter(x=>!isActive(x)).length, eqT = all.reduce((t,x)=>t+x.eq.length,0), eqOn = all.reduce((t,x)=>t+connCount(x),0);
  const inactive = all.filter(isInactive).length;
  const pages = Math.max(1, Math.ceil(subs.length/RVX_PER)), p = Math.min(RVX.get(c.name), pages-1); RVX.set(c.name, p);
  const rows = subs.slice(p*RVX_PER, (p+1)*RVX_PER).map(x=>{ const on = connCount(x), n = x.eq.length;
    return `<tr>
      <td class="det-td-name"><button class="lnk" data-eye="${x.id}">${x.name}</button></td>
      ${c.group ? `<td class="det-td-packs">${packsHtml(x, true)}</td>` : ''}
      <td class="det-td-parc">${n ? `<div class="parc"><div class="p1"><span class="p-on${on<n?' bad':''}">${on}</span><span class="p-sep"> / </span><span class="p-tot">${n}</span></div><div class="mini"><i style="width:${pct(on,n)}%"></i></div></div>` : '<span class="none">Aucun</span>'}</td>
      <td class="det-td-exp">${expiryCell(x)}</td>
      <td class="det-td-st">${clientStatus(x)}</td>
    </tr>`; }).join('');
  const act = all.length - blk - inactive;
  return `<tr class="det"><td colspan="6"><div class="det-in">
    <div class="h det-h">
      <div class="det-h-main">
        <span class="cn">${c.name}</span>
        <span class="det-h-sub">${c.group ? 'clients directs' : 'clients du revendeur'}</span>
      </div>
      <div class="det-stats" aria-label="Synthèse">
        <span class="det-stat">${fmtN(all.length)} <em>clients</em></span>
        ${c.group ? `<span class="det-stat ok">${fmtN(act)} <em>actifs</em></span><span class="det-stat warn">${fmtN(inactive)} <em>non actifs</em></span>` : `<span class="det-stat ok">${fmtN(all.length-blk)} <em>non bloqués</em></span>`}
        <span class="det-stat bad">${fmtN(blk)} <em>bloqués</em></span>
        <span class="det-stat eq">${fmtN(eqOn)} / ${fmtN(eqT)} <em>équip.</em></span>
      </div>
      <button class="rv-f" data-rvf="${c.name}">Filtrer sur ${c.name} →</button>
    </div>
    <div class="client-sub-filters" data-sub-owner="${safeText(c.name)}">
      <label class="det-filter-check"><input type="checkbox" data-subfilter="offline"${filter.offline ? ' checked' : ''}> Au moins un équipement non connecté</label>
      <label class="det-filter-select">Échéance
        <select data-subfilter="expiry">
          <option value="">Toutes</option>
          <option value="2"${filter.expiry==='2' ? ' selected' : ''}>Dans 2 jours ou moins</option>
          <option value="30"${filter.expiry==='30' ? ' selected' : ''}>Dans 30 jours ou moins</option>
          <option value="period"${filter.expiry==='period' ? ' selected' : ''}>Période sélectionnée</option>
        </select>
      </label>
      <span class="det-filter-count">${fmtN(subs.length)} / ${fmtN(all.length)} affichés</span>
    </div>
    <div class="det-table-wrap"><table class="det-t">
      <thead><tr><th>Client</th>${c.group ? '<th>Packs · équipements</th>' : ''}<th>Équipements connectés</th><th>Échéance</th><th>Statut</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="${c.group ? 5 : 4}" class="det-empty">Aucun client</td></tr>`}</tbody>
    </table></div>
    ${pages > 1 ? `<div class="rv-pg"><span>${p*RVX_PER+1}–${Math.min((p+1)*RVX_PER, subs.length)} sur ${fmtN(subs.length)} clients</span><span>
      <button data-rvxp="${c.name}:${p-1}"${p?'':' disabled'} aria-label="Page précédente">‹</button><button data-rvxp="${c.name}:${p+1}"${p<pages-1?'':' disabled'} aria-label="Page suivante">›</button></span></div>` : ''}
  </div></td></tr>`;
}
// ligne « Tunav » : synthèse de ses clients directs (statut, équipements), le clic les déplie dessous
function tunavRow(c){
  const all = subClients(c.name), eqT = all.reduce((t,x)=>t+x.eq.length,0), eqOn = all.reduce((t,x)=>t+connCount(x),0);
  const blk = all.filter(x=>!isActive(x)).length, inactive = all.filter(isInactive).length, op = RVX.has(c.name), arr = op ? '▴' : '▾';
  return `<tr class="r${op ? ' rv-open' : ''}">
      <td class="cname"><span class="cn">Tunav</span> <span class="type">Direct</span></td>
      <td><button class="rvx" data-rvx="Tunav" title="Voir les clients directs de Tunav">${arr} ${fmtN(subMatch('Tunav').length)} clients</button></td>
      <td><button class="parc" data-rvx="Tunav" title="Équipements de tous les clients directs de Tunav">
        <div class="p1"><span class="p-on${eqOn<eqT?' bad':''}">${fmtN(eqOn)}</span><span class="p-sep"> / </span><span class="p-tot">${fmtN(eqT)}</span> <span class="p-chev">${arr}</span></div>
        <div class="mini"><i style="width:${pct(eqOn,eqT)}%"></i></div><span class="note">tous ses clients</span></button></td>
      <td><span class="none">—</span></td>
      <td><div class="st-stack">
        <span class="st on"><i></i>${fmtN(all.length-blk-inactive)} actifs</span>
        <span class="st warn"><i></i>${fmtN(inactive)} non actifs</span>
        <span class="st off"><i></i>${fmtN(blk)} bloqués</span>
      </div></td>
      <td></td></tr>` + (op ? rvSubRow(c) : '');
}
function renderTable(){
  const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PG.size));
  PG.page = Math.min(Math.max(1, PG.page), pages);
  const from = (PG.page - 1) * PG.size, pageList = list.slice(from, from + PG.size);
  $('#rows').innerHTML = pageList.map(c=>{
    if (c.group) return tunavRow(c);
    const on = connCount(c), n = c.eq.length;
    // revendeur : équipements connectés de tous ses clients (le clic déplie la liste de ses clients)
    const rvS = c.rev ? subClients(c.name) : null, rvT = rvS && rvS.reduce((t,x)=>t+x.eq.length,0), rvOn = rvS && rvS.reduce((t,x)=>t+connCount(x),0);
    const parc = c.rev ? (rvT ? `<button class="parc" data-rvx="${c.name}" title="Équipements de tous les clients de ${c.name}">
        <div class="p1"><span class="p-on${rvOn<rvT?' bad':''}">${fmtN(rvOn)}</span><span class="p-sep"> / </span><span class="p-tot">${fmtN(rvT)}</span> <span class="p-chev">${RVX.has(c.name)?'▴':'▾'}</span></div>
        <div class="mini"><i style="width:${pct(rvOn,rvT)}%"></i></div><span class="note">tous ses clients</span></button>` : '<span class="none">—</span>')
      : n ? `<button class="parc" data-open="${c.id}">
        <div class="p1"><span class="p-on${on<n?' bad':''}">${on}</span><span class="p-sep"> / </span><span class="p-tot">${n}</span> <span class="p-chev">${open.has(c.id)?'▴':'▾'}</span></div>
        <div class="mini"><i style="width:${pct(on,n)}%"></i></div></button>` : `<span class="none">Aucun équipement</span>`;
    const rvN = c.rev ? subMatch(c.name).length : 0;
    let html = `<tr class="r${RVX.has(c.name) && c.rev ? ' rv-open' : ''}">
      <td class="cname"><button class="lnk" data-eye="${c.id}" title="Détails du client">${c.name}</button>${c.rev ? ' <span class="type rev">Revendeur</span>' : ''}</td>
      <td>${c.rev ? `<button class="rvx" data-rvx="${c.name}" title="Voir les clients de ${c.name}">${RVX.has(c.name)?'▴':'▾'} ${fmtN(rvN)} clients</button>` : '<span class="none">Client final</span>'}</td>
      <td>${parc}</td>
      <td>${expiryCell(c)}</td>
      <td><div class="st-cell">${clientStatus(c)}${rvS ? `<span class="note">${fmtN(rvS.filter(isActive).length)} non bloqués · ${fmtN(rvS.filter(x=>!isActive(x)).length)} bloqués</span>` : ''}</div></td>
      <td><div class="acts">
        <button type="button" data-eye="${c.id}" title="Détails du client" aria-label="Voir ${c.name}">${ACTION_ICONS.view}</button>
        ${opts.actions?.edit ? `<button type="button" data-client-act="client-edit" data-name="${safeText(c.name)}" title="Modifier le client" aria-label="Modifier ${safeText(c.name)}">${ACTION_ICONS.edit}</button>` : ''}
        ${opts.actions?.payment ? `<button type="button" data-client-act="client-payment" data-name="${safeText(c.name)}" title="Paiement" aria-label="Paiement ${safeText(c.name)}">${ACTION_ICONS.pay}</button>` : ''}
      </div></td></tr>`;
    if (!c.rev && open.has(c.id) && n){
      html += `<tr class="det"><td colspan="6"><div class="det-in">
        <div class="h"><span class="cn">${c.name}</span> · détail du parc<span>${on} connecté(s) · ${n-on} non connecté(s) · seuil ${P.hours} h</span></div>
        <table><thead><tr><th>N° série</th><th>Pack</th><th>Date d'affectation</th><th>1er envoi</th><th>Dernière position</th><th>Connexion</th></tr></thead><tbody>
        ${c.eq.map(e=>{
          const ok = eqConnected(e);
          const st = !e[2] ? '<span class="st off"><i></i>Jamais connecté</span>' : ok ? '<span class="st on"><i></i>Connecté</span>' : `<span class="st off"><i></i>Non connecté · ${daysSince(e[3])} j</span>`;
          return `<tr><td class="mono">${e[0]}</td><td>${badgeP(e[4])}</td><td>${fmtD(e[1])}</td><td>${fmtD(e[2])}</td><td>${fmtDT(e[3])}</td><td>${st}</td></tr>`;
        }).join('')}
        </tbody></table></div></td></tr>`;
    }
    if (c.rev && RVX.has(c.name)) html += rvSubRow(c);
    return html;
  }).join('') || `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:30px">Aucun client</td></tr>`;
  document.querySelectorAll('#rows [data-eye]').forEach(b=>b.onclick=()=>{ FICHE_TAB = 'syn'; openClient(+b.dataset.eye); });
  $$('#rows [data-client-act]').forEach(b=>b.onclick=()=>{ opts.onClientAction?.(b.dataset.clientAct, b.dataset.name); });
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{ const id=+b.dataset.open; open.has(id)?open.delete(id):open.add(id); renderTable(); });
  $$('#rows [data-rvx]').forEach(b=>b.onclick=()=>{ const k = b.dataset.rvx; RVX.has(k) ? RVX.delete(k) : RVX.set(k, 0); renderTable(); });
  $$('#rows [data-rvxp]').forEach(b=>b.onclick=()=>{ const [k,i] = b.dataset.rvxp.split(':'); RVX.set(k, +i); renderTable(); });
  $$('#rows [data-rvf]').forEach(b=>b.onclick=()=>setOwner(b.dataset.rvf));
  $$('#rows [data-subfilter]').forEach(el=>el.onchange=()=>{
    const group = el.closest('[data-sub-owner]').dataset.subOwner;
    const key = el.dataset.subfilter;
    subFilters.set(group, {...(subFilters.get(group) ?? defaultSubFilter), [key]:key === 'offline' ? el.checked : el.value});
    RVX.set(group, 0); renderTable();
    $$(`[data-sub-owner="${CSS.escape(group)}"] [data-subfilter="${key}"]`)[0]?.focus();
  });

  const a = ALERTS.find(x=>x.id===F.alert);
  const nSub = nestOn() ? list.reduce((t,c)=>t+(c.group ? subMatch(c.name).length : 0),0) : 0, nRvSub = nestOn() ? list.reduce((t,c)=>t+(c.rev ? subMatch(c.name).length : 0),0) : 0;
  $('#chips').innerHTML = (nestOn() ? `<span>Tunav (${fmtN(nSub)} clients directs) + ${fmtN(list.filter(c=>c.rev).length)} revendeur(s) (${fmtN(nRvSub)} clients) · cliquez sur une ligne pour voir ses clients</span>`
    : `<span>${fmtN(list.length)} client(s) affiché(s)</span>`) +
    (a ? `<span class="chip">${a.ref} · ${a.title()} <button data-clr>×</button></span>` : '');
  const clr = document.querySelector('[data-clr]'); if (clr) clr.onclick = ()=>{ F.alert=''; renderAll(); };

  // pages : ‹ 1 2 3 … › (au-delà de 7 pages, on garde la première, la dernière et les voisines)
  const nums = Array.from({length:pages}, (_,i)=>i+1).filter(n=> pages <= 7 || n===1 || n===pages || Math.abs(n-PG.page) <= 1);
  const btns = nums.map((n,i)=> (i && n - nums[i-1] > 1 ? '<span style="padding:0 4px">…</span>' : '') + `<button data-pg="${n}" class="${n===PG.page?'on':''}">${n}</button>`).join('');
  $('#pager').innerHTML = `<label>Afficher <select id="pgSize">${[5,10,25,50].map(s=>`<option ${s===PG.size?'selected':''}>${s}</option>`).join('')}</select> par page</label>
    <span>${list.length ? `${from+1}–${from+pageList.length} sur ${list.length} client(s)` : '0 client'}</span>
    <div class="pg"><button data-pg="${PG.page-1}" ${PG.page<=1?'disabled':''} aria-label="Page précédente">‹</button>${btns}<button data-pg="${PG.page+1}" ${PG.page>=pages?'disabled':''} aria-label="Page suivante">›</button></div>`;
  $$('#pager [data-pg]').forEach(b=>b.onclick=()=>{ PG.page = +b.dataset.pg; renderTable(); });
  $('#pgSize').onchange = e=>{ PG.size = +e.target.value; PG.page = 1; renderTable(); };
}
function renderBell(){
  const crit = c => isActive(c) && c.exp && daysUntil(c.exp) >= 0 && daysUntil(c.exp) <= 10;
  const items = [
    ...CLIENTS.filter(inGrace).sort((a,b)=>blockIn(a)-blockIn(b)).map(c=>({col:'var(--red)', t:`${c.name}${c.rev ? ' (revendeur)' : ''} · ${W.grace(c)}`, s:`A-04 · expiré le ${fmtD(c.exp)} · blocage le ${blockDate(c).toLocaleDateString('fr-FR')}`, a:'grace'})),
    ...CLIENTS.filter(crit).map(c=>({col:'var(--red)', t:`${c.name} · ${W.exp(daysUntil(c.exp))}`, s:`Critique ≤ 10 j · ${fmtD(c.exp)}`, a:'renew'})),
    ...ALERTS.flatMap(a=>CLIENTS.filter(a.test).filter(c=>a.id!=='grace' && !(a.id==='renew' && crit(c)))
      .map(c=>({col:a.tag[1]==='red'?'var(--red)':'#f59e0b', t:c.name, s:`${a.ref} · ${a.title()}`, a:a.id}))),
  ];
  $('#bellCnt').textContent = items.length > 99 ? '99+' : items.length;
  $('#bpanel').innerHTML = `<div class="bh"><b>Alertes</b><span>${items.length} à traiter</span></div><ul>` +
    items.slice(0,40).map((it,i)=>`<li data-bi="${i}"><i style="background:${it.col}"></i><div>${it.t}<small>${it.s}</small></div></li>`).join('')
    + (items.length > 40 ? `<li style="cursor:default;display:block;color:var(--muted);font-size:12px">+ ${fmtN(items.length-40)} autres : ouvrez les cartes « À traiter »</li>` : '') + '</ul>';
  document.querySelectorAll('[data-bi]').forEach(li=>li.onclick=()=>{ F.alert = items[+li.dataset.bi].a; $('#bpanel').classList.add('hidden'); showTab('dash'); renderAll(); $('#rows').scrollIntoView({behavior:'smooth'}); });
}
$('#bell').onclick = e=>{ e.stopPropagation(); $('#bpanel').classList.toggle('hidden'); };
__on('click', e=>{ if (!e.target.closest('#bpanel')) $('#bpanel').classList.add('hidden'); });
/* ======================= ACTIVITÉ ET RENOUVELLEMENT ======================= */
// Données fictives complémentaires : création du client, date de blocage, mois avec connexion utilisateur, canal de la dernière connexion
const EXTRA = {
  12:{since:'2025-05-12', blockedOn:'2026-10-03', act:[], ch:'PC'},
  14:{since:'2025-08-20', act:['2026-05','2026-07','2026-08','2026-09','2026-10'], ch:'Mobile'},
  15:{since:'2025-03-03', blockedOn:'2026-08-20', act:[], ch:null},
  16:{since:'2026-03-15', act:[], ch:'PC'},
  17:{since:'2024-09-02', act:['2026-05','2026-06','2026-07','2026-08','2026-09','2026-10'], ch:'PC'},
  18:{since:'2025-01-10', act:[], ch:'PC'},
  19:{since:'2026-09-22', act:['2026-09','2026-10'], ch:'Mobile'},
  20:{since:'2026-08-20', act:['2026-08','2026-09'], ch:'Mobile'},
  21:{since:'2026-04-05', act:['2026-05','2026-06','2026-08','2026-09','2026-10'], ch:'PC'},
};
CLIENTS.forEach(c=>Object.assign(c, EXTRA[c.id]));
// Plusieurs packs par client : chaque équipement porte son pack (e[4]), par défaut le pack du client
const EQ_PACK = { '863719061234507':2, '863719061234516':1 };   // MyCom : 2 Secure + 1 Pro · BTP Carthage : 1 Pro + 1 Secure
CLIENTS.forEach(c=>{ c.eq.forEach(e=>{ e[4] = EQ_PACK[e[0]] || c.pack; });
  const n = id => c.eq.filter(e=>e[4]===id).length;
  c.packs = [...new Set(c.eq.map(e=>e[4]).concat(c.pack ? [c.pack] : []))].filter(Boolean).sort((a,b)=>n(b)-n(a)); });
const hasPack = (c,id) => c.packs.includes(id);
const eqOfPack = (c,id) => c.eq.filter(e=>e[4]===id);
// Connexions utilisateur par mois (fictif) : 12 valeurs de nov. 2025 à oct. 2026, cohérentes avec act / last
const LOGINS = {
  12:[6,4,1,0,0,0,0,0,0,0,0,0], 14:[5,7,6,4,3,0,4,0,6,8,5,3], 15:[0,0,0,0,0,0,0,0,0,0,0,0],
  16:[0,0,0,0,2,1,0,0,0,0,0,0], 17:[18,15,20,17,22,19,21,16,14,19,23,12], 18:[0,0,0,0,0,0,0,0,0,0,0,0],
  19:[0,0,0,0,0,0,0,0,0,0,3,9], 20:[0,0,0,0,0,0,0,0,0,4,1,0], 21:[0,0,0,0,0,5,8,6,0,7,10,11],
};
CLIENTS.forEach(c=>{ c.logm = {}; (LOGINS[c.id]||[]).forEach((n,i)=>{ const d = new Date(2025, 10+i, 1); c.logm[`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`] = n; }); });
const SHIFT = Math.round((new Date(REAL_TODAY).setHours(0,0,0,0) - new Date(DATA_DATE).setHours(0,0,0,0)) / 864e5);
const SHIFT_M = (REAL_TODAY.getFullYear()*12 + REAL_TODAY.getMonth()) - (DATA_DATE.getFullYear()*12 + DATA_DATE.getMonth());
const shiftD = s => { if (!s || !SHIFT) return s; const d = new Date(s.length===10 ? s+'T12:00:00' : s); d.setDate(d.getDate()+SHIFT);
  const day = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; return s.length===10 ? day : day + s.slice(10); };
const shiftM = k => { if (!SHIFT_M) return k; const d = new Date(+k.slice(0,4), +k.slice(5)-1+SHIFT_M, 1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };
CLIENTS.forEach(c=>{ c.exp = shiftD(c.exp); c.last = shiftD(c.last); c.since = shiftD(c.since); c.blockedOn = shiftD(c.blockedOn);
  c.act = c.act.map(shiftM); c.logm = Object.fromEntries(Object.entries(c.logm).map(([k,v])=>[shiftM(k),v])); c.eq.forEach(e=>{ e[1] = shiftD(e[1]); e[2] = shiftD(e[2]); e[3] = shiftD(e[3]); }); });

const MOIS_C = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const mk = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;          // 2026-10
const mLabel = k => { const [y,m] = k.split('-'); return `${MOIS_C[+m-1]} ${y}`; };
let MONTHS6;
let MONTHS12, ELAPSED;
const setMonths = () => { MONTHS6 = Array.from({length:6}, (_,i)=>mk(new Date(TODAY.getFullYear(), TODAY.getMonth()-5+i, 1)));
  MONTHS12 = Array.from({length:12}, (_,i)=>mk(new Date(TODAY.getFullYear(), i, 1)));
  ELAPSED = MONTHS12.filter(k=>k <= mk(TODAY)); };
setMonths();
const inMonth = (s,k) => !!s && s.slice(0,7) === k;
const badgeP = id => { const p = packOf(id); return p ? `<span class="pk"><i class="dot" style="background:${p.color}"></i>${p.name}</span>` : '<span class="none">—</span>'; };
// tous les packs du client ; avec plusieurs packs, chaque pastille indique ses équipements
const packsHtml = (c, showCount = false) => c.packs.length ? `<span class="pks">${c.packs.map(id=>{ const p = packOf(id);
    return `<span class="pk"><i class="dot" style="background:${p.color}"></i>${p.name}${showCount || c.packs.length>1 ? `<small class="pk-n">${eqOfPack(c,id).length} éq.</small>` : ''}</span>`; }).join('')}</span>`
  : '<span class="none">—</span>';
const packNames = c => c.packs.length ? c.packs.map(id=>packOf(id).name).join(' + ') : '—';
const statusHtml = c => inGrace(c) ? `<span class="st warn" title="Abonnement expiré le ${fmtD(c.exp)} : bloqué le ${blockDate(c).toLocaleDateString('fr-FR')}"><i></i>Actif · bloqué dans ${blockIn(c)} j</span>` : isActive(c) ? '<span class="st on"><i></i>Actif</span>' : '<span class="st off"><i></i>Bloqué</span>';
// Libellés courts des signaux (mêmes mots partout : statut, fiche, cloche)
const W = {
  login: c => c.last ? `Aucune connexion : ${daysSince(c.last)} j` : 'Jamais connecté',            // utilisateurs (plateforme)
  eqOff: c => `Équip. hors ligne : ${c.eq.length-connCount(c)} / ${c.eq.length}`,                     // boîtiers sans position > 24 h
  exp:   du => du === 0 ? 'Expire aujourd’hui' : `Expire dans ${du} j`,
  grace: c => `Bloqué dans ${blockIn(c)} j`,
  block: c => { if (!c.blockedOn || !c.exp) return c.blocked ? 'Bloqué' : `Expiré depuis ${-daysUntil(c.exp)} j`;
    const g = Math.round((d0(c.blockedOn) - d0(c.exp)) / DAY);
    return g > 0 ? `Bloqué ${g} j après l’échéance` : g < 0 ? `Bloqué ${-g} j avant l’échéance` : 'Bloqué le jour de l’échéance'; },
};
const signals = c => { const s = [];
  if (inGrace(c)) s.push(W.grace(c));
  if (!c.last || daysSince(c.last) > P.inact) s.push(W.login(c));
  if (c.exp && daysUntil(c.exp) >= 0 && daysUntil(c.exp) <= P.renew) s.push(W.exp(daysUntil(c.exp)));
  if (c.eq.length && connCount(c) < c.eq.length) s.push(W.eqOff(c));
  return s; };

/* Réseau à l'échelle (fictif) : revendeurs et clients générés avec les mêmes champs que les clients réels,
   dates relatives à aujourd'hui ; chaque propriétaire est complété jusqu'à son parc cible (NET.target) */
function genNetwork(){
  let s = 7; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd()*a.length)], ri = (a,b) => a + Math.floor(rnd()*(b-a+1));
  const A = ['Transport','Logistique','Fret','Distribution','Livraison','Agri','BTP','Express','Cargo','Navette','Taxi','Location','Froid','Citerne'];
  const TN = ['Sfax','Sousse','Nabeul','Bizerte','Gabès','Kairouan','Monastir','Mahdia','Gafsa','Tozeur','Béja','Jendouba','Kef','Médenine','Ariana','Ben Arous','Zaghouan','Siliana','Kasserine','Tataouine'];
  const AF = ['Abidjan','Bamako','Dakar','Douala','Yaoundé','Ouagadougou','Bouaké','Thiès','Kayes','Ségou','Garoua','Bobo','Lomé','Cotonou','Niamey','Conakry','Saint-Louis','Kumasi','Mopti','Ziguinchor'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const at = (n, h) => { const d = iso(new Date(REAL_TODAY.getTime() + n*DAY)); return h === undefined ? d : `${d}T${String(h).padStart(2,'0')}:${String(ri(0,59)).padStart(2,'0')}`; };
  const used = new Set(ALL_CLIENTS.map(c=>c.name)); let id = 1000, sn = 0;
  const mkClient = (owner, name, n, rev) => {
    const off = !rev && rnd() < .08, exp = off ? -ri(5,150) : ri(3,420);
    let since = -ri(20,900); if (off) since = Math.min(since, exp - ri(30,300));
    const blockedOn = off ? Math.min(-1, exp + ri(0,10)) : null, end = off ? blockedOn : 0;
    const r = rnd(), lastD = r < .72 ? end - ri(0,29) : r < .92 ? end - ri(31,150) : null;
    const last = lastD === null || lastD < since ? null : at(lastD, ri(7,19));
    const p1 = !rev && rnd() < .06 ? null : ri(1,4), p2 = p1 && rnd() < .1 ? ri(1,4) : null;
    // mois avec connexion (12 derniers mois) : entre la création et la dernière connexion
    const engaged = rnd() < .7, logm = {}, act = [], sD = new Date(REAL_TODAY.getTime() + since*DAY), from = new Date(sD.getFullYear(), sD.getMonth(), 1);
    if (last) for (let i = 0; i < 12; i++){ const d = new Date(REAL_TODAY.getFullYear(), REAL_TODAY.getMonth()-11+i, 1), k = mk(d);
      if (d < from || k > last.slice(0,7)) continue;
      if (k === last.slice(0,7) || rnd() < (engaged ? .85 : .3)){ act.push(k); logm[k] = ri(1, engaged ? 25 : 6); } }
    // boîtiers : client bloqué = tous hors ligne ; sinon quelques clients ont des boîtiers sans position
    const offEq = off ? n : rnd() < .12 ? ri(1, Math.min(n,5)) : 0;
    const eq = Array.from({length:n}, (_,i)=>{ const aff = Math.min(-1, since + ri(0,20)), never = i < offEq && rnd() < .05;
      const lastPos = never ? null : i < offEq ? at(off ? Math.max(aff+1, blockedOn - ri(0,5)) : -ri(2,60), ri(0,23)) : at(0, ri(0,11));
      return [String(863719100000000 + sn++), at(aff), never ? null : at(aff+1), lastPos, p2 && rnd() < .3 ? p2 : p1]; });
    const c = {id:id++, name, reseller:owner, rev:!!rev, pack:p1, blocked:off, exp:at(exp), last, since:at(since), blockedOn: off ? at(blockedOn) : undefined,
      act, ch: last ? (rnd() < .55 ? 'PC' : 'Mobile') : null, logm, eq};
    const cnt = k => eq.filter(e=>e[4]===k).length;
    c.packs = [...new Set(eq.map(e=>e[4]).concat(p1 ? [p1] : []))].filter(Boolean).sort((a,b)=>cnt(b)-cnt(a));
    ALL_CLIENTS.push(c); return c;
  };
  NET.forEach((o,k)=>{
    if (!o.direct) o.id = (ALL_CLIENTS.find(c=>c.rev && c.name===o.name) || mkClient('Tunav', o.name, 0, true)).id;
    let left = o.target - ALL_CLIENTS.filter(c=>!c.rev && c.reseller===o.name).reduce((t,c)=>t+c.eq.length,0);
    while (left > 0){
      const n = Math.min(left, 1 + Math.floor(rnd()**2.2 * 80)), base = `${pick(A)} ${pick(k < 2 ? TN : AF)}`;
      let name = base, j = 2; while (used.has(name)) name = `${base} ${j++}`; used.add(name);
      mkClient(o.name, name, n); left -= n;
    }
  });
}
genNetwork();
// Délai de grâce (fictif) : environ 1 client sur 40 et le revendeur Burkina Faso ont un abonnement expiré depuis moins de 30 j
{ const ymd = k => { const d = new Date(REAL_TODAY.getTime() - k * DAY); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  ALL_CLIENTS.filter(c=>!c.blocked && !c.rev && c.id % 41 === 0).forEach(c=>{ c.exp = ymd(1 + (c.id * 7) % 29); });
  const bf = ALL_CLIENTS.find(c=>c.rev && c.name==='Burkina Faso'); if (bf) bf.exp = ymd(12); }

/* Graphique en colonnes générique : empilé ou groupé, colonne cliquable, légende cliquable */
function colChart(id, keys, labels, series, val, o={}){
  const vis = series.filter(s=>shown(o.chart, s.k));
  const tot = i => vis.reduce((n,s)=>n+val(i,s.k),0);
  const max = Math.max(1, ...keys.map((_,i)=> Math.max(o.group ? Math.max(0,...vis.map(s=>val(i,s.k))) : tot(i), o.cmp ? o.cmp(i) : 0)));
  $(id).innerHTML = keys.map((k,i)=>{
    const t = tot(i), top = o.group ? Math.max(0,...vis.map(s=>val(i,s.k))) : t;
    // o.cmp : barre grise de comparaison (ex. année précédente) à gauche de la barre du mois
    const cmpB = o.cmp ? `<div class="cc-b g cmp" style="height:${o.cmp(i)/max*100}%" title="${o.cmpL || 'Comparaison'} : ${o.cmp(i)}">${o.cmp(i) ? `<em>${o.cmp(i)}</em>` : ''}</div>` : '';
    const bars = cmpB + (o.group
      ? vis.map(s=>`<div class="cc-b g" style="height:${val(i,s.k)/max*100}%;background:${s.c}">${val(i,s.k)?`<em>${val(i,s.k)}</em>`:''}</div>`).join('')
      : `<div class="cc-b${o.cmp ? ' g' : ''}" style="height:${t/max*100}%">${!o.group && o.cmp && t ? `<em>${t}</em>` : ''}${vis.map(s=>val(i,s.k)?`<i style="flex:${val(i,s.k)};background:${o.color?o.color(i,s):s.c}"></i>`:'').join('')}</div>`);
    return `<button class="cc-c${o.sel===k?' sel':''}" data-ci="${k}" title="${labels[i]} · cliquer pour le détail">
      ${!o.group && !o.cmp && t ? `<span class="cc-n" style="bottom:calc(${top/max*100}% + 2px)">${t}</span>` : ''}<div class="cc-row">${bars}</div></button>`;
  }).join('');
  $(id+'X').innerHTML = labels.map((l,i)=>`<span class="${o.sel===keys[i]?'sel':''}">${l}</span>`).join('');
  $$(`${id} [data-ci]`).forEach(b=>b.onclick=()=>o.onPick(b.dataset.ci));
}
const $$ = s => [...document.querySelectorAll(s)];
const SEL = { log:null, logM:null, peak:null, flow:null, ech:null };
const li2 = (a,b='') => `<li><span>${a}</span><b>${b}</b></li>`;
// propriétaire en petit à côté du nom (super admin) ; noms en liste courte pour les recommandations
const ownSmall = c => VIEW ? '' : ` <small class="note">${c.reseller==='Tunav' ? 'Tunav' : `via ${c.reseller}`}</small>`;
const names = l => l.length > 5 ? `${l.slice(0,5).map(c=>c.name).join(', ')} et ${fmtN(l.length-5)} autre(s)` : l.map(c=>c.name).join(', ');

// dernière connexion d'un client avant le mois k et nombre de jours sans connexion à la fin de ce mois
// (aujourd'hui pour le mois en cours). Date exacte si sa dernière connexion est avant k, sinon fin du dernier mois actif.
function offSince(c, k){
  const [y, m] = k.split('-').map(Number), start = new Date(y, m-1, 1), ref = k === mk(TODAY) ? TODAY : new Date(y, m, 0);
  let d = null, exact = false;
  if (c.last && new Date(c.last) < start){ d = new Date(c.last); exact = true; }
  else { const pm = Object.keys(c.logm).filter(x=>x < k && c.logm[x] > 0).sort().pop();
    if (pm){ const [py, pmo] = pm.split('-').map(Number); d = new Date(py, pmo, 0); } }
  return d ? {d, exact, days: Math.max(0, Math.round((d0(ref) - d0(d)) / DAY))} : null;
}
// liste des clients sans connexion pendant le mois k : jamais connectés puis les plus longtemps sans connexion en tête
function openMonthOff(k, list, who){
  const rows = list.map(c=>({c, o:offSince(c,k)})).sort((a,b)=>(b.o ? b.o.days : 1e9) - (a.o ? a.o.days : 1e9) || a.c.name.localeCompare(b.c.name));
  const never = rows.filter(r=>!r.o).length;
  modal(`Sans connexion en ${mLabel(k)}${who ? ` <span class="tag blue" style="vertical-align:middle;margin-left:6px">${who}</span>` : ''}`, `
    <p class="dl" style="margin-top:0"><b>${fmtN(rows.length)} client(s)</b> sans aucune connexion ce mois-ci${never ? ` · dont <b style="color:var(--red)">${fmtN(never)} jamais connecté(s)</b>` : ''}${!who && splitOwners(rows.map(r=>r.c)) ? ` · ${splitOwners(rows.map(r=>r.c))}` : ''} · triés du plus long au plus court sans connexion · cliquez sur un client pour ouvrir sa fiche</p>
    <table class="ft-t al-t"><thead><tr><th>Client</th><th>Sans connexion depuis</th><th>Dernière connexion avant ${mShort(k)}</th><th>Statut</th></tr></thead><tbody>
      ${rows.map(({c,o})=>`<tr data-oc="${c.id}"><td><b>${c.name}${who ? '' : ownSmall(c)}</b></td>
        <td>${o ? `<b style="color:${o.days > 60 ? 'var(--red)' : 'var(--amber)'}">${o.exact ? '' : '≈ '}${fmtN(o.days)} j</b>` : '<b style="color:var(--red)">jamais connecté</b>'}</td>
        <td>${o ? (o.exact ? fmtD(o.d) : `en ${mLabel(mk(o.d))}`) : '—'}</td><td>${stHtml(!isActive(c))}</td></tr>`).join('')}</tbody></table>`, 'C-01', 680);
}
// recherche : courbes des clients trouvés (8 au plus) et résumé du client choisi
function renderLogClients(q){
  const found = CLIENTS.filter(c=>c.name.toLowerCase().includes(q)), shownC = found.slice(0, 8);
  if (!shownC.length){ $('#logChart').innerHTML = `<p class="note" style="text-align:center;padding:40px 0">Aucun client ne correspond à « ${LOGQ.replace(/</g,'&lt;')} ».</p>`; $('#logLeg').innerHTML = ''; $('#logDet').innerHTML = ''; return; }
  if (!SEL.log || !shownC.some(c=>c.id===SEL.log)) SEL.log = shownC[0].id;
  $('#logChart').innerHTML = lineChart(shownC, MONTHS12, SEL.log);
  $('#logLeg').innerHTML = `<span class="note" style="align-self:center">${found.length > 8 ? `8 premiers sur ${fmtN(found.length)}` : `${found.length} client(s)`}</span>` + shownC.map(c=>{ const tot = ELAPSED.reduce((n,k)=>n+(c.logm[k]||0),0);
    return `<button class="lg${SEL.log===c.id?' on':''}" data-lc="${c.id}"><i class="dot" style="background:${colOf(c)}"></i>${c.name} <span class="lg-t">${tot}</span></button>`; }).join('');
  $$('#logChart [data-lc], #logLeg [data-lc]').forEach(b=>b.onclick=()=>{ SEL.log = +b.dataset.lc; renderLog(); });
  const c = CLIENTS.find(x=>x.id===SEL.log), n = ELAPSED.filter(k=>(c.logm[k]||0) > 0).length, tot = ELAPSED.reduce((t,k)=>t+(c.logm[k]||0),0);
  $('#logDet').innerHTML = `<div class="d-h"><b><i class="dot" style="background:${colOf(c)}"></i>${c.name}</b>${statusHtml(c)}</div><div class="d-b">
    <div class="d-kv"><span>Mois avec connexion</span><b>${n} / ${ELAPSED.length}</b></div>
    <div class="d-kv"><span>Connexions depuis janvier</span><b>${tot}</b></div>
    <div class="d-kv"><span>Dernière connexion</span><b>${c.last ? fmtD(c.last) : 'jamais'}${c.ch && c.last ? ` · ${c.ch}` : ''}</b></div>
    <div class="d-kv"><span>Depuis</span><b class="${!c.last || daysSince(c.last) > P.inact ? 'bad' : 'ok'}">${c.last ? daysSince(c.last)+' j' : '—'}</b></div>
    <div class="d-kv"><span>Pack${c.packs.length>1?'s':''}</span><b>${packsHtml(c)}</b></div>
    <div class="d-months m12">${MONTHS12.map(k=>k > mk(TODAY) ? `<span class="fut" title="${mLabel(k)} : à venir">${mShort(k)}<b></b></span>` : `<span class="${(c.logm[k]||0)?'on':''}" title="${mLabel(k)} : ${c.logm[k]||0} connexion(s)">${mShort(k)}<b>${c.logm[k]||''}</b></span>`).join('')}</div>
    <button class="btn sm" data-eye="${c.id}" style="margin-top:10px">Voir la fiche du client →</button></div>`;
  $$('#logDet [data-eye]').forEach(b=>b.onclick=()=>openClient(+b.dataset.eye));
}

/* ---------- Fiche « Détails du client » (œil du tableau) : Synthèse + Informations ---------- */
let FICHE_TAB = 'syn';
const FICHE_TABS = ['syn', 'info'];
const normFicheTab = t => (t === 'eq' || t === 'act' || !FICHE_TABS.includes(t) ? 'syn' : t);
function priority(c){
  const r = [], du = c.exp ? daysUntil(c.exp) : null, off = c.eq.length - connCount(c), never = c.eq.filter(neverSent).length;
  if (!isActive(c)) r.push(['crit', c.blocked ? 'Client bloqué' : 'Abonnement expiré']);
  if (inGrace(c)) r.push(['crit', `Abonnement expiré : ${W.grace(c).toLowerCase()} (le ${blockDate(c).toLocaleDateString('fr-FR')})`]);
  if (du !== null && du >= 0 && du <= 10) r.push(['crit', W.exp(du), 'Valider le paiement']);
  if (never) r.push(['crit', `${never} équipement(s) affecté(s) jamais connecté(s)`, 'Vérifier l’installation (facturé sans usage)']);
  if (isActive(c) && (!c.last || daysSince(c.last) > P.inact)) r.push(['risk', W.login(c), 'Appeler le client']);
  if (c.eq.length && off * 100 / c.eq.length > P.pctOff) r.push(['risk', W.eqOff(c), 'Ouvrir un ticket SAV']);
  if (du !== null && du > 10 && du <= P.renew) r.push(['watch', W.exp(du), 'Préparer le renouvellement']);
  const lvl = r.some(x=>x[0]==='crit') ? 'crit' : r.some(x=>x[0]==='risk') ? 'risk' : r.length ? 'watch' : 'ok';
  return { lvl, reasons:r, label:{crit:'Critique', risk:'À risque', watch:'À surveiller', ok:'OK'}[lvl] };
}
function clientDetailsFallback(c) {
  const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client';
  return {
    type: c.rev ? 'Revendeur' : 'Client final',
    owner: c.reseller,
    expiry: c.exp ? fmtD(c.exp) : '—',
    website: `www.${slug}.example`,
    formula: c.rev ? 'Enterprise' : 'Standard',
    timezone: 'UTC+1',
    address: '—',
    tel: c.tel || '—',
    email: c.mail || c.email || '—',
    tel2: '—',
    email2: '—',
    vehicleLimit: 'Non renseigné',
    accountLimit: c.rev ? '25' : '5',
    username: `${slug.replace(/-/g, '_')}_admin`
  };
}
function infoField(label, value) {
  return `<div class="ft-field"><span>${safeText(label)}</span><b>${safeText(value || '—')}</b></div>`;
}
const FICHE_EQ = { id: null, page: 0, size: 5, view: 'cards' }; // cards | table
function eqStatusHtml(e) {
  if (!e[2]) return '<span class="st off"><i></i>Jamais connecté</span>';
  if (eqConnected(e)) return '<span class="st on"><i></i>Connecté</span>';
  return `<span class="st off"><i></i>Non connecté · ${daysSince(e[3])} j</span>`;
}
function eqRowsHtml(eqList) {
  return eqList.map(e => {
    const p = packOf(e[4]);
    return `<tr>
      <td class="eq-col-sn"><span class="mono">${e[0]}</span></td>
      <td class="eq-col-pack">${p ? `<span class="eq-pack"><i class="dot" style="background:${p.color}"></i>${p.name}</span>` : '—'}</td>
      <td class="eq-col-date">${fmtD(e[1])}</td>
      <td class="eq-col-date">${fmtD(e[2])}</td>
      <td class="eq-col-date">${fmtDT(e[3])}</td>
      <td class="eq-col-st">${eqStatusHtml(e)}</td>
    </tr>`;
  }).join('');
}
function eqCardsHtml(eqList) {
  return `<div class="ft-eq-cards">${eqList.map(e => {
    const ok = e[2] && eqConnected(e);
    const never = !e[2];
    const tone = ok ? 'ok' : never ? 'mute' : 'off';
    return `<article class="ft-eq-card ft-eq-card-${tone}">
      <div class="ft-eq-card-top">
        <span class="mono ft-eq-sn">${e[0]}</span>
        ${eqStatusHtml(e)}
      </div>
      <div class="ft-eq-card-pack">${badgeP(e[4])}</div>
      <dl class="ft-eq-card-meta">
        <div><dt>Affecté le</dt><dd>${fmtD(e[1])}</dd></div>
        <div><dt>1er envoi</dt><dd>${fmtD(e[2])}</dd></div>
        <div><dt>Dernière position</dt><dd>${fmtDT(e[3])}</dd></div>
      </dl>
    </article>`;
  }).join('')}</div>`;
}
function eqPagerHtml(total, page, size) {
  const pages = Math.max(1, Math.ceil(total / size));
  const from = total ? page * size + 1 : 0;
  const to = Math.min((page + 1) * size, total);
  return `<div class="ft-eq-pager">
    <span>${from}–${to} sur ${fmtN(total)}</span>
    <span class="ft-eq-pages">
      <button type="button" data-eqp="${page - 1}" ${page <= 0 ? 'disabled' : ''} aria-label="Page précédente">‹</button>
      ${Array.from({ length: pages }, (_, i) => `<button type="button" data-eqp="${i}" class="${i === page ? 'on' : ''}">${i + 1}</button>`).join('')}
      <button type="button" data-eqp="${page + 1}" ${page >= pages - 1 ? 'disabled' : ''} aria-label="Page suivante">›</button>
    </span>
  </div>`;
}
function syncEqViewSwitch() {
  $$('#ftEqHead [data-eq-view]').forEach(btn => {
    const on = btn.dataset.eqView === FICHE_EQ.view;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function renderFicheEqTable(c) {
  const host = $('#ftEqWrap');
  if (!host) return;
  syncEqViewSwitch();
  if (!c.eq.length) {
    host.innerHTML = '<p class="note" style="padding:20px;text-align:center">Aucun équipement affecté.</p>';
    return;
  }
  const pageSize = FICHE_EQ.view === 'table' ? Math.max(FICHE_EQ.size, 8) : FICHE_EQ.size;
  const pages = Math.max(1, Math.ceil(c.eq.length / pageSize));
  FICHE_EQ.page = Math.min(Math.max(0, FICHE_EQ.page), pages - 1);
  const slice = c.eq.slice(FICHE_EQ.page * pageSize, (FICHE_EQ.page + 1) * pageSize);
  const body = FICHE_EQ.view === 'table'
    ? `<div class="tw ft-eq-tw"><table class="ft-eq-t" data-mq-keep-table role="table">
        <thead>
          <tr>
            <th>N° série</th>
            <th>Pack</th>
            <th>Affecté le</th>
            <th>1er envoi</th>
            <th>Dernière position</th>
            <th>Connexion</th>
          </tr>
        </thead>
        <tbody>${eqRowsHtml(slice)}</tbody>
      </table></div>`
    : eqCardsHtml(slice);
  host.innerHTML = body + eqPagerHtml(c.eq.length, FICHE_EQ.page, pageSize);
  $$('#ftEqWrap [data-eqp]').forEach(b => {
    b.onclick = () => {
      FICHE_EQ.page = +b.dataset.eqp;
      renderFicheEqTable(c);
    };
  });
}
function openClient(id){
  const c = CLIENTS.find(x=>x.id===id); if (!c) return;
  FICHE_TAB = normFicheTab(FICHE_TAB);
  if (FICHE_EQ.id !== id) { FICHE_EQ.id = id; FICHE_EQ.page = 0; }
  const du = c.exp ? daysUntil(c.exp) : null, on = connCount(c);
  const tile = (t, v, sub, cls='') => `<div class="ft-k ${cls}"><span>${t}</span><b>${v}</b><small>${sub || '&nbsp;'}</small></div>`;
  const details = { ...clientDetailsFallback(c), ...(opts.getClientDetails?.(c.name) || {}) };
  const tabs = { syn:'Synthèse', info:'Informations' };
  const body = {
    syn: `<div class="ft-grid ft-grid-4">
        ${tile('Abonnement', du===null ? '—' : du < 0 ? (inGrace(c) ? `bloqué dans ${blockIn(c)} j` : `expiré`) : `J-${du}`, c.exp ? (du < 0 ? (inGrace(c) ? `expiré le ${fmtD(c.exp)} · blocage le ${blockDate(c).toLocaleDateString('fr-FR')}` : `depuis le ${fmtD(c.exp)}`) : `échéance le ${fmtD(c.exp)}`) : 'sans échéance', du!==null && du < 0 ? 'bad' : du!==null && du <= P.renew ? 'warn' : '')}
        ${tile('Équipements connectés', `${on} / ${c.eq.length}`, c.eq.length ? `${pct(on,c.eq.length)} % · position < 24 h` : 'aucun équipement', c.eq.length && on < c.eq.length ? 'warn' : '')}
        ${tile('Dernière connexion', c.last ? `${daysSince(c.last)} j` : 'jamais', c.last ? `${fmtD(c.last)}${c.ch ? ' · '+c.ch : ''}` : 'aucun utilisateur connecté', !c.last || daysSince(c.last) > P.inact ? 'bad' : '')}
        ${tile('Client depuis', c.since ? fmtD(c.since) : '—', c.blockedOn ? `bloqué le ${fmtD(c.blockedOn)}` : c.rev ? 'revendeur' : 'client final')}
      </div>
      <div class="ft-eq">
        <div class="ft-eq-head" id="ftEqHead">
          <div class="ft-eq-head-l">
            <h4 class="dh">Équipements</h4>
            <span class="note">${fmtN(c.eq.length)} au total</span>
          </div>
          <div class="bi-view-switch ft-eq-view-switch" role="group" aria-label="Vue équipements">
            <button type="button" class="bi-view-btn${FICHE_EQ.view==='cards'?' on':''}" data-eq-view="cards" aria-pressed="${FICHE_EQ.view==='cards'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
              Cartes
            </button>
            <button type="button" class="bi-view-btn${FICHE_EQ.view==='table'?' on':''}" data-eq-view="table" aria-pressed="${FICHE_EQ.view==='table'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
              Tableau
            </button>
          </div>
        </div>
        <div id="ftEqWrap"></div>
      </div>`,
    info: `<div class="ft-info">
        <section><h4 class="dh">Informations générales</h4><div class="ft-fields">
          ${infoField('Type de client', details.type)}
          ${infoField('Propriétaire', details.owner)}
          ${infoField('Date d’expiration', details.expiry)}
          ${infoField('Site web', details.website)}
          ${infoField('Formule commerciale', details.formula)}
          ${infoField('Décalage horaire', details.timezone)}
        </div></section>
        <section><h4 class="dh">Contact</h4><div class="ft-fields">
          <div class="ft-field ft-field-full"><span>Adresse complète</span><b>${safeText(details.address || '—')}</b></div>
          ${infoField('Téléphone 1', details.tel)}
          ${infoField('Email 1', details.email)}
          ${infoField('Téléphone 2', details.tel2)}
          ${infoField('Email 2', details.email2)}
        </div></section>
        <section><h4 class="dh">Configuration</h4><div class="ft-fields">
          ${infoField('Nombre de véhicules autorisés', details.vehicleLimit)}
          ${infoField('Nombre de comptes autorisés', details.accountLimit)}
        </div></section>
        <section><h4 class="dh">Compte</h4><div class="ft-fields">
          ${infoField('Nom d’utilisateur', details.username)}
          <div class="ft-field"><span>Mot de passe</span><b aria-label="Mot de passe masqué">••••</b></div>
        </div></section>
      </div>`,
  };
  $('#modal').innerHTML = `<div class="ov" id="ov"><div class="modal fiche" role="dialog" aria-modal="true">
    <div class="mh ft-header">
      <div class="ft-id">
        <span class="ft-av" aria-hidden="true">${c.name.split(' ').map(w=>w[0]).slice(0,2).join('')}</span>
        <div class="ft-main">
          <div class="ft-title-row">
            <h3>${c.name}</h3>
            <span class="type ${c.rev?'rev':''}">${c.rev?'Revendeur':'Client final'}</span>
          </div>
          ${c.packs.length ? `<div class="ft-packs" aria-label="Packs">${packsHtml(c)}</div>` : ''}
        </div>
      </div>
      <button class="x" data-x aria-label="Fermer">×</button>
    </div>
    <div class="ft-tabs" role="tablist" aria-label="Sections de la fiche client">${Object.entries(tabs).map(([k,l])=>`<button type="button" role="tab" data-ft="${k}" id="client-tab-${k}" aria-controls="client-tab-panel" aria-selected="${FICHE_TAB===k}" class="${FICHE_TAB===k?'on':''}">${l}</button>`).join('')}</div>
    <div class="mb" id="client-tab-panel" role="tabpanel" aria-labelledby="client-tab-${FICHE_TAB}">${body[FICHE_TAB]}</div>
    <div class="mf"><button class="btn primary" data-x>Fermer</button></div></div></div>`;
  $('#ov').onclick = e => { if (e.target.id==='ov' || e.target.closest('[data-x]')) $('#modal').innerHTML = ''; };
  $$('#modal [data-ft]').forEach(b=>{
    b.onclick=()=>{ FICHE_TAB = b.dataset.ft; openClient(id); $(`#client-tab-${FICHE_TAB}`)?.focus(); };
    b.onkeydown=e=>{
      const keys=Object.keys(tabs), i=keys.indexOf(b.dataset.ft);
      const next=e.key==='ArrowRight' ? keys[(i+1)%keys.length] : e.key==='ArrowLeft' ? keys[(i+keys.length-1)%keys.length] : e.key==='Home' ? keys[0] : e.key==='End' ? keys[keys.length-1] : null;
      if (next){ e.preventDefault(); FICHE_TAB=next; openClient(id); $(`#client-tab-${next}`)?.focus(); }
    };
  });
  if (FICHE_TAB === 'syn'){
    renderFicheEqTable(c);
    $$('#ftEqHead [data-eq-view]').forEach(btn=>{
      btn.onclick = ()=>{
        const next = btn.dataset.eqView === 'table' ? 'table' : 'cards';
        if (next === FICHE_EQ.view) return;
        FICHE_EQ.view = next;
        renderFicheEqTable(c);
      };
    });
  }
}

/* 2 · Pic du nombre de clients connectés */
function renderPeak(){
  const cnt = k => CLIENTS.filter(c=>c.act.includes(k)).length;
  const peakK = MONTHS6.reduce((a,k)=>cnt(k) > cnt(a) ? k : a, MONTHS6[0]);
  if (!SEL.peak) SEL.peak = peakK;
  const lastLog = CLIENTS.filter(c=>c.last && c.ch && daysSince(c.last) <= 180);
  $('#peakSub').innerHTML = `Pic : <b>${cnt(peakK)} clients</b> connectés en ${mLabel(peakK)} · dernière connexion via PC ${lastLog.filter(c=>c.ch==='PC').length} · Mobile ${lastLog.filter(c=>c.ch==='Mobile').length}`;
  colChart('#peak', MONTHS6, MONTHS6.map(k=>MOIS_C[+k.slice(5)-1] + (k===peakK?' · pic':'')), [{k:'n',l:'Connectés',c:'#93C5FD'}],
    (i)=>cnt(MONTHS6[i]), { chart:'peak', sel:SEL.peak, color:(i)=>MONTHS6[i]===peakK?'#1D4ED8':'#93C5FD', onPick:k=>{ SEL.peak = k; DP.pkOn = DP.pkOff = 0; renderPeak(); } });
  const k = SEL.peak, on = CLIENTS.filter(c=>c.act.includes(k)), off = CLIENTS.filter(c=>isActive(c) && !c.act.includes(k) && (!c.since || c.since.slice(0,7) <= k));
  $('#peakDet').innerHTML = `<div class="d-h"><b>${mLabel(k)}</b><span class="note"><b style="color:var(--ink)">${on.length}</b> connecté(s)${k===peakK?' · pic':''}</span></div><div class="d-b">
    <h4 class="dh">Connectés (${fmtN(on.length)})</h4>${dpList('pkOn', on, c=>li2(cLink(c) + ownSmall(c), inMonth(c.last,k) && c.ch ? c.ch : '✓'), renderPeak)}
    <h4 class="dh">Actifs sans connexion ce mois-ci (${fmtN(off.length)})</h4>${dpList('pkOff', off, c=>li2(cLink(c) + ownSmall(c), c.last ? `dernière : ${fmtD(c.last)}` : 'jamais'), renderPeak)}</div>`;
}

/* 3 · Nouveaux clients vs clients bloqués */
function renderFlow(){
  const SER = [{k:'new',l:'Nouveaux clients',c:'#2563EB'},{k:'blk',l:'Clients bloqués',c:'#DC2626'}];
  const v = (i,k) => CLIENTS.filter(c=> k==='new' ? inMonth(c.since, MONTHS6[i]) : inMonth(c.blockedOn, MONTHS6[i])).length;
  if (!SEL.flow) SEL.flow = [...MONTHS6].reverse().find((k,j)=>v(5-j,'new')+v(5-j,'blk')) || MONTHS6[5];
  colChart('#flow', MONTHS6, MONTHS6.map(k=>MOIS_C[+k.slice(5)-1]), SER, v, { chart:'flow', group:true, sel:SEL.flow, onPick:k=>{ SEL.flow = k; DP.flNew = DP.flBlk = 0; renderFlow(); } });
  legend('#flowLeg', 'flow', SER);
  const k = SEL.flow, nw = CLIENTS.filter(c=>inMonth(c.since,k)), bl = CLIENTS.filter(c=>inMonth(c.blockedOn,k));
  $('#flowDet').innerHTML = `<div class="d-h"><b>${mLabel(k)}</b><span class="note">+${nw.length} / −${bl.length}</span></div><div class="d-b">
    ${shown('flow','new') ? `<h4 class="dh">Nouveaux clients (${nw.length})</h4>${dpList('flNew', nw, c=>li2(cLink(c) + ownSmall(c), `créé le ${fmtD(c.since)} · ${packNames(c)}`), renderFlow)}` : ''}
    ${shown('flow','blk') ? `<h4 class="dh">Clients bloqués (${bl.length})</h4>${dpList('flBlk', bl, c=>li2(cLink(c) + ownSmall(c), `${W.block(c)} · Échéance ${fmtD(c.exp)}`), renderFlow)}` : ''}</div>`;
}

/* 4 · Échéances des packs par mois */
let ECH_Y = null, ECH_CMP = 0;   // ECH_CMP : 0 = pas de comparaison, n = comparer avec l'année choisie - n
const expiryDates = { from:'', to:'' };
function expiryRange() {
  const end = new Date(TODAY);
  end.setDate(end.getDate()+30);
  return [expiryDates.from || isoC(TODAY), expiryDates.to || isoC(end)];
}
function inExpiryPeriod(c) {
  const [from, to] = expiryRange();
  const date = c.exp?.slice(0,10);
  return !!date && date >= from && date <= to;
}
function expiryClients() {
  return CLIENTS.filter(c=>(VIEW || isDirectClient(c)) && inExpiryPeriod(c))
    .sort((a,b)=>a.exp.localeCompare(b.exp) || a.name.localeCompare(b.name));
}
function expiryCell(c) {
  const date = fmtD(c.exp);
  if (!c.exp || !isDirectClient(c)) return date;
  const days = daysUntil(c.exp);
  const badge = days < 0 ? (inGrace(c) ? `blocage J-${blockIn(c)}` : 'expiré')
    : days <= 30 ? `J-${days}` : '';
  return badge ? `${date} <span class="ago ${days<=2 ? 'bad' : 'warn'}">${badge}</span>` : date;
}
function openExpiry() {
  const clients = expiryClients();
  const [from, to] = expiryRange();
  const row = c => {
    const days = daysUntil(c.exp);
    const delay = days < 0 ? `expiré depuis ${fmtN(-days)} j` : days === 0 ? 'aujourd’hui' : `dans ${fmtN(days)} j`;
    return `<li class="expiry-row">
      <div class="expiry-client"><span class="expiry-name">${cLink(c)}</span>${clientStatus(c)}</div>
      <div class="expiry-due"><time datetime="${c.exp}">${fmtD(c.exp)}</time>
        <span class="expiry-delay ${days<=2 ? 'is-urgent' : days<=7 ? 'is-soon' : 'is-later'}">${delay}</span>
      </div>
    </li>`;
  };
  const draw = () => {
    $('#echL').innerHTML = clients.length
      ? dpList('expiry', clients, row, draw, 10)
      : '<p class="expiry-empty">Aucun client dans la période choisie.</p>';
  };
  DP.expiry = 0;
  modal(`Échéances d’abonnement <span class="expiry-scope">${VIEW || 'clients directs Tunav'}</span>`, `<div id="expiryW">
    <div class="expiry-overview">
      <span class="expiry-total-number">${fmtN(clients.length)}</span>
      <div>
        <div class="expiry-period">${clients.length===1 ? 'Client' : 'Clients'} du <time datetime="${from}">${fmtD(from)}</time> au <time datetime="${to}">${fmtD(to)}</time></div>
        <p>Les échéances les plus proches apparaissent en premier.</p>
      </div>
    </div>
    <div id="echL"></div>
  </div>`, 'K-08', 680);
  const heading = prepareDetailDialog($('#expiryW'), 'expiry-dialog', 'expiryTitle');
  draw();
  heading.focus();
}
const ECHO = new Set();          // propriétaires filtrés (vide = tous)
// échéance d'un client dans l'année y (packs annuels) : son échéance actuelle, ou la même date une année
// antérieure s'il était déjà client (échéance passée et renouvelée). null s'il n'en a pas cette année-là.
function expIn(c, y){
  if (!c.exp) return null;
  const ey = +c.exp.slice(0,4); if (y > ey) return null;
  const d = y === ey ? c.exp : `${y}${c.exp.slice(4)}`;
  return c.since && c.since > d ? null : d;
}
function renderEch(){
  const SER = [{k:'ren',l:'Renouvelé',c:'#059669'},{k:'past',l:'Déjà expiré',c:'#DC2626'},{k:'soon',l:`Dans ${P.renew} j`,c:'#D97706'},{k:'later',l:'Plus tard',c:'#2563EB'}];
  const lvl = c => daysUntil(c.exp) < 0 ? 'past' : daysUntil(c.exp) <= P.renew ? 'soon' : 'later';
  // échéance de l'année y : date + état (renouvelée si ce n'est pas l'échéance actuelle du client)
  // (une échéance antérieure n'est « renouvelée » que si sa date est déjà passée)
  const at = (c, y) => { const d = expIn(c, y); return d && (d === c.exp || daysUntil(d) < 0) && {c, d, l: d === c.exp ? lvl(c) : 'ren'}; };
  // filtre propriétaires (super admin) : Tunav = ses clients directs et l'abonnement des revendeurs
  const byOwn = !VIEW && !OWNER; if (!byOwn) ECHO.clear();
  const pool = CLIENTS.filter(c=>!ECHO.size || ECHO.has(c.reseller));
  const yearOf = y => pool.map(c=>at(c,y)).filter(Boolean);
  // janvier → décembre de l'année choisie (année de « État au » à l'ouverture, ‹ › pour changer d'année)
  if (!ECH_Y) ECH_Y = TODAY.getFullYear();
  const keys = Array.from({length:12}, (_,i)=>`${ECH_Y}-${String(i+1).padStart(2,'0')}`), cur = yearOf(ECH_Y);
  const v = (i,k) => cur.filter(e=>e.d.slice(0,7)===keys[i] && e.l===k).length;
  const cy = ECH_CMP ? ECH_Y - ECH_CMP : null, cmpE = cy ? yearOf(cy) : [];
  const cv = i => cmpE.filter(e=>e.d.slice(5,7)===keys[i].slice(5,7)).length;
  // taux du jour : clients du filtre ayant une échéance, déjà expirés / à échéance sous P.renew jours
  const wE = pool.filter(c=>c.exp), past = wE.filter(c=>lvl(c)==='past').length, soon = wE.filter(c=>lvl(c)==='soon').length;
  const renRate = l => { const r = l.filter(e=>e.l==='ren').length, p = l.filter(e=>e.l==='past').length; return r+p ? pct(r, r+p) : null; };
  $('#echSub').innerHTML = `<span class="ynav"><button data-ey="-1" aria-label="Année précédente">‹</button><b>${ECH_Y}</b><button data-ey="1" aria-label="Année suivante">›</button></span> · ${past} déjà expiré(s) · ${soon} expirent dans les ${P.renew} prochains jours${cy ? ` · <span class="note">barres hachurées : ${cy}</span>` : ''}`;
  $$('#echSub [data-ey]').forEach(b=>b.onclick=()=>{ ECH_Y += +b.dataset.ey; SEL.ech = null; DP.ech = 0; renderEch(); });
  $('#echCtl').innerHTML = (byOwn ? `<button class="oc${ECHO.size ? '' : ' on'}" data-eo="">Tous</button>${NET.map(o=>`<button class="oc${ECHO.has(o.name) ? ' on' : ''}" data-eo="${o.name}"><i class="dot" style="background:${o.col}"></i>${o.name}</button>`).join('')}` : '')
    + `<select id="echCmp" aria-label="Comparer avec"><option value="0">Sans comparaison</option>${[1,2,3].map(n=>`<option value="${n}"${ECH_CMP===n?' selected':''}>Comparer avec ${ECH_Y-n}${n===1?' (année précédente)':''}</option>`).join('')}</select>`;
  $$('#echCtl [data-eo]').forEach(b=>b.onclick=()=>{ const o = b.dataset.eo; if (!o) ECHO.clear(); else ECHO.has(o) ? ECHO.delete(o) : ECHO.add(o); DP.ech = 0; renderEch(); });
  $('#echCmp').onchange = e=>{ ECH_CMP = +e.target.value; renderEch(); };
  const rC = renRate(cur), rP = cy ? renRate(cmpE) : null;
  $('#echK').innerHTML = `<div><b style="color:var(--red)">${pct(past, wE.length)} %</b> <small>clients expirés · ${fmtN(past)} / ${fmtN(wE.length)}</small></div>
    <div><b style="color:var(--amber)">${pct(soon, wE.length)} %</b> <small>échéance ≤ ${P.renew} j · ${fmtN(soon)} / ${fmtN(wE.length)}</small></div>
    ${rC !== null ? `<div><b style="color:var(--green)">${rC} %</b> <small>renouvelés en ${ECH_Y} (échéances passées)${rP !== null ? ` · ${cy} : <b style="font-size:11.5px;color:${rC>=rP?'var(--green)':'var(--red)'}">${rP} %</b>` : ''}</small></div>` : ''}`;
  if (!SEL.ech || !keys.includes(SEL.ech)) SEL.ech = keys.includes(mk(TODAY)) ? mk(TODAY) : keys.find(k=>cur.some(e=>e.d.slice(0,7)===k)) || keys[0];
  colChart('#ech', keys, keys.map((k,i)=>`${MOIS_C[i].replace('.','')}${i===0?` ${String(ECH_Y).slice(2)}`:''}`), SER, v,
    { chart:'ech', sel:SEL.ech, cmp: cy ? cv : null, cmpL: cy, onPick:k=>{ SEL.ech = k; DP.ech = 0; renderEch(); } });
  legend('#echLeg', 'ech', SER);
  if (cy) $('#echLeg').insertAdjacentHTML('beforeend', `<span class="lg"><i class="dot" style="background:#CBD5E1"></i>${cy}</span>`);
  const list = cur.filter(e=>e.d.slice(0,7)===SEL.ech && shown('ech', e.l)).sort((a,b)=>a.d.localeCompare(b.d));
  const nPrev = cy ? cv(keys.indexOf(SEL.ech)) : null;
  $('#echDet').innerHTML = `<div class="d-h"><b>Échéances ${mLabel(SEL.ech)}</b><span class="note">${list.length} client(s)${nPrev !== null ? ` · ${cy} : ${nPrev}` : ''}</span></div><div class="d-b">
    ${dpList('ech', list, ({c,d,l})=>{ const du = daysUntil(d);
      return li2(`${cLink(c)} ${statusHtml(c)}${ownSmall(c)}`, `${packNames(c)} · ${fmtD(d)} ${l==='ren' ? `<span class="ago ok">renouvelé</span>` : `<span class="ago ${du<0?'bad':du<=P.renew?'warn':'ok'}">${du<0?'expiré':'J-'+du}</span>`}`); }, renderEch)}</div>`;
}

/* Carte « Statut des clients » : détail avec la répartition par statut */
// Super admin : tout le réseau (Tunav + revendeurs et leurs clients) · revendeur : ses clients. Bloqués en tête, paginé.
function openStatus(initialFilter = '') {
  const pool = statusPool(), net = netData(), tot = pool.length, blk = pool.filter(c=>c.off).length, a = pct(tot-blk, tot);
  const direct = pool.filter(c=>c.owner==='Tunav' && !c.rv && !c.off);
  const inactive = direct.filter(c=>c.inactive).length;
  Object.assign(TT, {q:'', own:'', p:{}, render:stRender, status:initialFilter});
  const owners = VIEW ? [] : net.map(o=>{ const l = pool.filter(c=>c.owner===o.name), b = l.filter(c=>c.off).length; return {o, n:l.length, b}; }).filter(o=>o.n);
  const activity = !VIEW && (!OWNER || OWNER==='Tunav');
  modal(`Statut des clients${VIEW ? ` <span class="tag blue">${VIEW}</span>` : ''}`, `<div id="stW">
    <section class="st-overview" aria-labelledby="stOverviewTitle">
      <h4 id="stOverviewTitle">Blocage des abonnements</h4>
      <div class="st-metrics">
        <div class="st-metric st-metric-total"><strong>${fmtN(tot)}</strong><span>clients</span></div>
        <div class="st-metric st-metric-ok"><strong>${fmtN(tot-blk)}</strong><span>Non bloqués <small>(${a} %)</small></span></div>
        <div class="st-metric st-metric-off"><strong>${fmtN(blk)}</strong><span>Bloqués <small>(${pct(blk,tot)} %)</small></span></div>
      </div>
      <div class="st-distribution" aria-hidden="true">
        <span style="width:${a}%"></span><span style="width:${pct(blk,tot)}%"></span>
      </div>
    </section>
    ${VIEW ? '' : `<section class="st-owners" aria-labelledby="stOwnersTitle">
      <h4 id="stOwnersTitle">Par propriétaire</h4>
      <div class="st-owner-surface">
        <table class="st-owner-table" aria-labelledby="stOwnersTitle">
          <colgroup><col class="st-owner-col"><col class="st-count-col"><col class="st-count-col"><col class="st-share-col"></colgroup>
          <thead><tr><th scope="col">Propriétaire</th><th scope="col">Non bloqués</th><th scope="col">Bloqués</th><th scope="col">Part bloquée</th></tr></thead>
          <tbody>${owners.map(({o,n,b})=>`<tr>
            <th scope="row"><span class="st-owner-name"><i style="background:${o.col}" aria-hidden="true"></i><span>
              ${o.name}${o.direct ? '<small>direct + revendeurs</small>' : ''}
            </span></span></th>
            <td class="st-count-ok">${fmtN(n-b)}</td>
            <td><button type="button" class="st-blocked-count${b ? ' has-blocked' : ''}" data-status-blocked="${o.name}" aria-controls="stL" aria-label="Voir les clients bloqués de ${o.name}">${fmtN(b)}</button></td>
            <td><span class="st-owner-share"><span class="st-bar" aria-hidden="true"><i style="width:${Math.max(pct(b,n), b ? 2 : 0)}%"></i></span><span>${pct(b,n)} %</span></span></td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </section>`}
    ${activity ? `<section class="st-activity" aria-labelledby="stActivityTitle">
      <h4 id="stActivityTitle">Activité · clients directs Tunav</h4>
      <p><strong>${fmtN(inactive)} / ${fmtN(direct.length)}</strong> non actifs parmi les clients non bloqués · dernière connexion il y a plus de ${ACTIVITY_DAYS} jours ou jamais.</p>
    </section>` : ''}
    <div class="st-controls">
      <div class="st-tabs" role="group" aria-label="Filtrer le statut des clients">
        <button type="button" data-client-status="" aria-controls="stL">Tous les résultats</button>
        <button type="button" data-client-status="off" aria-controls="stL">Bloqués</button>
        ${activity ? '<button type="button" data-client-status="na" aria-controls="stL">Non actifs · clients directs Tunav</button>' : ''}
      </div>
      <div class="st-search-field">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4" stroke-linecap="round"/></svg>
        <input class="tt-q" id="ttQ" type="search" placeholder="Rechercher un client…" aria-label="Rechercher un client" aria-controls="stL">
      </div>
    </div>
    <section id="stL" aria-labelledby="stResultTitle"></section>
  </div>`, 'K-02', 760);
  const heading = prepareDetailDialog($('#stW'), 'st-dialog', 'stTitle');
  $('#ttQ').oninput = e => { TT.q = e.target.value.trim(); TT.p.d = 0; stRender(); };
  $$('#stW [data-client-status]').forEach(b=>b.onclick=()=>{
    TT.status = b.dataset.clientStatus; TT.p.d = 0; stOwn('');
    $('#stResultTitle').scrollIntoView({block:'nearest'});
  });
  $$('#stW [data-status-blocked]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    TT.status = 'off'; stOwn(b.dataset.statusBlocked);
    $('#stResultTitle').focus();
  });
  stRender();
  heading.focus();
}
// filtre propriétaire commun aux détails Statut et Équipements (TT.render = rendu de la liste ouverte)
function stOwn(v){
  TT.own = v; TT.p.d = 0;
  $$('[data-stt]').forEach(b=>b.classList.toggle('on', b.dataset.stt===v));
  const rvSel = v && v!=='Tunav', select = $('#stRv');
  if (select) { select.classList.toggle('on', rvSel); select.value = rvSel ? v : ''; }
  $$('[data-sto]').forEach(r=>r.classList.toggle('sel', r.dataset.sto===v));
  TT.render();
}
const ownOk = c => !TT.own || (TT.own==='*rv' ? c.owner!=='Tunav' : c.owner===TT.own);
const ownTabs = net => `<div class="st-tabs"><button data-stt="" class="on">Tous</button><button data-stt="Tunav">Clients Tunav</button>
  <select id="stRv" aria-label="Clients des revendeurs"><option value="" hidden>Clients revendeurs</option><option value="*rv">Tous les revendeurs</option>${net.slice(1).map(o=>`<option value="${o.name}">${o.name}</option>`).join('')}</select></div>`;
const ownLbl = () => !TT.own ? 'Tous les clients' : TT.own==='Tunav' ? 'Clients Tunav' : TT.own==='*rv' ? 'Clients des revendeurs' : `Clients de ${TT.own}`;
const ownTag = c => VIEW ? '' : `<small class="note">${c.owner==='Tunav' ? 'Tunav' : `via ${c.owner}`}</small>`;

/* Équipements connectés (mode 'on') ou non connectés ('off') : réseau complet ou clients du revendeur, paginé */
function openEq(mode){
  const isOn = mode === 'on', net = netData(), pool = eqPool(), all = pool.reduce((t,c)=>t+c.n,0);
  const val = c => isOn ? c.n - c.offN : c.offN, n = pool.reduce((t,c)=>t+val(c),0), col = isOn ? 'var(--green)' : 'var(--red)';
  Object.assign(TT, {q:'', own:'', p:{}, render:()=>eqRender(isOn)});
  const owners = VIEW ? [] : net.map(o=>{ const l = o.clients, t = l.reduce((s,c)=>s+c.n,0), v = l.reduce((s,c)=>s+val(c),0); return {o, t, v}; });
  let acc = 0; const grad = VIEW ? `${col} 0 ${pct(n,all)}%, var(--line2) ${pct(n,all)}% 100%`
    : owners.map(({o,v})=>{ const p = n ? v*100/n : 0, s = `${o.col} ${acc}% ${acc+p}%`; acc += p; return s; }).join(',');
  modal(`Équipements ${isOn ? 'connectés' : 'non connectés'} <span class="tag ${isOn?'blue':'red'}" style="vertical-align:middle;margin-left:6px">${fmtN(n)} / ${fmtN(all)} · ${pct(n,all)} %</span>${VIEW ? ` <span class="tag blue" style="vertical-align:middle">${VIEW}</span>` : ''}`, `<div id="eqW">
    <div class="st-tabs" style="margin:0 0 12px"><button data-eqm="on" class="${isOn?'on':''}">Connectés</button><button data-eqm="off" class="${isOn?'':'on'}">Non connectés</button></div>
    <div class="donut-w"><div class="donut" style="background:conic-gradient(${grad})"><div><b>${fmtN(n)}</b><small>sur ${fmtN(all)}</small></div></div>
      <div class="dleg">${VIEW ? `<div><i class="dot" style="background:${col}"></i>${isOn ? 'Connectés' : 'Non connectés'} <b>${pct(n,all)} %</b></div>`
        : owners.map(({o,v})=>`<div><i class="dot" style="background:${o.col}"></i>${o.name} <b>${fmtN(v)}</b> (${pct(v,n)} %)</div>`).join('')}
      <p class="note">${isOn ? `Position reçue il y a moins de ${P.hours} h` : `Aucune position depuis plus de ${P.hours} h`} · cliquez sur un client pour voir ses équipements</p></div></div>
    ${VIEW ? '' : `<h4 class="dh">Par propriétaire</h4>
    <table class="ft-t st-own"><thead><tr><th>Propriétaire</th><th>${isOn ? 'Connectés' : 'Non connectés'}</th><th>Parc</th><th style="width:34%">Part du parc</th></tr></thead><tbody>
      ${owners.map(({o,t,v})=>`<tr data-sto="${o.name}"><td><i class="dot" style="background:${o.col}"></i><b>${o.name}</b>${o.direct ? ' <small class="note">direct</small>' : ''}</td><td style="color:${col}">${fmtN(v)}</td><td>${fmtN(t)}</td>
        <td><span class="st-bar"><i style="width:${pct(v,t)}%;background:${col}"></i></span><small class="note">${pct(v,t)} %</small></td></tr>`).join('')}</tbody></table>
    ${ownTabs(net)}`}
    <input class="tt-q" id="ttQ" type="search" placeholder="Rechercher un client…" aria-label="Rechercher un client">
    <div id="stL"></div></div>`, isOn ? 'K-04' : 'K-05', 720);
  $('#ttQ').oninput = e => { TT.q = e.target.value.trim(); TT.p.d = 0; eqRender(isOn); };
  if (!VIEW) $('#stRv').onchange = e => stOwn(e.target.value);
  eqRender(isOn);
}
// clients triés par nombre d'équipements dans ce mode (les plus touchés en tête)
function eqRender(isOn){
  const el = $('#stL'); if (!el) return;
  const q = TT.q.toLowerCase(), val = c => isOn ? c.n - c.offN : c.offN, col = isOn ? 'var(--green)' : 'var(--red)';
  const list = eqPool().filter(c=>val(c) > 0 && ownOk(c) && (!q || c.name.toLowerCase().includes(q))).sort((a,b)=>val(b)-val(a) || a.name.localeCompare(b.name));
  const tot = list.reduce((t,c)=>t+val(c),0);
  const row = c => `<li><span>${c.id ? cLink(c).replace('data-oc', 'data-tab="eq" data-oc') : `<span>${c.name}</span>`} ${stHtml(c.off)}${ownTag(c)}${c.packs}</span>
    <b><span style="color:${col}">${fmtN(val(c))}</span> / ${fmtN(c.n)} équip.<span class="st-bar" style="width:70px;margin:0 0 0 8px"><i style="width:${pct(val(c),c.n)}%;background:${col}"></i></span></b></li>`;
  el.innerHTML = `<h4 class="dh">${q ? 'Résultats' : ownLbl()} (${fmtN(list.length)}) · ${fmtN(tot)} équip. ${isOn ? 'connectés' : 'non connectés'}</h4><ul class="dlist">${ttSlice('d',list).map(row).join('') || li2('Aucun client')}</ul>${ttPager('d',list.length)}`;
}
function stRender(){
  const el = $('#stL'); if (!el) return;
  const q = TT.q.toLowerCase(), lbl = ownLbl();
  const list = stSort(statusPool().filter(c=>ownOk(c) && (!q || c.name.toLowerCase().includes(q))
    && (TT.status === 'off' ? c.off : TT.status === 'na' ? c.inactive : c.off || c.inactive)));
  if (TT.status === 'off') list.sort((a,b)=>(b.offDays ?? -1)-(a.offDays ?? -1));
  if (TT.status === 'na') list.sort((a,b)=>(a.last || '').localeCompare(b.last || ''));
  $$('#stW [data-client-status]').forEach(b=>{
    const selected = b.dataset.clientStatus === TT.status;
    b.classList.toggle('on', selected); b.setAttribute('aria-pressed', String(selected));
  });
  $$('#stW [data-status-blocked]').forEach(b=>b.classList.toggle('on', b.dataset.statusBlocked===TT.own));
  // client : statut, pack(s) et équipements connectés / affectés
  const eqCell = c => { if (!c.n) return '<span class="note">Aucun équipement</span>';
    const on = c.n - c.offN, ok = on === c.n;
    return `<span><b class="${ok ? 'st-result-ok' : 'st-result-off'}">${fmtN(on)}</b> / ${fmtN(c.n)} équip. conn.</span><span class="st-bar" aria-hidden="true"><i style="width:${pct(on,c.n)}%;background:${ok ? 'var(--status-ok)' : 'var(--amber)'}"></i></span>`; };
  const row = c => `<li class="client-result">
    <div class="client-result-identity">
      <div class="client-result-name">${c.id ? cLink(c) : `<span>${c.name}</span>`}${c.st}${c.rv ? '<span class="tag blue">Revendeur</span>' : ''}</div>
      <div class="client-result-meta">${ownTag(c)}${c.packs}</div>
    </div>
    <div class="client-result-summary">
      <div class="client-result-count">${eqCell(c)}</div>
      <div class="client-result-alert">${c.off ? `<span style="color:var(--red)">${c.offDays===null ? c.blk : `Bloqué depuis ${fmtN(c.offDays)} j`}</span>${c.exp ? ` <span class="note">· Échéance ${fmtD(c.exp)}</span>` : ''}${c.owner==='Tunav' && !c.rv && c.recent ? ' <span class="note">· Connexion récente</span>' : ''}` : c.inactive ? `<span style="color:var(--amber)">${c.last ? `Non actif depuis ${fmtN(daysSince(c.last))} j` : 'Jamais connecté'}</span>` : c.sig ? `<span style="color:var(--amber)">${c.sig}</span>` : '<span style="color:var(--green)">OK</span>'}</div>
    </div></li>`;
  const b = list.filter(c=>c.off).length;
  el.innerHTML = `<h4 id="stResultTitle" tabindex="-1">${q ? 'Résultats' : lbl} (${fmtN(list.length)}) · ${fmtN(b)} bloqué(s)</h4><ul class="dlist">${ttSlice('d',list).map(row).join('') || li2('Aucun client')}</ul>${ttPager('d',list.length)}`;
}
__on('click', e=>{
  if (!e.target.closest('#stW, #eqW') || e.target.closest('[data-oc]')) return;
  const m = e.target.closest('[data-eqm]'); if (m) return openEq(m.dataset.eqm);
  const pg = e.target.closest('[data-pg]'), t = e.target.closest('[data-stt]'), o = e.target.closest('[data-sto]');
  if (pg){
    const [k,i] = pg.dataset.pg.split(':'); TT.p[k] = +i; TT.render();
    if ($('#stW')) $(`#stL [data-pg="${k}:${i}"][aria-current="page"]`)?.focus();
    return;
  }
  if (t) return stOwn(t.dataset.stt);
  if (o){ stOwn(TT.own===o.dataset.sto ? '' : o.dataset.sto); $('#stL').scrollIntoView({behavior:'smooth', block:'nearest'}); }
});
$('#kStatus').onclick = () => openStatus();
$('#kEch').onclick = openExpiry;
$('#kTotal').onclick = openTotal;
__on('keydown', e=>{ if (e.key==='Escape') closeDetail(); });
__on('keydown', e=>{
  if (e.key!=='Enter' && e.key!==' ') return;
  const row=e.target.closest?.('#packBars [data-pk], #connBars [data-cb], #connBars [data-cbo]');
  if (!row || !__root.contains(row)) return;
  e.preventDefault(); row.click();
});

function renderAll(){
  $('#todayTxt').textContent = fmtD(REAL_TODAY);
  renderKpis(); renderResellers(); renderTable(); renderBell(); }
const isoC = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
{ const [from, to] = expiryRange(); expiryDates.from = from; expiryDates.to = to; }
// clients visibles : compte connecté (super admin = tout le réseau, revendeur = ses clients) puis filtre propriétaire
// propriétaire « Tunav » = clients directs + revendeurs ; un revendeur = ses clients finaux
const statusFilter = $('#fStatus');
const tunavStatuses = [...statusFilter.querySelectorAll('[value="act"], [value="na"]')];
function syncOwnerFilters(){
  const tunavSelected = !VIEW && OWNER==='Tunav';
  const typeFilter = $('#fType');
  $('#fTypeField').hidden = typeFilter.disabled = !tunavSelected;
  if (tunavSelected){
    for (const option of tunavStatuses) if (!option.parentElement) statusFilter.append(option);
  } else {
    F.type = typeFilter.value = '';
    if (tunavStatuses.some(option=>option.value===F.status)) F.status = '';
    for (const option of tunavStatuses) option.remove();
  }
  statusFilter.value = F.status;
}
const setScope = () => { CLIENTS = ALL_CLIENTS.filter(c=>(VIEW ? !c.rev && c.reseller===VIEW : true) && (!OWNER || c.reseller===OWNER));
  Object.keys(SEL).forEach(k=>SEL[k]=null); Object.keys(DP).forEach(k=>DP[k]=0); PG.page = 1; $('#modal').innerHTML = '';
  $('#fOwner').value = OWNER; syncOwnerFilters(); renderAll(); };
const setOwner = v => { OWNER = v; if (BI_ON) BI_PULSE = true; setScope(); };
const setView = v => { VIEW = v; OWNER = ''; __root.classList.toggle('as-rev', !!v);
  setScope(); };
$('#pView').onchange = e => { try { localStorage.setItem('fa-view', e.target.value); } catch (x) {} setView(e.target.value); };
$('#fOwner').innerHTML = '<option value="">Tous les propriétaires</option>' + NET.map(o=>`<option value="${o.name}">${o.name}${o.direct ? ' (direct)' : ''}</option>`).join('');
$('#fOwner').onchange = e => setOwner(e.target.value);
__on('click', e=>{ if (e.target.closest('[data-own-x]')) setOwner(''); });

/* ---------------- Contrôles ---------------- */
[['#fSearch','search','input'],['#fType','type','change'],['#fStatus','status','change'],['#fConn','conn','change']]
  .forEach(([s,k,ev])=>$(s).addEventListener(ev,e=>{F[k]=e.target.value;PG.page=1;renderTable();}));

// compte gardé d'une page à l'autre (Tableau de bord, Équipements) ; le navigateur peut restaurer un autre choix du sélecteur
{ let v = ''; try { v = localStorage.getItem('fa-view') || ''; } catch (x) {} if (![...$('#pView').options].some(o => o.value === v)) v = ''; $('#pView').value = v; setView(v); }
const entryQuery = new URLSearchParams(location.search);
if (entryQuery.get('statut') === 'off') openStatus('off');
else if (entryQuery.get('ech') === '1') openExpiry();
function showTab(){}   // la documentation est dans Documentation-Clients-v3.html
__on('click',e=>{ const g=e.target.closest('[data-go]'); if(g){ e.preventDefault(); location.href = 'Documentation-Clients-v3.html#' + g.dataset.go; }});


  if (typeof opts.after === 'function') opts.after({ setView: typeof setView === 'function' ? setView : null });
  return () => {
    __listeners.forEach(([t, f, c]) => document.removeEventListener(t, f, c));
  };
}
