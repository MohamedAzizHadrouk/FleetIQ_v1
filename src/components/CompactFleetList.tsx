import { useEffect, useRef } from 'react';
import { Bell, PanelLeftClose, PauseCircle, Route, Search, Table2, X } from 'lucide-react';
import type { Vehicle, VehicleStatus } from '@/types';
import type { SuivieAction } from '@/features/suivie/column-defs';
import { FIQ_STATUS_COLOR, FleetiqVehicleIcon, toFleetiqStatus, toFleetiqType } from '@/features/fleetiq/vehicle-sprite';

const statuses = { active: 'En route', idle: 'Ralenti', stopped: 'À l’arrêt', offline: 'Hors ligne' };
const filters = ['all', 'active', 'idle', 'stopped', 'offline'] as const;
const shortcuts = [
  { id: 'stop_circulation', label: 'Arrêts', title: 'Stop & Circulation', icon: PauseCircle },
  { id: 'trajectoire', label: 'Trajectoire', title: 'Trajectoire', icon: Route },
  { id: 'alertes', label: 'Alertes', title: 'Alertes', icon: Bell },
] as const;

interface CompactFleetListProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onOpenVehicle: (vehicle: Vehicle) => void;
  query: string;
  onQuery: (query: string) => void;
  statusFilter: Set<VehicleStatus>;
  onStatusFilterChange?: (filter: Set<VehicleStatus>) => void;
  onCollapse?: () => void;
  onShowTable: (action?: SuivieAction) => void;
}

