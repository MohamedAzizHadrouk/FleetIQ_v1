import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BadgeCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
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
  Users,
  WifiOff,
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

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type QuickFilter = 'all' | 'active' | 'inactive' | 'blocked' | 'expiring' | 'offline';
type SortKey = 'name' | 'expiry' | 'parc';
type LoadState = 'loading' | 'ready' | 'error';

type Props = {
  clients: FleetClient[];
  infos: Map<number, ClientInfo>;
  profiles: Record<number, ClientProfile>;
  asOf: Date;
  connHours: number;
  /** Horizon de l’échéance (jours) */
  expiryWindow: number;
  canAddEdit: boolean;
  canPay: boolean;
  onAdd: () => void;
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
type EquipFilter = 'affectes' | 'connectes' | 'tous' | 'horsligne' | 'jamais' | 'aucun';
type BiListFilters = {
  status?: ClientState;
  expiry?: ExpiryFilter;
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
const EQUIP_LABEL: Record<EquipFilter, string> = {
  affectes: 'Au moins un équipement affecté',
  connectes: 'Au moins un équipement connecté',
  tous: 'Tous connectés',
  horsligne: 'Au moins un hors ligne',
  jamais: 'Au moins un jamais connecté',
  aucun: 'Sans équipement'
};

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
  if (f === 'jamais') return i.neverConnected > 0;
  return i.assigned > 0 && i.connected < i.assigned;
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
  const [owner, setOwner] = useState('');
  const [type, setType] = useState<'' | 'Simple' | 'Revendeur'>('');
  /** Filtre en cascade : visible quand Type = Revendeurs → réseau d’un revendeur (lui + ses clients) */
  const [reseller, setReseller] = useState('');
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

  const ownerOptions = useMemo(() => {
    const set = Array.from(new Set(rows.map((i) => i.owner)));
    return set.sort((a, b) => (a.startsWith('Tunav') ? -1 : b.startsWith('Tunav') ? 1 : a.localeCompare(b)));
  }, [rows]);

  const resellerOptions = useMemo(
    () =>
      rows
        .filter((i) => i.client.type === 'Revendeur')
        .map((i) => i.client.name)
        .sort((a, b) => a.localeCompare(b)),
    [rows]
  );
  const packOptions = useMemo(() => {
    const m = new Map<number, string>();
    rows.filter(hasPacks).forEach((i) => i.packs.forEach((p) => m.set(p.packId, p.name)));
    return Array.from(m.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [rows]);

  /** Base : recherche + type / propriétaire / revendeur + Pack + Dernière connexion.
   *  Statut, Échéance et Équipements sont appliqués ensuite (ce sont aussi les indicateurs). */
  const base = useMemo(() => {
    const q = norm(query.trim());
    return rows.filter((i) => {
      const c = i.client;
      if (type === 'Revendeur' && reseller) {
        // Réseau d’un revendeur : le compte revendeur + tous ses clients
        if (!(c.name === reseller && c.type === 'Revendeur') && c.reseller !== reseller) return false;
      } else {
        if (type && c.type !== type) return false;
        if (owner && i.owner !== owner) return false;
      }
      if (pack && !(hasPacks(i) && i.packs.some((p) => String(p.packId) === pack))) return false;
      if (activity && !matchActivity(i, activity, asOf)) return false;
      if (!q) return true;
      return [c.name, c.email, c.tel, i.owner, c.city ?? ''].some((v) => norm(v ?? '').includes(q));
    });
  }, [rows, query, owner, type, reseller, pack, activity, asOf]);

  /** Filtres partagés avec les indicateurs : Statut ↔ Actifs/Bloqués, Échéance ↔ Échéance ≤ 30 j, Équipements ↔ hors ligne */
  type Dim = 'status' | 'expiry' | 'equip';
  const passDims = (i: ClientInfo, skip?: Dim) => {
    if (skip !== 'status' && status && clientState(i, asOf) !== status) return false;
    if (skip !== 'expiry') {
      if (expiryF && !matchExpiry(i, expiryF, expiryWindow)) return false;
      if (expiryMonth && (!i.active || !(i.client.expiry ?? '').startsWith(expiryMonth))) return false;
    }
    if (skip !== 'equip' && equip && !matchEquip(i, equip)) return false;
    return true;
  };

  /** Chaque indicateur compte avec tous les autres filtres, sauf le sien (sinon il afficherait 0 dès qu’on en choisit un autre) */
  const counts = useMemo(
    () => ({
      all: base.length,
      active: base.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'active').length,
      inactive: base.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'inactive').length,
      blocked: base.filter((i) => passDims(i, 'status') && clientState(i, asOf) === 'blocked').length,
      expiring: base.filter((i) => passDims(i, 'expiry') && isExpiring(i, expiryWindow)).length,
      offline: base.filter((i) => passDims(i, 'equip') && isOffline(i)).length
    }),
    [base, status, expiryF, expiryMonth, equip, expiryWindow, asOf] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const filtered = useMemo(() => {
    const list = base.filter((i) => passDims(i));
    const val = (i: ClientInfo): number | string =>
      sort.key === 'name'
        ? norm(i.client.name)
        : sort.key === 'expiry'
          ? (i.daysToExpiry ?? Number.MAX_SAFE_INTEGER)
          : i.assigned
            ? i.connected / i.assigned
            : 2;
    // Réseau d’un revendeur : le compte revendeur reste en tête de liste
    const pinned = (i: ClientInfo) =>
      type === 'Revendeur' && reseller && i.client.name === reseller && i.client.type === 'Revendeur' ? 0 : 1;
    return [...list].sort((a, b) => {
      const pa = pinned(a);
      const pb = pinned(b);
      if (pa !== pb) return pa - pb;
      const va = val(a);
      const vb = val(b);
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
  }, [base, status, expiryF, expiryMonth, equip, expiryWindow, sort, type, reseller]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setPage(1), [query, owner, type, reseller, status, pack, expiryF, expiryMonth, activity, equip, pageSize]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages);
  const pageRows = filtered.slice((cur - 1) * pageSize, cur * pageSize);

  /** Au moins un filtre ou une recherche actif : affiche le nombre de résultats et le bouton Réinitialiser */
  const anyFilter = !!(query || type || owner || reseller || status || pack || expiryF || expiryMonth || activity || equip);
  const resetAll = () => {
    setQuery('');
    setOwner('');
    setType('');
    setReseller('');
    setPack('');
    setExpiryF('');
    setExpiryMonth('');
    setActivity('');
    setEquip('');
    setStatus('');
  };
  /** Changer de type remet à zéro le filtre qui dépend de lui (pas de combinaison contradictoire) */
  const changeType = (t: '' | 'Simple' | 'Revendeur') => {
    setType(t);
    setReseller('');
    if (t === 'Revendeur') setOwner('');
  };
  /** Propriétaire choisi depuis la vue BI : sort du mode « Revendeurs » si besoin */
  const pickOwner = (o: string) => {
    if (type === 'Revendeur') changeType('');
    setOwner(o);
  };

  const openBiList = (ownerName: string, filters: BiListFilters) => {
    resetAll();
    setOwner(ownerName);
    setPage(1);
    setFiltersOpen(true);
    setMoreOpen(Boolean(filters.expiry || filters.month || filters.activity || filters.equip));
    if (filters.status) setStatus(filters.status);
    if (filters.expiry) setExpiryF(filters.expiry);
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
      case 'expiring': return openBiList(ownerName, { expiry: 'fenetre' });
      case 'blocked': return openBiList(ownerName, { status: 'blocked' });
      case 'clients': return openBiList(ownerName, {});
    }
  };
  const biOwner = type === 'Revendeur' ? '' : owner;
  const advancedCount = [pack, expiryF || expiryMonth, activity, equip].filter(Boolean).length;

  /** Indicateurs : sélection et clic = lecture / écriture des mêmes filtres que les menus */
  const cardSelected: Record<QuickFilter, boolean> = {
    all: !status && !expiryF && !expiryMonth && !equip,
    active: status === 'active',
    inactive: status === 'inactive',
    blocked: status === 'blocked',
    expiring: expiryF === 'fenetre',
    offline: equip === 'horsligne'
  };
  const selectCard = (k: QuickFilter) => {
    if (k === 'all') {
      setStatus('');
      setExpiryF('');
      setExpiryMonth('');
      setEquip('');
    } else if (k === 'active' || k === 'inactive' || k === 'blocked') setStatus(status === k ? '' : k);
    else if (k === 'expiring') {
      setExpiryMonth('');
      setExpiryF(expiryF === 'fenetre' ? '' : 'fenetre');
      setMoreOpen(true);
    } else {
      setEquip(equip === 'horsligne' ? '' : 'horsligne');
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
    setType('Revendeur');
    setOwner('');
    setReseller(name);
  };

  /** Colonne Pack / Clients : inutile quand on ne regarde que les clients d’un revendeur (pas de pack, pas de sous-clients) */
  const showContextCol = !(owner && !owner.startsWith('Tunav') && type !== 'Revendeur');

  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const headerActions = (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={biOn}
        onClick={toggleBi}
        title="Afficher / masquer la vue BI (répartition par propriétaire)"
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
        <Button variant="primary" onClick={onAdd}>
          <Plus size={16} aria-hidden="true" /> Ajouter un client
        </Button>
      )}
    </>
  );

  const scopeLabel =
    type === 'Revendeur'
      ? reseller
        ? `Réseau ${reseller} (revendeur + ses clients)`
        : 'Revendeurs'
      : [owner || 'Tous les propriétaires', type === 'Simple' ? 'clients finaux' : null].filter(Boolean).join(' · ');

  return (
    <div
      className="font-sans"
      style={{
        ['--fiq-text-font' as string]: 'Poppins, system-ui, -apple-system, "Segoe UI", Arial, sans-serif'
      }}
    >
      {header(headerActions)}
      <div className="w-full min-w-0 max-w-full space-y-5 px-4 pb-24 pt-5 md:px-8">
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
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 xl:grid-cols-6"
            role="tablist"
            aria-label="Filtres rapides"
          >
            {QUICK_ORDER.map((k) => (
              <KpiFilter
                key={k}
                id={k}
                selected={cardSelected[k]}
                loading={load === 'loading'}
                count={counts[k]}
                onSelect={() => selectCard(k)}
                expiryWindow={expiryWindow}
              />
            ))}
          </div>
        </section>

        {/* ---------------- Vue BI (répartition par propriétaire) ---------------- */}
        {biOn && load === 'ready' && rows.length > 0 && (
          <ClientsBiPanel
            rows={rows}
            owner={biOwner}
            onOwner={pickOwner}
            onMetric={openNetworkMetric}
            onStatusOwner={(ownerName, selectedStatus) => openBiList(ownerName, { status: selectedStatus })}
            expiryWindow={expiryWindow}
            asOf={asOf}
            onActivity={(bucket) => openBiList(biOwner, { activity: bucket })}
            onMonth={(month) => openBiList(biOwner, { month })}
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
              <Select
                id="cli-type"
                aria-label="Type de client"
                value={type}
                onChange={(e) => changeType(e.target.value as typeof type)}
                className="md:w-44"
              >
                <option value="">Tous les types</option>
                <option value="Simple">Clients finaux</option>
                <option value="Revendeur">Revendeurs</option>
              </Select>
              {type === 'Revendeur' ? (
                <Select
                  id="cli-reseller"
                  aria-label="Revendeur"
                  value={reseller}
                  onChange={(e) => setReseller(e.target.value)}
                  className={`md:w-56 ${reseller ? 'border-primary' : ''}`}
                >
                  <option value="">Tous les revendeurs</option>
                  {resellerOptions.map((r) => (
                    <option key={r} value={r}>
                      Réseau {r}
                    </option>
                  ))}
                </Select>
              ) : (
                <Select
                  id="cli-owner"
                  aria-label="Propriétaire"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="md:w-52"
                >
                  <option value="">Tous les propriétaires</option>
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
              <MoreFilter id="cli-pack" label="Pack" value={pack} onChange={setPack}>
                <option value="">Tous les packs</option>
                {packOptions.map(([id, name]) => (
                  <option key={id} value={String(id)}>
                    {name}
                  </option>
                ))}
              </MoreFilter>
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
                <option value="">Tous</option>
                {(Object.keys(EQUIP_LABEL) as EquipFilter[]).map((k) => (
                  <option key={k} value={k}>
                    {EQUIP_LABEL[k]}
                  </option>
                ))}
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
                      label: 'Ajouter un client',
                      icon: Plus,
                      onClick: onAdd,
                      primary: true
                    }
                  : undefined
              }
            />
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
                      <SortTh label="Client" k="name" sort={sort} onSort={toggleSort} />
                      <th className={`${TH} max-2xl:hidden`}>Propriétaire</th>
                      {showContextCol && (
                        <th className={`${TH} ${type === 'Revendeur' ? '' : 'max-xl:hidden'}`}>
                          {type === 'Revendeur' ? (
                            <>
                              <span className="max-xl:hidden">Nb de clients</span>
                              <span className="xl:hidden">Clients</span>
                            </>
                          ) : type === 'Simple' ? (
                            'Pack'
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
                        sort={sort}
                        onSort={toggleSort}
                      />
                      <SortTh label="Échéance" k="expiry" sort={sort} onSort={toggleSort} />
                      <th className={TH}>Statut</th>
                      <th className={`${TH} max-2xl:hidden`}>Dernière connexion</th>
                      <th className={`${TH} text-right`}>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((i) => (
                      <tr
                        key={i.client.id}
                        onClick={() => setOpenId(i.client.id)}
                        className={`h-row cursor-pointer border-b border-border last:border-0 ${TRANSITION} hover:bg-primary-50/60 ${
                          openId === i.client.id ? 'bg-primary-50' : ''
                        }`}
                      >
                        <td className="px-2 py-2 xl:px-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-50 text-mention font-semibold text-primary max-xl:hidden"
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
                              <span
                                className="block max-w-[120px] truncate text-mention xl:max-w-[160px] 2xl:max-w-[240px] text-text-muted"
                                title={i.client.email}
                              >
                                {i.client.type === 'Revendeur' ? 'Revendeur' : 'Client final'}
                                <span className="2xl:hidden"> · {i.owner}</span>
                                <span className="xl:hidden">
                                  {i.client.type === 'Revendeur'
                                    ? ` · ${(subCount.get(i.client.name) ?? 0).toLocaleString('fr-FR')} clients`
                                    : hasPacks(i) && i.packs.length
                                      ? ` · ${i.packs.map((p) => packShort(p.name)).join(' + ')}`
                                      : ''}
                                </span>
                                {i.client.email ? <span className="max-2xl:hidden"> · {i.client.email}</span> : null}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-text max-2xl:hidden">{i.owner}</td>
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
                              <PackCell info={i} />
                            )}
                          </td>
                        )}
                        <td className="px-2 py-2 xl:px-3">
                          <ParcCell info={i} />
                        </td>
                        <td className="px-2 py-2 xl:px-3">
                          <ExpiryCell info={i} windowDays={expiryWindow} />
                        </td>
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
                {pageRows.map((i) => (
                  <li key={i.client.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(i.client.id)}
                      className={`flex w-full flex-col gap-2 p-4 text-left ${FOCUS} ${TRANSITION} active:bg-primary-50`}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-text">{i.client.name}</p>
                          <p className="text-mention text-text-muted">
                            {i.client.type === 'Revendeur'
                              ? `Revendeur · ${(subCount.get(i.client.name) ?? 0).toLocaleString('fr-FR')} clients`
                              : `Client final · ${i.owner}`}
                          </p>
                          {hasPacks(i) && <div className="mt-1"><PackCell info={i} /></div>}
                        </div>
                        <StatusCell info={i} asOf={asOf} />
                      </div>
                      <div className="flex w-full items-end justify-between gap-3">
                        <ParcCell info={i} compact />
                        <ExpiryCell info={i} windowDays={expiryWindow} />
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

const QUICK_ORDER: QuickFilter[] = ['all', 'active', 'inactive', 'blocked', 'expiring', 'offline'];

const QUICK_LABEL: Record<QuickFilter, (w: number) => string> = {
  all: () => 'Tous les clients',
  active: () => 'Actifs',
  inactive: () => 'Non actifs',
  blocked: () => 'Bloqués',
  expiring: (w) => `Échéance ≤ ${w} j`,
  offline: () => 'Équip. hors ligne'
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
  offline: {
    icon: WifiOff,
    hint: () => 'équipement non connecté',
    tone: 'text-neutral-700 bg-neutral-50'
  }
};

function KpiFilter({
  id,
  selected,
  count,
  loading,
  onSelect,
  expiryWindow
}: {
  id: QuickFilter;
  selected: boolean;
  count: number;
  loading: boolean;
  onSelect: () => void;
  expiryWindow: number;
}) {
  const m = QUICK_META[id];
  const Icon = m.icon;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      disabled={loading}
      className={`group flex min-w-0 shrink-0 flex-col gap-1 rounded-card border bg-surface p-3 text-left shadow-card max-sm:w-[150px] ${FOCUS} ${TRANSITION} ${
        selected ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-accent'
      }`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`truncate text-small font-medium ${selected ? 'text-primary' : 'text-text'}`}>
          {QUICK_LABEL[id](expiryWindow)}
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
