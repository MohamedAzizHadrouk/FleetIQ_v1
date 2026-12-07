import { useState } from 'react';
import { CarFront, ChevronRight, CircleCheck, Search, ShieldAlert, TriangleAlert, WifiOff } from 'lucide-react';
import type { Vehicle } from '@/types';
import type { AlertSeverity, FleetAlert } from '@/types/alerts';
import { CATEGORY_LABELS } from '@/design-system/alert-categories';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { getTaxonomyEntry } from '../../constants/alert-taxonomy';

interface Props {
  alerts: FleetAlert[];
  vehicles: Vehicle[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  onInspect: (alert: FleetAlert) => void;
  onNavigate?: (id: string, coordinates: [number, number]) => void;
}

const severities = {
  critical: { label: 'Critique', order: 0, style: 'bg-rose-100 text-rose-900' },
  warning: { label: 'Attention', order: 1, style: 'bg-amber-100 text-amber-900' },
  info: { label: 'Information', order: 2, style: 'bg-blue-100 text-blue-900' },
} satisfies Record<AlertSeverity, { label: string; order: number; style: string }>;

type Filter = 'all' | 'critical' | 'sos';
const pageSize = 8;
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function ActiveAlertQueue({ alerts, vehicles, loading, failed, onRetry, onInspect, onNavigate }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const byId = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const critical = alerts.filter((alert) => alert.severity === 'critical');
  const sos = alerts.filter((alert) => alert.type === 'sos');
  const term = normalize(search.trim());
  const rows = alerts.filter((alert) => {
    if (filter === 'critical' && alert.severity !== 'critical') return false;
    if (filter === 'sos' && alert.type !== 'sos') return false;
    const vehicle = byId.get(alert.vehicleId);
    return normalize([vehicle?.matricule, alert.vehicleName, alert.driverName, alert.location,
      alert.message, getTaxonomyEntry(alert.type).label, CATEGORY_LABELS[alert.category]].join(' ')).includes(term);
  }).sort((a, b) =>
    Number(b.type === 'sos') - Number(a.type === 'sos') ||
    severities[a.severity].order - severities[b.severity].order ||
    Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const cards = [
    { id: 'all', label: 'Véhicules concernés', count: new Set(alerts.map((alert) => alert.vehicleId)).size, icon: CarFront, style: 'bg-blue-50 text-blue-800' },
    { id: 'sos', label: 'Véhicules en SOS', count: new Set(sos.map((alert) => alert.vehicleId)).size, icon: ShieldAlert, style: 'bg-rose-50 text-rose-800' },
    { id: 'critical', label: 'Alertes critiques', count: critical.length, icon: TriangleAlert, style: 'bg-amber-50 text-amber-900' },
    { id: 'offline', label: 'Véhicules hors ligne', count: vehicles.filter((vehicle) => vehicle.status === 'offline').length, icon: WifiOff, style: 'bg-slate-100 text-slate-700' },
  ] as const;

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map(({ id, label, count, icon: Icon, style }) => {
          const content = <>
            <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', style)}><Icon className="h-4 w-4" aria-hidden /></span>
            <span><span className="block text-xl font-bold tabular-nums">{id !== 'offline' && (loading || failed) ? '—' : count}</span>
              <span className="block text-xs font-medium text-slate-600">{label}</span></span>
          </>;
          const classes = 'flex min-w-0 flex-col items-start gap-2 rounded-xl border bg-white p-3 text-left sm:flex-row sm:items-center sm:gap-3 sm:p-4';
          return id === 'offline' ? <div key={id} className={cn(classes, 'border-slate-200')}>{content}</div> : (
            <button key={id} type="button" aria-pressed={filter === id}
              className={cn(classes, 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0848FE]',
                filter === id ? 'border-[#0848FE]' : 'border-slate-200 hover:border-blue-400')}
              onClick={() => { setFilter(id); setPage(1); setExpanded(null); }}>{content}</button>
          );
        })}
      </div>

