import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  MoonStar,
  Eye,
  FileSpreadsheet,
  FileText,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Store,
  Users,
  Wallet
} from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input, Select } from '../../ui/Field';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import type { ClientProfile, FleetClient } from '../../../state/FleetStore';
import { ClientDrawer } from './ClientDrawer';
import { EmptyState, ErrorState, ListSkeleton } from './ClientsStates';
import {
  ACTIVITY_LABEL,
  ExpiryCell,
  ParcCell,
  PackCell,
  hasPacks,
  packShort,
  StatusCell,
  clientState,
  type ClientState,
  activityBucket,
  frDateShort,
  initials,
  isExpiring,
  isOffline,
  monthLabel,
  INACTIVITY_DAYS,
  type ActivityBucket
} from './cells';
import { ClientsBiPanel, type NetworkMetric } from './ClientsBiPanel';
import { clientGroup, inClientScope, type ClientScope } from './clientScopes';

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type QuickFilter = 'all' | 'active' | 'inactive' | 'blocked' | 'expiring' | 'accounts' | 'endClients';
type SortKey = 'name' | 'expiry' | 'parc';
type ClientKind = 'reseller' | 'linked' | 'client';
type LoadState = 'loading' | 'ready' | 'error';

type Props = {
  clients: FleetClient[];
  infos: Map<number, ClientInfo>;
  profiles: Record<number, ClientProfile>;
  asOf: Date;
  connHours: number;
  isNetwork: boolean;
  resellerName: string;
  /** Horizon de l’échéance (jours) */
  expiryWindow: number;
  canAddEdit: boolean;
  canPay: boolean;
  onAdd: (type?: FleetClient['type']) => void;
  onEdit: (c: FleetClient) => void;
  onPayment: (c: FleetClient) => void;
  onManageEquipments: (c: FleetClient) => void;
  onExportExcel: (list: FleetClient[]) => void;
  onExportPdf: (list: FleetClient[]) => void;
  /** Démo : forcer un état via ?etat=chargement|erreur|vide */
  forcedState?: 'chargement' | 'erreur' | 'vide' | null;
  /** Ouvrir directement une fiche (lien profond) */
  initialClientId?: number | null;
  header: (actions: ReactNode) => ReactNode;
};

const PAGE_SIZES = [10, 25, 50] as const;

/* ---- Filtres avancés ---- */
type ExpiryFilter = 'j15' | 'fenetre' | 'j60' | 'expire' | 'plus60';
type ActivityFilter = ActivityBucket;
const EQUIP_OPTIONS = [
  ['', 'Tous'],
  ['tous', 'Tous connectés'],
  ['horsligne', 'Au moins 1 non connecté'],
  ['noninstalle', 'Au moins 1 non installé'],
  ['aucun', 'Aucun équipement']
] as const;
const BI_EQUIP_LABEL = {
  affectes: 'Clients équipés (BI)',
  connectes: 'Au moins 1 connecté (BI)'
};
type EquipFilter = Exclude<(typeof EQUIP_OPTIONS)[number][0], ''> | keyof typeof BI_EQUIP_LABEL;
type BiListFilters = {
  type?: FleetClient['type'];
  status?: ClientState;
  month?: string;
  activity?: ActivityFilter;
  equip?: EquipFilter;
};