export function CompactFleetList({
  vehicles, selectedVehicleId, onOpenVehicle, query, onQuery,
  statusFilter, onStatusFilterChange, onCollapse, onShowTable,
}: CompactFleetListProps) {
  const search = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const visible = statusFilter.size ? vehicles.filter((v) => statusFilter.has(v.status)) : vehicles;
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query, statusFilter]);
  useEffect(() => {
    selected.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedVehicleId]);

  return (
    <section
      aria-label="Suivi des véhicules"
      className="fiq-font flex h-full min-h-0 flex-col bg-white text-slate-900 [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:-outline-offset-2 [&_button:focus-visible]:outline-[#0848FE]"
    >
      <div className="flex shrink-0 items-center gap-2 pb-2 pl-4 pr-2 pt-2 lg:pt-3">
        <h2 className="text-[17px] font-semibold">Véhicules</h2>
        <span aria-live="polite" className="text-sm font-medium tabular-nums text-slate-600">
          {visible.length}
        </span>
        <button
          type="button"
          data-fleet-mode-toggle
          onClick={() => onShowTable()}
          title="Ouvrir le tableau de suivi"
          className="ml-auto inline-flex h-11 items-center gap-1.5 rounded px-1.5 text-[13px] font-medium text-[#0848FE] hover:bg-[#F2F6FF] lg:h-8"
        >
          <Table2 size={15} /> Tableau
        </button>
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            data-tour="panel-toggle"
            aria-label="Masquer la liste des véhicules"
            title="Masquer la liste des véhicules"
            className="grid h-11 w-11 place-items-center rounded text-slate-600 hover:bg-[#F2F6FF] hover:text-[#0848FE] lg:h-8 lg:w-8"
          >
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>
      <div className="relative mx-4 mb-2">
        <Search size={17} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
        <input
          ref={search}
          aria-label="Rechercher par immatriculation, nom, lieu, conducteur ou département"
          placeholder="Immatriculation, nom, lieu…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') onQuery(''); }}
          className="h-11 w-full rounded border border-slate-300 bg-white px-10 text-sm placeholder:text-slate-600 focus:outline focus:outline-2 focus:outline-[#0848FE] lg:h-10"
        />
        {query && (
          <button
            type="button"
            aria-label="Effacer la recherche"
            onClick={() => { onQuery(''); search.current?.focus(); }}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded text-slate-600 hover:text-[#0848FE]"
          >
            <X size={16} />
          </button>
        )}
      </div>
      {onStatusFilterChange && (
        <div role="group" aria-label="État des véhicules" className="grid shrink-0 grid-cols-[0.8fr_1fr_0.95fr_1fr_1.2fr] border-b border-slate-200 px-1">
          {filters.map((key) => {
            const active = key === 'all' ? !statusFilter.size : statusFilter.has(key);
            const count = key === 'all' ? vehicles.length : vehicles.filter((v) => v.status === key).length;
            return (
              <button
                type="button"
                key={key}
                aria-pressed={active}
                onClick={() => onStatusFilterChange(key === 'all' || (active && statusFilter.size === 1) ? new Set() : new Set([key]))}
                className={`flex min-h-12 flex-col items-center justify-center border-b-2 pb-2 pt-1 text-xs font-medium hover:bg-slate-50 ${active ? 'border-[#0848FE] text-[#0848FE]' : 'border-transparent text-slate-600'}`}
              >
                <span className={`text-[17px] font-semibold leading-6 tabular-nums ${active ? '' : 'text-slate-900'}`}>
                  {count}
                </span>
                {key === 'all' ? 'Tous' : statuses[key]}
              </button>
            );
          })}
        </div>
      )}
      <ul ref={list} className="custom-scrollbar min-h-0 flex-1 divide-y divide-slate-200 overflow-y-auto overscroll-contain">
        {visible.map((v) => {
          const current = selectedVehicleId === v.id;
          return (
            <li key={v.id}>
              <button
                type="button"
                ref={current ? selected : undefined}
                aria-current={current ? 'true' : undefined}
                onClick={() => onOpenVehicle(v)}
                className={`grid w-full grid-cols-[28px_minmax(0,1fr)] items-center gap-x-3 border-l-[3px] py-2.5 pl-3 pr-4 text-left text-[13px] leading-[19px] ${current ? 'border-[#0848FE] bg-[#F2F6FF]' : 'border-transparent hover:bg-slate-50'}`}
              >
                <FleetiqVehicleIcon
                  type={toFleetiqType(v.iconType)}
                  size={45}
                  className={`row-span-3 justify-self-center ${v.status === 'offline' ? 'opacity-70 grayscale' : ''}`}
                />
                <span className="flex items-center justify-between gap-2 leading-[22px] tabular-nums">
                  <span className={`truncate text-[15px] font-semibold ${current ? 'text-[#0848FE]' : ''}`}>{v.matricule || v.name}</span>
                  <span className="flex shrink-0 items-center gap-2 font-medium text-slate-800">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: FIQ_STATUS_COLOR[toFleetiqStatus(v.status)] }} />
                    {v.status === 'active' ? `${v.speed} km/h` : statuses[v.status]}
                  </span>
                </span>
                <span className="block truncate text-slate-800" title={v.location}>{v.location || 'Position indisponible'}</span>
                <span className="flex items-center justify-between gap-2 text-slate-600">
                  <span className="truncate">{v.matricule ? v.name : v.driver}</span>
                  <span className="shrink-0 tabular-nums">{v.lastUpdate}</span>
                </span>
              </button>
            </li>
          );
        })}
        {!visible.length && (
          <li className="p-6 text-center text-sm">
            Aucun véhicule trouvé
            <button
              type="button"
              className="mx-auto mt-2 block min-h-11 px-2 text-sm font-medium text-[#0848FE] hover:underline"
              onClick={() => { onQuery(''); onStatusFilterChange?.(new Set()); search.current?.focus(); }}
            >
              Réinitialiser les filtres
            </button>
          </li>
        )}
      </ul>
      <div className="flex shrink-0 items-center justify-evenly border-t border-[#DCE3EF] bg-white px-1">
        {shortcuts.map(({ id, label, title, icon: Icon }) => (
          <button key={id} type="button" title={title} onClick={() => onShowTable(id)} className="flex h-11 items-center gap-1.5 px-1 text-[13px] font-medium text-slate-700 hover:bg-[#F2F6FF] hover:text-[#0848FE]">
            <Icon size={16} />{label}
          </button>
        ))}
      </div>
    </section>
  );
}