      <section aria-labelledby="active-alerts" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
          <div>
            <h2 id="active-alerts" className="text-lg font-semibold">
              {filter === 'sos' ? 'Alertes SOS' : filter === 'critical' ? 'Alertes critiques' : 'File des alertes'}
            </h2>
            <p className="text-sm text-slate-600" aria-live="polite">
              {loading ? 'Chargement…' : failed ? 'Chargement interrompu' : `${rows.length} résultat${rows.length === 1 ? '' : 's'} · priorité puis date`}
            </p>
          </div>
          <label className="w-full text-sm font-medium text-slate-700 sm:w-72">
            Rechercher
            <span className="relative mt-1 block">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" aria-hidden />
              <Input className="h-11 pl-9" value={search} placeholder="Véhicule, lieu ou alerte"
                onChange={(event) => { setSearch(event.target.value); setPage(1); setExpanded(null); }} />
            </span>
          </label>
        </div>
        {failed ? (
          <div className="space-y-3 p-5"><p role="alert">Impossible de charger les alertes.</p><Button onClick={onRetry}>Réessayer</Button></div>
        ) : !loading && !rows.length ? (
          <div className="space-y-3 p-6 text-center text-sm text-slate-600">
            <CircleCheck className="mx-auto h-6 w-6 text-blue-700" aria-hidden />
            <p>{search.trim() || filter !== 'all' ? 'Aucun résultat pour ces filtres.' : 'Aucune alerte active.'}</p>
            {(search || filter !== 'all') && <Button variant="outline" onClick={() => { setSearch(''); setFilter('all'); setPage(1); }}>Effacer les filtres</Button>}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.slice((current - 1) * pageSize, current * pageSize).map((alert) => {
              const vehicle = byId.get(alert.vehicleId);
              const severity = severities[alert.severity];
              const coordinates = alert.coordinates ?? vehicle?.coordinates;
              const date = new Date(alert.createdAt);
              const label = getTaxonomyEntry(alert.type).label;
              const open = expanded === alert.id;
              return (
                <li key={alert.id}>
                  <button type="button" aria-expanded={open}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-[#0848FE] sm:items-center sm:px-5"
                    onClick={() => setExpanded(open ? null : alert.id)}>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold">{label}</span>
                        <span className={cn('rounded px-2 py-0.5 text-xs font-semibold', severity.style)}>{severity.label}</span>
                      </span>
                      <span className="mt-1 block break-words text-sm text-slate-600">
                        {vehicle?.matricule || alert.vehicleName} · {CATEGORY_LABELS[alert.category]}
                        {!Number.isNaN(date.valueOf()) && <> · <time dateTime={alert.createdAt}>{dateFormat.format(date)}</time></>}
                      </span>
                    </span>
                    <ChevronRight className={cn('mt-1 h-5 w-5 shrink-0 text-slate-500 transition-transform sm:mt-0', open && 'rotate-90')} aria-hidden />
                  </button>
                  {open && (
                    <div className="space-y-3 bg-slate-50 px-4 pb-4 pt-2 text-sm text-slate-700 sm:px-5">
                      <p>{alert.message}</p>
                      {alert.location && <p><strong>Lieu</strong> · {alert.location}</p>}
                      {alert.recommendedAction && <p><strong>Action recommandée</strong> · {alert.recommendedAction}</p>}
                      <div className="flex flex-wrap gap-2">
                        {vehicle && <Button variant="outline" onClick={() => onInspect(alert)}>Inspecter le véhicule</Button>}
                        {onNavigate && coordinates && <Button variant="outline" onClick={() => onNavigate(alert.vehicleId, coordinates)}>Voir sur la carte</Button>}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!loading && !failed && pages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 p-3 text-sm sm:px-5">
            <span>Page {current} / {pages}</span>
            <div className="flex gap-2">
              <Button variant="outline" disabled={current <= 1} onClick={() => setPage(current - 1)}>Précédente</Button>
              <Button variant="outline" disabled={current >= pages} onClick={() => setPage(current + 1)}>Suivante</Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