const expiryLabels = (windowDays: number): Record<ExpiryFilter, string> => ({
  expire: 'Expiré (avant blocage)',
  j15: 'Dans 15 jours ou moins',
  fenetre: `Dans ${windowDays} jours ou moins`,
  j60: 'Dans 60 jours ou moins',
  plus60: 'Dans plus de 60 jours'
});
function matchExpiry(i: ClientInfo, f: ExpiryFilter, windowDays: number) {
  const d = i.daysToExpiry;
  if (d == null) return false;
  if (f === 'expire') return i.active && d < 0;
  if (f === 'plus60') return d > 60;
  // Les expirés encore actifs (délai de grâce) sont inclus : ils sont à renouveler en premier.
  return isExpiring(i, f === 'j15' ? 15 : f === 'fenetre' ? windowDays : 60);
}
function matchActivity(i: ClientInfo, f: ActivityFilter, asOf: Date) {
  return activityBucket(i, asOf) === f;
}
function matchEquip(i: ClientInfo, f: EquipFilter) {
  // Les comptes revendeurs agrègent les équipements déjà comptés chez leurs clients.
  if (f === 'affectes') return i.client.type !== 'Revendeur' && i.assigned > 0;
  if (f === 'connectes') return i.client.type !== 'Revendeur' && i.connected > 0;
  if (f === 'aucun') return i.assigned === 0;
  if (f === 'tous') return i.assigned > 0 && i.connected === i.assigned;
  if (f === 'noninstalle') return i.installed < i.assigned;
  return isOffline(i);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export function ClientsRedesign({
  clients,
  infos,
  profiles,
  asOf,
  connHours,
  isNetwork,
  resellerName,
  expiryWindow,
  canAddEdit,
  canPay,
  onAdd,
  onEdit,
  onPayment,
  onManageEquipments,
  onExportExcel,
  onExportPdf,
  forcedState,
  initialClientId,
  header
}: Props) {
  /* ---- chargement (les données sont fictives : on simule un court chargement) ---- */
  const [load, setLoad] = useState<LoadState>('loading');
  const reload = () => {
    setLoad('loading');
    window.setTimeout(() => setLoad(forcedState === 'erreur' ? 'error' : 'ready'), 500);
  };
  useEffect(() => {
    if (forcedState === 'chargement') return setLoad('loading');
    const t = window.setTimeout(() => setLoad(forcedState === 'erreur' ? 'error' : 'ready'), 450);
    return () => window.clearTimeout(t);
  }, [forcedState]);

  /* ---- filtres ---- */
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<ClientScope>(isNetwork ? 'all' : 'resellers');
  const [owner, setOwner] = useState('');
  const [type, setType] = useState<'' | 'Simple' | 'Revendeur'>('');
  /** Filtres avancés */
  const [pack, setPack] = useState('');
  const [expiryF, setExpiryF] = useState<'' | ExpiryFilter>('');
  const [activity, setActivity] = useState<'' | ActivityFilter>('');
  const [equip, setEquip] = useState<'' | EquipFilter>('');
  const [moreOpen, setMoreOpen] = useState(false);
  /** Mois d’échéance choisi dans la vue BI (AAAA-MM) */
  const [expiryMonth, setExpiryMonth] = useState('');
  const [status, setStatus] = useState<'' | ClientState>('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({
    key: 'name',
    dir: 1
  });
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openId, setOpenId] = useState<number | null>(initialClientId ?? null);
  const clientListRef = useRef<HTMLElement>(null);
  const expiryOptions = expiryLabels(expiryWindow);
  const [biOn, setBiOn] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('fiq.clients.bi') === '1';
    } catch {
      return false;
    }
  });
  const toggleBi = () =>
    setBiOn((v) => {
      try {
        window.localStorage.setItem('fiq.clients.bi', v ? '0' : '1');
      } catch {
        /* stockage indisponible : on garde l'état en mémoire */
      }
      return !v;
    });

  // Raccourci « / » pour la recherche
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        document.getElementById('cli-search')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const rows = useMemo(
    () => (forcedState === 'vide' ? [] : clients).map((c) => infos.get(c.id)).filter((i): i is ClientInfo => !!i && i.exists),
    [forcedState, clients, infos]
  );
  const activeScope = isNetwork ? scope : 'resellers';
  const byReseller = activeScope === 'resellers';
  const tableSort = useMemo<typeof sort>(
    () => byReseller && sort.key === 'expiry' ? { key: 'name', dir: 1 } : sort,
    [byReseller, sort]
  );
  const scopeRows = useMemo(() => rows.filter((i) => inClientScope(i, activeScope)), [rows, activeScope]);
  const scopeTotals = useMemo(() => {
    return {
      all: rows.length,
      tunav: rows.filter((i) => inClientScope(i, 'tunav')).length,
      resellers: rows.filter((i) => inClientScope(i, 'resellers')).length
    };
  }, [rows]);

  const ownerOptions = useMemo(() => {
    return [...new Set(scopeRows.map((i) => clientGroup(i, byReseller)))].sort((a, b) => a.localeCompare(b, 'fr'));
  }, [scopeRows, byReseller]);
  const effectiveOwner = ownerOptions.includes(owner) ? owner : '';
  const packOptions = useMemo(() => {
    const m = new Map<number, string>();
    scopeRows.filter(hasPacks).forEach((i) => i.packs.forEach((p) => m.set(p.packId, p.name)));
    return Array.from(m.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [scopeRows]);

  /** Base : recherche + type / propriétaire / revendeur + Pack + Dernière connexion.
   *  Statut, Échéance et Équipements sont appliqués ensuite (ce sont aussi les indicateurs). */
  const base = useMemo(() => {
    const q = norm(query.trim());
    return scopeRows.filter((i) => {
      const c = i.client;
      if (effectiveOwner && clientGroup(i, byReseller) !== effectiveOwner) return false;
      if (activity && !matchActivity(i, activity, asOf)) return false;
      if (!q) return true;
      return [c.name, c.email, c.tel, i.owner, c.city ?? ''].some((v) => norm(v ?? '').includes(q));
    });
  }, [scopeRows, query, effectiveOwner, byReseller, activity, asOf]);
  const typeRows = useMemo(() => type ? base.filter((i) => i.client.type === type) : base, [base, type]);

  /** Les cartes et la liste partagent les mêmes critères. */
  type Dim = 'status' | 'expiry' | 'equip';
  const passDims = (i: ClientInfo, skip?: Dim) => {
    if (skip !== 'status' && status && clientState(i, asOf) !== status) return false;
    if (skip !== 'expiry') {
      if (expiryF && !matchExpiry(i, expiryF, expiryWindow)) return false;
      if (expiryMonth && (!i.active || !(i.client.expiry ?? '').startsWith(expiryMonth))) return false;
    }
    if (skip !== 'equip' && equip && !matchEquip(i, equip)) return false;
    if (pack) {
      if (!hasPacks(i)) return false;
      if (pack === 'with' && !i.packs.length) return false;
      if (pack === 'without' && i.packs.length) return false;
      if (pack !== 'with' && pack !== 'without' && !i.packs.some((p) => String(p.packId) === pack)) return false;
    }
    return true;
  };

  /** Chaque indicateur compte avec tous les autres filtres, sauf le sien (sinon il afficherait 0 dès qu’on en choisit un autre) */
  const counts = useMemo(
    () => ({
      all: base.length,
      active: typeRows.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'active').length,
      inactive: typeRows.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'inactive').length,
      blocked: typeRows.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'blocked').length,
      expiring: typeRows.filter((i) => passDims(i, 'expiry') && isExpiring(i, expiryWindow)).length,
      accounts: base.filter((i) => i.client.type === 'Revendeur' && passDims(i)).length,
      endClients: base.filter((i) => i.client.type === 'Simple' && passDims(i)).length
    }),
    [base, typeRows, status, expiryF, expiryMonth, equip, pack, expiryWindow, asOf] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const filtered = useMemo(() => {
    const list = typeRows.filter((i) => passDims(i));
    const val = (i: ClientInfo): number | string =>
      tableSort.key === 'name'
        ? norm(i.client.name)
        : tableSort.key === 'expiry'
          ? (i.daysToExpiry ?? Number.MAX_SAFE_INTEGER)
          : i.assigned
            ? i.connected / i.assigned
            : 2;
    // Réseau d’un revendeur : le compte revendeur reste en tête de liste
    const pinned = (i: ClientInfo) =>
      byReseller && effectiveOwner && i.client.name === effectiveOwner && i.client.type === 'Revendeur' ? 0 : 1;
    return [...list].sort((a, b) => {
      const pa = pinned(a);
      const pb = pinned(b);
      if (pa !== pb) return pa - pb;
      const va = val(a);
      const vb = val(b);
      return (va < vb ? -1 : va > vb ? 1 : 0) * tableSort.dir;
    });
  }, [typeRows, status, expiryF, expiryMonth, equip, pack, expiryWindow, tableSort, byReseller, effectiveOwner, asOf]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setPage(1), [activeScope, query, effectiveOwner, type, status, pack, expiryF, expiryMonth, activity, equip, pageSize]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages);
  const pageRows = filtered.slice((cur - 1) * pageSize, cur * pageSize).map((i) => {
    const kind: ClientKind = i.client.type === 'Revendeur' ? 'reseller' : i.client.reseller && !hasPacks(i) ? 'linked' : 'client';
    return { i, kind, indented: kind === 'linked' && byReseller && Boolean(effectiveOwner) };
  });

  /** Au moins un filtre ou une recherche actif : affiche le nombre de résultats et le bouton Réinitialiser */
  const anyFilter = !!(query || type || effectiveOwner || status || pack || expiryF || expiryMonth || activity || equip);
  const resetAll = () => {
    setQuery('');
    setOwner('');
    setType('');
    setPack('');
    setExpiryF('');
    setExpiryMonth('');
    setActivity('');
    setEquip('');
    setStatus('');
  };
  const changeScope = (next: ClientScope) => {
    if (next === activeScope) return;
    resetAll();
    setScope(next);
    setFiltersOpen(false);
    setMoreOpen(false);
  };

  const openBiList = (ownerName: string, filters: BiListFilters) => {
    resetAll();
    if (isNetwork && activeScope !== 'tunav') setOwner(ownerName);
    setPage(1);
    setFiltersOpen(true);
    setMoreOpen(Boolean(filters.month || filters.activity || filters.equip));
    if (filters.type) setType(filters.type);
    if (filters.status) setStatus(filters.status);
    if (filters.month) setExpiryMonth(filters.month);
    if (filters.activity) setActivity(filters.activity);
    if (filters.equip) setEquip(filters.equip);

    requestAnimationFrame(() => {
      const list = clientListRef.current;
      list?.focus({ preventScroll: true });
      list?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  };

  const openNetworkMetric = (ownerName: string, metric: NetworkMetric) => {
    switch (metric) {
      case 'assigned': return openBiList(ownerName, { equip: 'affectes' });
      case 'connected': return openBiList(ownerName, { equip: 'connectes' });
      case 'offline': return openBiList(ownerName, { equip: 'horsligne', type: 'Simple' });
      case 'blocked': return openBiList(ownerName, { status: 'blocked' });
      case 'clients': return openBiList(ownerName, {});
    }
  };
  const biOwner = effectiveOwner;
  const advancedCount = [pack, expiryF || expiryMonth, activity, equip].filter(Boolean).length;

  /** Indicateurs : sélection et clic = lecture / écriture des mêmes filtres que les menus */
  const cardSelected: Record<QuickFilter, boolean> = {
    all: !type && !status && !expiryF && !expiryMonth && !equip && !pack && !activity,
    active: status === 'active',
    inactive: status === 'inactive',
    blocked: status === 'blocked',
    expiring: expiryF === 'fenetre',
    accounts: type === 'Revendeur',
    endClients: type === 'Simple'
  };
  const selectCard = (k: QuickFilter) => {
    if (k === 'all') {
      setStatus('');
      setExpiryF('');
      setExpiryMonth('');
      setEquip('');
      setType('');
      setPack('');
      setActivity('');
    } else if (k === 'active' || k === 'inactive' || k === 'blocked') setStatus(status === k ? '' : k);
    else if (k === 'accounts' || k === 'endClients') {
      const next = k === 'accounts' ? 'Revendeur' : 'Simple';
      setType(type === next ? '' : next);
    } else if (k === 'expiring') {
      setExpiryMonth('');
      setExpiryF(expiryF === 'fenetre' ? '' : 'fenetre');
      setMoreOpen(true);
    }
  };

  const openInfo = openId != null ? (infos.get(openId) ?? null) : null;
  const subClients = useMemo(
    () =>
      openInfo?.client.type === 'Revendeur'
        ? rows.filter((i) => i.client.type !== 'Revendeur' && i.client.reseller === openInfo.client.name)
        : [],
    [openInfo, rows]
  );

  /** Nombre de clients de chaque revendeur */
  const subCount = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((i) => {
      if (i.client.type !== 'Revendeur' && i.client.reseller) m.set(i.client.reseller, (m.get(i.client.reseller) ?? 0) + 1);
    });
    return m;
  }, [rows]);
  /** Clic sur « N clients » : affiche le réseau du revendeur (lui + ses clients) */
  const showNetwork = (name: string) => {
    resetAll();
    setScope('resellers');
    setOwner(name);
  };

  /** Colonne Pack / Clients : inutile quand on ne regarde que les clients d’un revendeur (pas de pack, pas de sous-clients) */
  const showContextCol = activeScope === 'tunav' || (isNetwork && (byReseller ? type !== 'Simple' : !effectiveOwner || effectiveOwner === 'Tunav (direct)'));

  const toggleSort = (key: SortKey) => setSort({ key, dir: tableSort.key === key && tableSort.dir === 1 ? -1 : 1 });
  const addType = isNetwork && byReseller ? 'Revendeur' : 'Simple';
  const addLabel = addType === 'Revendeur' ? 'Ajouter un revendeur' : 'Ajouter un client';

  const headerActions = (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={biOn}
        onClick={toggleBi}
        title="Afficher / masquer la vue BI"
        className={`inline-flex h-control items-center gap-2 rounded-pill border px-2.5 text-button-sm ${FOCUS} ${TRANSITION} ${
          biOn ? 'border-primary bg-primary-50 text-primary' : 'border-border-strong bg-surface text-text'
        }`}
      >
        BI
        <span className={`relative h-4 w-7 rounded-pill ${TRANSITION} ${biOn ? 'bg-primary' : 'bg-border-strong'}`} aria-hidden="true">
          <span
            className={`absolute top-0.5 h-3 w-3 rounded-full bg-surface transition-all duration-fast ${biOn ? 'left-3.5' : 'left-0.5'}`}
          />
        </span>
      </button>
      <Button variant="secondary" onClick={() => onExportExcel(filtered.map((i) => i.client))} disabled={load !== 'ready'}>
        <FileSpreadsheet size={16} aria-hidden="true" /> Excel
      </Button>
      <Button variant="secondary" onClick={() => onExportPdf(filtered.map((i) => i.client))} disabled={load !== 'ready'}>
        <FileText size={16} aria-hidden="true" /> PDF
      </Button>
      {canAddEdit && (
        <Button variant="primary" onClick={() => onAdd(addType)}>
          <Plus size={16} aria-hidden="true" /> {addLabel}
        </Button>
      )}
    </>
  );

  const scopeLabel = byReseller
    ? effectiveOwner || (!isNetwork ? resellerName : 'Tous les réseaux revendeurs')
    : effectiveOwner || (activeScope === 'tunav' ? 'Clients directs Tunav' : 'Tout le portefeuille');
  const quickOrder = byReseller && isNetwork ? RESELLER_KPIS : GENERAL_KPIS;
  const totalLabel = activeScope === 'tunav' ? 'Clients directs' : 'Tous les clients';

  return (
    <div
      className="font-sans"
      style={{
        ['--fiq-text-font' as string]: 'Poppins, system-ui, -apple-system, "Segoe UI", Arial, sans-serif'
      }}
    >
      {header(headerActions)}
      <div className="w-full min-w-0 max-w-full space-y-5 px-4 pb-24 pt-5 md:px-8">
        {isNetwork && (
          <section aria-labelledby="client-scope-title" className={`grid gap-4 rounded-card border border-border bg-surface p-3 shadow-card sm:p-4 ${byReseller ? 'lg:grid-cols-2' : ''}`}>
            <div className="min-w-0">
              <h2 id="client-scope-title" className="mb-2 text-overline uppercase text-text-muted">Vue clients</h2>
              <div role="group" aria-labelledby="client-scope-title" className="grid grid-cols-3 gap-1 rounded-control bg-surface-muted p-1 sm:max-w-lg">
                {CLIENT_SCOPES.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeScope === id}
                    onClick={() => changeScope(id)}
                    className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-control border px-1 py-2 text-small font-medium sm:flex-row sm:gap-2 sm:px-3 ${FOCUS} ${TRANSITION} ${
                      activeScope === id ? 'border-primary-200 bg-surface text-primary shadow-card' : 'border-transparent text-text-muted hover:bg-surface'
                    }`}
                  >
                    <Icon size={15} className="hidden shrink-0 sm:block" aria-hidden="true" />
                    <span>{label}</span>
                    {load === 'ready' && <span className="font-mono text-mention">{scopeTotals[id].toLocaleString('fr-FR')}</span>}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-small text-text-muted">{SCOPE_DESCRIPTION[activeScope]}</p>
            </div>
            {byReseller && (
              <div className="min-w-0 border-t border-border pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                <h3 id="client-reseller-title" className="mb-2 text-overline uppercase text-text-muted">Filtrer par revendeur</h3>
                <div role="group" aria-labelledby="client-reseller-title" className="flex flex-wrap gap-2">
                  {['', ...ownerOptions].map((name) => {
                    const selected = effectiveOwner === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setOwner(name)}
                        className={`inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-pill border px-3 py-1.5 text-left text-small font-medium ${FOCUS} ${TRANSITION} ${
                          selected ? 'border-primary bg-primary-50 text-primary' : 'border-border-strong text-text hover:border-accent hover:bg-surface-muted'
                        }`}
                      >
                        {selected && <Check size={14} className="shrink-0" aria-hidden="true" />}
                        <span className="[overflow-wrap:anywhere]">{name || 'Tous les revendeurs'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}
        {/* ---------------- Indicateurs = filtres rapides ---------------- */}
        <section aria-label="Indicateurs et filtres rapides">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-mention text-text-muted">
              Périmètre : <span className="font-semibold text-text">{scopeLabel}</span>
              {query && <> · recherche « {query} »</>}
            </p>
            <p className="text-mention text-text-muted max-sm:hidden">Cliquez sur un indicateur pour filtrer la liste</p>
          </div>
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 xl:grid-cols-5"
            role="group"
            aria-label="Filtres rapides"
          >
            {quickOrder.map((k) => (
              <KpiFilter
                key={k}
                id={k}
                selected={cardSelected[k]}
                loading={load === 'loading'}
                count={counts[k]}
                onSelect={() => selectCard(k)}
                expiryWindow={expiryWindow}
                label={k === 'all' ? totalLabel : undefined}
              />
            ))}
          </div>
        </section>

        {/* ---------------- Vue BI (répartition par propriétaire) ---------------- */}
        {biOn && load === 'ready' && scopeRows.length > 0 && (
          <ClientsBiPanel
            key={activeScope}
            rows={scopeRows}
            owner={biOwner}
            byReseller={byReseller}
            singleNetwork={!isNetwork || activeScope === 'tunav'}
            onMetric={openNetworkMetric}
            onStatusOwner={(ownerName, selectedStatus) => openBiList(ownerName, { status: selectedStatus })}
            asOf={asOf}
            onActivity={(bucket) => openBiList(biOwner, { activity: bucket })}
            onMonth={(month) => openBiList(biOwner, { month })}
            onEquipmentClient={activeScope === 'tunav' ? setOpenId : undefined}
          />
        )}

        {/* ---------------- Liste ---------------- */}
        <section
          ref={clientListRef}
          id="clients-list"
          aria-labelledby="clients-list-title"
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 overflow-hidden rounded-card border border-border bg-surface shadow-card"
        >
          <h2 id="clients-list-title" className="sr-only">
            Liste des clients
          </h2>

          {/* Barre de recherche / filtres */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border p-3 md:p-4">
            <div className="relative min-w-[240px] flex-1 basis-64">
              <Search
                size={16}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <Input
                id="cli-search"
                type="search"
                aria-label="Rechercher un client"
                placeholder="Rechercher : nom, e-mail, téléphone, ville…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-8 pr-10"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-surface-muted px-1.5 text-mention text-text-muted max-md:hidden">
                /
              </kbd>
            </div>
            <div id="cli-filters" className={`flex w-full flex-wrap gap-2 md:flex md:w-auto ${filtersOpen ? 'flex' : 'max-md:hidden'}`}>
              {isNetwork && activeScope !== 'tunav' && (
                <Select id="cli-type" aria-label="Type de client" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="md:w-44">
                  <option value="">Tous les types</option>
                  <option value="Simple">Clients finaux</option>
                  <option value="Revendeur">Comptes revendeurs</option>
                </Select>
              )}
              {activeScope === 'all' && (
                <Select
                  id="cli-owner"
                  aria-label="Revendeur"
                  value={effectiveOwner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="md:w-52"
                >
                  <option value="">Tunav et revendeurs</option>
                  {ownerOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              )}
              <Select
                id="cli-status"
                aria-label="Statut"
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                className={`md:w-44 ${status ? 'border-primary' : ''}`}
              >
                <option value="">Tous les statuts</option>
                <option value="active">Actifs</option>
                <option value="inactive">Non actifs</option>
                <option value="blocked">Bloqués</option>
              </Select>
            </div>
            {/* Filtres : icône seule ; le badge donne le nombre de résultats quand un filtre est actif */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={anyFilter ? `Filtres · ${filtered.length} résultat${filtered.length > 1 ? 's' : ''}` : 'Filtres'}
                title="Filtres"
                aria-expanded={moreOpen || filtersOpen}
                aria-controls="cli-more"
                onClick={() => {
                  const next = !(moreOpen || filtersOpen);
                  setMoreOpen(next);
                  setFiltersOpen(next);
                }}
                className={`relative grid h-control w-control place-items-center rounded-control border ${FOCUS} ${TRANSITION} ${
                  moreOpen || advancedCount > 0
                    ? 'border-primary bg-primary-50 text-primary'
                    : 'border-border-strong bg-surface text-text hover:border-accent hover:text-primary'
                }`}
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
                {anyFilter && load === 'ready' && (
                  <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-pill bg-primary px-1.5 font-mono text-[11px] leading-none text-text-inverse shadow-card">
                    {filtered.length > 999 ? '999+' : filtered.length}
                  </span>
                )}
              </button>
              {anyFilter && (
                <button
                  type="button"
                  aria-label="Réinitialiser les filtres"
                  title="Réinitialiser les filtres"
                  onClick={resetAll}
                  className={`grid h-control w-control place-items-center rounded-control border border-border-strong bg-surface text-text-muted ${FOCUS} ${TRANSITION} hover:border-accent hover:text-primary`}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="sr-only" aria-live="polite">
              {anyFilter ? `${filtered.length} résultat${filtered.length > 1 ? 's' : ''}` : ''}
            </p>
          </div>

          {/* Filtres avancés */}
          {(moreOpen || advancedCount > 0) && (
            <div
              id="cli-more"
              className={`grid grid-cols-1 gap-3 border-b border-border bg-surface-muted/40 p-3 sm:grid-cols-2 md:p-4 lg:grid-cols-4 ${filtersOpen ? '' : 'max-md:hidden'}`}
            >
              {!byReseller && (
                <MoreFilter id="cli-pack" label="Pack" value={pack} onChange={setPack}>
                  <option value="">Tous les packs</option>
                  <option value="with">Avec pack</option>
                  <option value="without">Sans pack</option>
                  {packOptions.map(([id, name]) => <option key={id} value={String(id)}>{name}</option>)}
                </MoreFilter>
              )}
              <MoreFilter
                id="cli-expiry"
                label="Échéance"
                value={expiryMonth ? `m:${expiryMonth}` : expiryF}
                onChange={(v) => {
                  setExpiryMonth(v.startsWith('m:') ? v.slice(2) : '');
                  setExpiryF(v.startsWith('m:') ? '' : (v as typeof expiryF));
                }}
              >
                <option value="">Toutes les échéances</option>
                {expiryMonth && <option value={`m:${expiryMonth}`}>À renouveler en {monthLabel(expiryMonth)}</option>}
                {(Object.keys(expiryOptions) as ExpiryFilter[]).map((k) => (
                  <option key={k} value={k}>
                    {expiryOptions[k]}
                  </option>
                ))}
              </MoreFilter>
              <MoreFilter id="cli-activity" label="Dernière connexion" value={activity} onChange={(v) => setActivity(v as typeof activity)}>
                <option value="">Toutes</option>
                {(Object.keys(ACTIVITY_LABEL) as ActivityFilter[]).map((k) => (
                  <option key={k} value={k}>
                    {ACTIVITY_LABEL[k]}
                  </option>
                ))}
              </MoreFilter>
              <MoreFilter id="cli-equip" label="Équipements" value={equip} onChange={(v) => setEquip(v as typeof equip)}>
                {EQUIP_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                {(equip === 'affectes' || equip === 'connectes') && <option value={equip} hidden>{BI_EQUIP_LABEL[equip]}</option>}
              </MoreFilter>
            </div>
          )}

          {/* Contenu */}
          {load === 'loading' ? (
            <ListSkeleton rows={Math.min(pageSize, 8)} />
          ) : load === 'error' ? (
            <ErrorState onRetry={reload} />
          ) : rows.length === 0 ? (
            <EmptyState
              title="Aucun client pour le moment"
              text="Ajoutez votre premier client pour commencer à suivre ses équipements et son abonnement."
              action={
                canAddEdit
                  ? {
                      label: addLabel,
                      icon: Plus,
                      onClick: () => onAdd(addType),
                      primary: true
                    }
                  : undefined
              }
            />
          ) : scopeRows.length === 0 ? (
            <EmptyState title="Aucun client dans cette vue" text={SCOPE_DESCRIPTION[activeScope]} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="Aucun client ne correspond"
              text={query ? `Aucun résultat pour « ${query} » avec les filtres actuels.` : 'Aucun client avec les filtres actuels.'}
              action={{
                label: 'Réinitialiser les filtres',
                icon: RotateCcw,
                onClick: resetAll
              }}
            />
          ) : (
            <>
              {/* Tableau (≥ md) */}
              <div className="overflow-x-auto max-md:hidden">
                <table className="w-full text-small">
                  <thead>
                    <tr className="bg-surface-muted text-left">
                      <SortTh label="Client" k="name" sort={tableSort} onSort={toggleSort} />
                      <th className={`${TH} max-2xl:hidden`}>{activeScope === 'all' ? 'Revendeur' : 'Réseau'}</th>
                      {showContextCol && (
                        <th className={`${TH} ${type === 'Revendeur' ? '' : 'max-xl:hidden'}`}>
                          {byReseller || type === 'Revendeur' ? (
                            <>
                              <span className="max-xl:hidden">Nb de clients</span>
                              <span className="xl:hidden">Clients</span>
                            </>
                          ) : activeScope === 'tunav' || type === 'Simple' ? (
                            'Packs'
                          ) : (
                            'Pack / Clients'
                          )}
                        </th>
                      )}
                      <SortTh
                        label={
                          <>
                            <span className="max-2xl:hidden">Équipements connectés</span>
                            <span className="2xl:hidden">Équip. connectés</span>
                          </>
                        }
                        k="parc"
                        sort={tableSort}
                        onSort={toggleSort}
                      />
                      {!byReseller && <SortTh label="Échéance" k="expiry" sort={tableSort} onSort={toggleSort} />}
                      <th className={TH}>Statut</th>
                      <th className={`${TH} max-2xl:hidden`}>Dernière connexion</th>
                      <th className={`${TH} text-right`}>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map(({ i, kind, indented }) => (
                      <tr
                        key={i.client.id}
                        onClick={() => setOpenId(i.client.id)}
                        className={`h-row cursor-pointer border-b border-border last:border-0 ${TRANSITION} hover:bg-primary-50 ${
                          openId === i.client.id ? 'bg-primary-100/60' : kind === 'reseller' ? 'bg-primary-50/60' : ''
                        }`}
                      >
                        <td className={`relative px-2 py-2 xl:px-3 ${kind === 'reseller' ? 'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary' : ''}`}>
                          <div className={`relative flex items-center gap-2.5 ${indented ? 'ml-4' : ''}`}>
                            {indented && <CornerDownRight size={13} className="absolute -left-4 top-1 text-text-muted" aria-hidden="true" />}
                            <span
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-mention font-semibold text-primary max-xl:hidden ${kind === 'reseller' ? 'bg-primary-100' : 'bg-primary-50'}`}
                              aria-hidden="true"
                            >
                              {initials(i.client.name)}
                            </span>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenId(i.client.id);
                                }}
                                className={`block max-w-[120px] truncate text-left font-semibold xl:max-w-[160px] 2xl:max-w-[240px] text-text hover:text-primary ${FOCUS} rounded-control`}
                              >
                                {i.client.name}
                              </button>
                              <div className="mt-0.5 flex max-w-[120px] flex-wrap items-center gap-x-1.5 gap-y-0.5 text-mention text-text-muted xl:max-w-[160px] 2xl:max-w-[240px]">
                                <ClientRelationship kind={kind} network={i.client.reseller} />
                                {kind === 'client' && <span className="2xl:hidden">· {clientGroup(i, byReseller)}</span>}
                                {kind === 'reseller' && type !== 'Revendeur' && (
                                  <span className="xl:hidden">· {(subCount.get(i.client.name) ?? 0).toLocaleString('fr-FR')} clients</span>
                                )}
                                {hasPacks(i) && i.packs.length > 0 && (
                                  <span className="truncate xl:hidden">· {i.packs.map((p) => packShort(p.name)).join(' + ')}</span>
                                )}
                                {i.client.email && <span className="min-w-0 flex-1 truncate max-2xl:hidden" title={i.client.email}>· {i.client.email}</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-text max-2xl:hidden">{clientGroup(i, byReseller)}</td>
                        {showContextCol && (
                          <td
                            className={`max-w-[130px] whitespace-nowrap px-2 py-2 xl:px-3 2xl:max-w-[160px] ${type === 'Revendeur' ? '' : 'max-xl:hidden'}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* Colonne contextuelle : nombre de clients pour un revendeur, pack pour un client final */}
                            {i.client.type === 'Revendeur' ? (
                              <button
                                type="button"
                                onClick={() => showNetwork(i.client.name)}
                                title={`Afficher le réseau de ${i.client.name}`}
                                className={`inline-flex items-center gap-1 rounded-control px-1 font-medium text-primary hover:underline ${FOCUS}`}
                              >
                                <Users size={14} aria-hidden="true" />
                                {(subCount.get(i.client.name) ?? 0).toLocaleString('fr-FR')}
                                <span className="max-xl:sr-only">clients</span>
                              </button>
                            ) : (
                              byReseller ? <span className="text-text-muted">—</span> : <PackCell info={i} />
                            )}
                          </td>
                        )}
                        <td className="px-2 py-2 xl:px-3">
                          <ParcCell info={i} />
                        </td>
                        {!byReseller && (
                          <td className="px-2 py-2 xl:px-3">
                            <ExpiryCell info={i} windowDays={expiryWindow} />
                          </td>
                        )}
                        <td className="px-2 py-2 xl:px-3">
                          <StatusCell info={i} asOf={asOf} />
                        </td>
                        <td className="px-2 py-2 xl:px-3 text-text-muted max-2xl:hidden">
                          {i.lastLogin ? frDateShort(i.lastLogin, asOf) : 'Jamais'}
                        </td>
                        <td className="px-2 py-2 xl:px-3">
                          <div className="flex justify-end gap-1 xl:gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <Button
                              size="compact"
                              variant="neutral"
                              onClick={() => setOpenId(i.client.id)}
                              aria-label={`Voir la fiche de ${i.client.name}`}
                              title="Voir la fiche"
                            >
                              <Eye size={14} aria-hidden="true" /> <span className="sr-only">Voir</span>
                            </Button>
                            {canAddEdit && (
                              <Button
                                size="compact"
                                variant="neutral"
                                onClick={() => onEdit(i.client)}
                                aria-label={`Modifier ${i.client.name}`}
                                title="Modifier"
                              >
                                <Pencil size={14} aria-hidden="true" /> <span className="sr-only">Modifier</span>
                              </Button>
                            )}
                            {canPay && (
                              <Button
                                size="compact"
                                variant="neutral"
                                onClick={() => onPayment(i.client)}
                                aria-label={`Paiement ${i.client.name}`}
                                title="Paiement / blocage"
                              >
                                <Wallet size={14} aria-hidden="true" /> <span className="sr-only">Paiement</span>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cartes (< md) */}
              <ul className="divide-y divide-border md:hidden">
                {pageRows.map(({ i, kind, indented }) => (
                  <li key={i.client.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(i.client.id)}
                      className={`relative flex w-full flex-col gap-2 p-4 text-left ${FOCUS} ${TRANSITION} active:bg-primary-50 ${
                        kind === 'reseller' ? 'bg-primary-50/60 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary' : indented ? 'pl-8' : ''
                      }`}
                    >
                      {indented && <CornerDownRight size={13} className="absolute left-4 top-[18px] text-text-muted" aria-hidden="true" />}
                      <div className="flex w-full items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-text">{i.client.name}</p>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-mention text-text-muted">
                            <ClientRelationship kind={kind} network={i.client.reseller} />
                            {kind === 'reseller' && <span>· {(subCount.get(i.client.name) ?? 0).toLocaleString('fr-FR')} clients</span>}
                            {kind === 'client' && <span>· {clientGroup(i, byReseller)}</span>}
                          </span>
                          {hasPacks(i) && <div className="mt-1"><PackCell info={i} /></div>}
                        </div>
                        <StatusCell info={i} asOf={asOf} />
                      </div>
                      <div className="flex w-full items-end justify-between gap-3">
                        <ParcCell info={i} compact />
                        {!byReseller && <ExpiryCell info={i} windowDays={expiryWindow} />}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>

              <Pagination total={filtered.length} page={cur} pages={pages} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />
            </>
          )}
        </section>
      </div>

      <ClientDrawer
        info={openInfo}
        profile={openInfo ? profiles[openInfo.client.id] : undefined}
        subClients={subClients}
        asOf={asOf}
        connHours={connHours}
        expiryWindow={expiryWindow}
        canAddEdit={canAddEdit}
        canPay={canPay}
        onClose={() => setOpenId(null)}
        onOpenClient={(id) => setOpenId(id)}
        onEdit={onEdit}
        onPayment={onPayment}
        onManageEquipments={onManageEquipments}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sous-composants                                                    */
/* ------------------------------------------------------------------ */

const TH = 'h-row-head px-2 xl:px-3 text-overline uppercase text-text-muted border-b border-border-strong whitespace-nowrap font-semibold';

const CLIENT_SCOPES = [
  { id: 'all', label: 'Tous', icon: Users },
  { id: 'resellers', label: 'Revendeurs', icon: Store },
  { id: 'tunav', label: 'Tunav', icon: Building2 }
] as const;

const SCOPE_DESCRIPTION: Record<ClientScope, string> = {
  all: 'Clients directs, comptes revendeurs et clients de leurs réseaux.',
  resellers: 'Comptes revendeurs et clients rattachés à un réseau.',
  tunav: 'Clients directs Tunav, échéances et suivi des équipements.'
};

const GENERAL_KPIS: QuickFilter[] = ['all', 'active', 'inactive', 'blocked', 'expiring'];
const RESELLER_KPIS: QuickFilter[] = ['accounts', 'endClients', 'active', 'inactive', 'blocked'];

const QUICK_LABEL: Record<QuickFilter, (w: number) => string> = {
  all: () => 'Tous les clients',
  active: () => 'Actifs',
  inactive: () => 'Non actifs',
  blocked: () => 'Bloqués',
  expiring: (w) => `Échéance ≤ ${w} j`,
  accounts: () => 'Revendeurs',
  endClients: () => 'Clients rattachés'
};

const QUICK_META: Record<QuickFilter, { icon: typeof Users; hint: (w: number) => string; tone: string }> = {
  all: {
    icon: Users,
    hint: () => 'dans le périmètre',
    tone: 'text-primary bg-primary-50'
  },
  active: {
    icon: BadgeCheck,
    hint: () => `connexion ≤ ${INACTIVITY_DAYS} j`,
    tone: 'text-success-700 bg-success-50'
  },
  inactive: {
    icon: MoonStar,
    hint: () => `aucune connexion > ${INACTIVITY_DAYS} j`,
    tone: 'text-warning-700 bg-warning-50'
  },
  blocked: {
    icon: Lock,
    hint: () => 'accès suspendu',
    tone: 'text-danger-700 bg-danger-50'
  },
  expiring: {
    icon: CalendarClock,
    hint: () => 'à renouveler',
    tone: 'text-warning-700 bg-warning-50'
  },
  accounts: {
    icon: Store,
    hint: () => 'comptes revendeurs',
    tone: 'text-primary bg-primary-50'
  },
  endClients: {
    icon: Users,
    hint: () => 'clients finaux des réseaux',
    tone: 'text-primary bg-primary-50'
  }
};

function ClientRelationship({ kind, network }: { kind: ClientKind; network: string }) {
  if (kind === 'reseller') {
    return (
      <span className="inline-flex items-center gap-1 rounded-pill border border-primary-200 bg-surface px-1.5 py-0.5 font-medium leading-none text-primary">
        <Store size={12} aria-hidden="true" /> Revendeur
      </span>
    );
  }
  return <span className="min-w-0 break-words">{kind === 'linked' ? `Client de ${network}` : 'Client final'}</span>;
}

function KpiFilter({
  id,
  selected,
  count,
  loading,
  onSelect,
  expiryWindow,
  label
}: {
  id: QuickFilter;
  selected: boolean;
  count: number;
  loading: boolean;
  onSelect: () => void;
  expiryWindow: number;
  label?: string;
}) {
  const m = QUICK_META[id];
  const Icon = m.icon;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      disabled={loading}
      className={`group flex min-w-0 shrink-0 flex-col gap-1 rounded-card border bg-surface p-3 text-left shadow-card max-sm:w-[150px] ${FOCUS} ${TRANSITION} ${
        selected ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-accent'
      }`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`min-w-0 text-small font-medium leading-snug ${selected ? 'text-primary' : 'text-text'}`}>
          {label ?? QUICK_LABEL[id](expiryWindow)}
        </span>
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-control ${m.tone}`} aria-hidden="true">
          <Icon size={15} />
        </span>
      </span>
      {loading ? (
        <span className="h-7 w-14 animate-pulse rounded bg-surface-muted" aria-hidden="true" />
      ) : (
        <span className="font-mono text-[22px] font-semibold leading-tight text-text sm:text-[26px]">{count.toLocaleString('fr-FR')}</span>
      )}
      <span className="truncate text-mention text-text-muted max-sm:hidden">{m.hint(expiryWindow)}</span>
    </button>
  );
}

function SortTh({
  label,
  k,
  sort,
  onSort
}: {
  label: ReactNode;
  k: SortKey;
  sort: { key: SortKey; dir: 1 | -1 };
  onSort: (k: SortKey) => void;
}) {
  const active = sort.key === k;
  const Icon = !active ? ArrowUpDown : sort.dir === 1 ? ArrowUp : ArrowDown;
  return (
    <th className={TH} aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button
        type="button"
        onClick={() => onSort(k)}
        className={`inline-flex items-center gap-1 uppercase ${FOCUS} rounded-control hover:text-text ${active ? 'text-text' : ''}`}
      >
        {label}
        <Icon size={12} aria-hidden="true" />
      </button>
    </th>
  );
}

function Pagination({
  total,
  page,
  pages,
  pageSize,
  onPage,
  onPageSize
}: {
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
}) {
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-2.5 md:px-4">
      <div className="flex items-center gap-2 text-mention text-text-muted">
        <label htmlFor="cli-page-size">Afficher</label>
        <select
          id="cli-page-size"
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
          className={`h-control-sm rounded-control border border-border-strong bg-surface px-1.5 text-mention text-text ${FOCUS}`}
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <span>
          {from}–{to} sur {total.toLocaleString('fr-FR')}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <Button size="icon-sm" variant="neutral" aria-label="Page précédente" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <span className="min-w-[64px] text-center text-mention text-text">
          {page} / {pages}
        </span>
        <Button size="icon-sm" variant="neutral" aria-label="Page suivante" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function MoreFilter({
  id,
  label,
  value,
  onChange,
  children
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-mention text-text-muted">
        {label}
      </label>
      <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={value ? 'border-primary' : ''}>
        {children}
      </Select>
    </div>
  );
}
