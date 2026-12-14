import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Copy,
  FileText,
  ChevronRight,
  Gauge,
  MapPin,
  Pencil,
  ShieldAlert,
  SlidersHorizontal,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import type { Vehicle } from '@/types';
import { ContactTag } from './VehicleQuickCard';
import { withVehiclePopupDemo } from '@/data/vehicle-popup-demo';
import {
  FIQ,
  FIQ_STATUS_COLOR,
  FIQ_STATUS_LABEL,
  FIQ_TYPE_LABEL,
  toFleetiqStatus,
  toFleetiqType,
} from '@/features/fleetiq/vehicle-sprite';
import {
  CARD_ALERT_GROUP_LABEL,
  getDemoMaintenance,
  getVehicleCardAlerts,
  type CardAlert,
  type CardAlertGroup,
  type DemoTrip,
} from '@/features/fleetiq/vehicle-card-data';
import {
  DASH_BY_ID,
  DASH_GROUPS,
  DASH_INDICATORS,
  DASH_TONE_COLOR,
  DashIcon,
  getActiveDashIndicators,
} from '@/features/fleetiq/dashboard-icons';
import { FIELD_BY_ID, FIELD_SECTIONS, VEHICLE_FIELDS, useVehicleFieldConfig } from '@/features/fleetiq/vehicle-fields';

/** Links from the map card to the other modules of the platform. */
export interface VehicleCardActions {
  /** Centre + zoom the map on the vehicle and keep it selected */
  onFollowLive?: (vehicle: Vehicle) => void;
  /** Draw the vehicle's recent GPS track on the map */
  onShowTrack?: (vehicle: Vehicle, trip?: DemoTrip) => void;
  /** Draw one trip of the Trajets tab on the map */
  onShowTrip?: (vehicle: Vehicle, trip: DemoTrip) => void;
  /** Animate the vehicle along a trip (replay simulation) */
  onReplayTrip?: (vehicle: Vehicle, trip: DemoTrip) => void;
  /** Rapports → rapport détaillé du véhicule */
  onOpenReport?: (vehicle: Vehicle) => void;
  /** Parc → Maintenance */
  onOpenMaintenance?: (vehicle: Vehicle) => void;
  /** Parc → Documents */
  onOpenDocuments?: (vehicle: Vehicle) => void;
  /** Parc → Véhicules (modifier type + photo) */
  onEditVehicle?: (vehicle: Vehicle) => void;
  /** Parc → Chauffeurs */
  onOpenDriver?: (vehicle: Vehicle) => void;
  /** Centre d'alertes */
  onOpenAlerts?: (vehicle: Vehicle) => void;
  /** Historique des alertes filtré sur ce véhicule */
  onOpenAlertHistory?: (vehicle: Vehicle) => void;
}

interface VehicleMapInfoCardProps {
  vehicle: Vehicle;
  onClose: () => void;
  actions?: VehicleCardActions;
}

type TabId = 'apercu' | 'details' | 'maintenance' | 'alertes';


export function VehicleMapInfoCard(props: VehicleMapInfoCardProps) {
  return <VehicleCard key={props.vehicle.id} {...props} />;
}

function VehicleCard({ vehicle: rawVehicle, onClose, actions = {} }: VehicleMapInfoCardProps) {
  const vehicle = useMemo(() => withVehiclePopupDemo(rawVehicle), [rawVehicle]);
  const [tab, setTab] = useState<TabId>('apercu');
  const [alertFilter, setAlertFilter] = useState<'all' | CardAlertGroup>('all');
  const [configOpen, setConfigOpen] = useState(false);
  const fieldConfig = useVehicleFieldConfig();
  const alerts = useMemo(() => getVehicleCardAlerts(vehicle.id), [vehicle.id]);
  const hasCritical = alerts.some((a) => a.critical);
  const status = toFleetiqStatus(vehicle.status, hasCritical);
  const type = toFleetiqType(vehicle.iconType);
  const title = vehicle.matricule || vehicle.name;

  const dock = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      dock.current?.focus({ preventScroll: true });
    }
  }, []);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'apercu', label: 'Aperçu' },
    { id: 'details', label: 'Détails' },
    { id: 'maintenance', label: 'Maintenance' },
    { id: 'alertes', label: 'Alertes' },
  ];

  function activateTab(id: TabId) {
    if (id === 'alertes') setAlertFilter('all');
    setConfigOpen(false);
    setTab(id);
  }

  return (
    <div
      ref={dock}
      tabIndex={-1}
      role="region"
      aria-label={`Véhicule ${title}`}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        if (configOpen) setConfigOpen(false);
        else onClose();
      }}
      className="vehicle-dock leaflet-vehicle-info-popup flex flex-col overflow-hidden bg-white text-[#17233B] outline-none"
    >
      <div className="flex items-center gap-1 pl-4 pr-2 pt-3">
        <h2 className="flex-1 min-w-0 text-xl font-semibold leading-tight break-words">{title}</h2>
        <div className="flex items-center gap-0.5">
          <IconButton
            label="Personnaliser les informations affichées"
            active={configOpen}
            onClick={() => setConfigOpen((o) => !o)}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </IconButton>
          {actions.onEditVehicle && (
            <IconButton label="Modifier le type et la photo" onClick={() => actions.onEditVehicle?.(vehicle)}>
              <Pencil className="w-4 h-4" />
            </IconButton>
          )}
          <IconButton label="Fermer la fiche" onClick={onClose}>
            <X className="w-[18px] h-[18px]" />
          </IconButton>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 pt-1 pb-3 text-[13px] text-[#475569]">
        <span>{FIQ_TYPE_LABEL[type]}</span>
        <span className={`inline-flex items-center gap-1.5 ${hasCritical ? 'text-[#A12328] font-medium' : ''}`}>
          <span className="size-2 rounded-full" style={{ background: FIQ_STATUS_COLOR[status] }} />
          {status === 'idle' ? 'Ralenti' : FIQ_STATUS_LABEL[status]}
        </span>
        <ContactTag vehicle={vehicle} size="sm" />
      </div>

      <div role="tablist" aria-label="Sections du véhicule" className="flex justify-between gap-1 px-3 border-b border-[#DCE3EF] shrink-0">
        {tabs.map((t, i) => {
          const active = tab === t.id && !configOpen;
          return (
            <button
              key={t.id}
              role="tab"
              id={`vehicle-tab-${t.id}`}
              aria-controls="vehicle-panel"
              type="button"
              aria-selected={active}
              tabIndex={t.id === tab ? 0 : -1}
              onClick={() => activateTab(t.id)}
              onKeyDown={(event) => {
                const positions: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 };
                const next = positions[event.key];
                if (next === undefined) return;
                event.preventDefault();
                const { id } = tabs[(next + tabs.length) % tabs.length];
                activateTab(id);
                document.getElementById(`vehicle-tab-${id}`)?.focus();
              }}
              className={`h-10 border-b-2 text-[13px] inline-flex items-center justify-center gap-1 transition-colors ${
                active ? 'border-[#0848FE] text-[#0848FE] font-semibold' : 'border-transparent font-medium text-[#536178] hover:text-[#0848FE]'
              }`}
            >
              {t.label}
              {t.id === 'alertes' && alerts.length > 0 && (
                <span className="text-[13px] font-semibold tabular-nums">
                  {alerts.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        key={configOpen ? 'configuration' : tab}
        id="vehicle-panel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={configOpen ? undefined : `vehicle-tab-${tab}`}
        aria-label={configOpen ? 'Personnaliser la fiche' : undefined}
        className="flex-1 flex flex-col min-h-0 overflow-y-auto overscroll-contain [&>*]:shrink-0"
      >
        {configOpen && <FieldConfigPanel config={fieldConfig} onDone={() => setConfigOpen(false)} />}
        {!configOpen && tab === 'apercu' && (
          <OverviewTab vehicle={vehicle} alerts={alerts} actions={actions} config={fieldConfig} onShowAlerts={(group) => {
              setAlertFilter(group ?? 'all');
              setTab('alertes');
            }}
          />
        )}
        {!configOpen && tab === 'details' && (
          <DetailsTab vehicle={vehicle} alerts={alerts} config={fieldConfig} actions={actions} onConfigure={() => setConfigOpen(true)} />
        )}
        {!configOpen && tab === 'maintenance' && <MaintenanceTab vehicle={vehicle} actions={actions} />}
        {!configOpen && tab === 'alertes' && (
          <AlertsTab key={alertFilter} vehicle={vehicle} alerts={alerts} actions={actions} initialFilter={alertFilter} />
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── shared bits ───────────────────────── */

function IconButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick?: () => void;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={`w-8 h-8 rounded-md inline-flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0848FE] ${
        active ? 'bg-[#0848FE] text-white' : 'bg-transparent text-[#536178] hover:bg-[#F2F6FF] hover:text-[#0848FE]'
      }`}
    >
      {children}
    </button>
  );
}

function Cta({
  primary,
  secondary,
}: {
  primary: { label: string; onClick?: () => void };
  secondary: { label: string; onClick?: () => void };
}) {
  return (
    <div className="sticky bottom-0 z-10 mt-auto grid grid-cols-[1.4fr_1fr] gap-2 border-t border-[#E3E9F4] px-3.5 py-3 bg-white">
      <button
        type="button"
        onClick={primary.onClick}
        disabled={!primary.onClick}
        className="min-h-10 px-1 rounded-md bg-[#0848FE] text-white text-[13px] font-medium hover:bg-[#2459E0] disabled:opacity-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0848FE]"
      >
        {primary.label}
      </button>
      <button
        type="button"
        onClick={secondary.onClick}
        disabled={!secondary.onClick}
        className="min-h-10 px-1 rounded-md border border-[#DCE3EF] bg-white text-[#17233B] text-[13px] font-medium hover:bg-[#F2F6FF] disabled:opacity-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0848FE]"
      >
        {secondary.label}
      </button>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <span className="text-[13px] font-semibold text-[#5B6B8C] tracking-[0.04em] uppercase">{children}</span>;
}

function DemoNote() {
  return <p className="text-[11.5px] text-[#626F85] text-center -mt-1 pb-3">Données de démonstration</p>;
}

function fmt(n: number | undefined, digits = 0) {
  if (n === undefined || n === null || Number.isNaN(n)) return '—';
  return n.toLocaleString('fr-FR', { maximumFractionDigits: digits });
}


/* ───────────────────────── Aperçu ───────────────────────── */

function OverviewTab({
  vehicle,
  alerts,
  actions,
  config,
  onShowAlerts,
}: {
  vehicle: Vehicle;
  alerts: CardAlert[];
  actions: VehicleCardActions;
  config: FieldConfig;
  onShowAlerts: (group?: CardAlertGroup) => void;
}) {
  const show = config.isVisible;
  const val = (id: string) => FIELD_BY_ID[id].value(vehicle);
  const stats = [
    { id: 'vitesse', value: vehicle.speed, unit: 'km/h', label: 'Vitesse' },
    { id: 'niveauCarburant', value: vehicle.fuelLevel, unit: '%', label: 'Carburant' },
    { id: 'tempMoteur', value: vehicle.engineTemperature, unit: '°C', label: 'Temp. moteur' },
  ].filter(({ id }) => show(id));

  const rows: { id: string; icon: ReactNode; title: string; sub: string }[] = [];
  if (show('adresse') || show('gps')) {
    rows.push({
      id: 'pos',
      icon: <MapPin size={17} />,
      title: show('adresse') ? val('adresse') : val('gps'),
      sub: show('adresse') && show('gps') ? val('gps') : 'Position',
    });
  }
  if (show('dateHeure') || show('horodatage')) {
    rows.push({
      id: 'time',
      icon: <CalendarClock size={17} />,
      title: show('dateHeure') ? val('dateHeure') : val('horodatage'),
      sub: show('dateHeure') && show('horodatage') ? `Dernière mise à jour ${val('horodatage')}` : 'Date / heure',
    });
  }
  const driverSub = [show('tempsConduite') && vehicle.drivingTime && `${vehicle.drivingTime} de conduite`]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {/* Stats */}
      {stats.length > 0 && (
        <dl className="grid border-b border-[#E3E9F4] py-4" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
          {stats.map((stat) => (
            <div key={stat.id} className="flex flex-col items-center gap-1 min-w-0 text-center border-l first:border-l-0 border-[#E3E9F4]">
              <dt className="text-[13px] text-[#475569]">{stat.label}</dt>
              <dd className="text-[22px] font-semibold tabular-nums leading-tight">
                {fmt(stat.value)}{stat.value != null && <span className="ml-1 text-[13px] font-medium text-[#475569]">{stat.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {(rows.length > 0 || show('chauffeur')) && (
        <div className="flex flex-col px-4 gap-4 py-4 border-b border-[#E3E9F4]">
          {rows.map((row) => (
            <div className="flex items-start gap-3" key={row.id}>
              <span className="mt-0.5 shrink-0 text-[#475569]">{row.icon}</span>
              <div className="flex flex-col min-w-0 gap-0.5 break-words">
                <span className="text-sm font-medium">{row.title}</span>
                <span className="text-[13px] text-[#475569]">{row.sub}</span>
              </div>
            </div>
          ))}
          {show('chauffeur') && (
            <div className="flex items-start gap-3">
              <UserRound className="mt-0.5 shrink-0 text-[#475569]" size={17} aria-label="Chauffeur" />
              <div className="flex flex-col min-w-0 gap-0.5 break-words">
                <span className="text-sm font-medium">{vehicle.driver || 'Non affecté'}</span>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-[#475569]">
                  {show('telephone') && vehicle.driverPhone && (
                    <a
                      href={`tel:${vehicle.driverPhone.replace(/\s/g, '')}`}
                      className="text-[#0848FE] hover:underline whitespace-nowrap tabular-nums"
                      title="Appeler le chauffeur"
                    >
                      {vehicle.driverPhone}
                    </a>
                  )}
                  {driverSub && <span>{driverSub}</span>}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {alerts.length > 0 && <AlertIconRow alerts={alerts} onOpen={onShowAlerts} />}

      <Cta
        primary={{ label: 'Suivre en direct', onClick: actions.onFollowLive && (() => actions.onFollowLive?.(vehicle)) }}
        secondary={{ label: 'Historique', onClick: actions.onShowTrack && (() => actions.onShowTrack?.(vehicle)) }}
      />
    </>
  );
}



/* ───────────────────────── Alert icon row ───────────────────────── */

function EngineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M7 8h7l2 2h2v8h-2l-2 2H8l-2-2H4v-4h2v-4l1-2Z" />
      <path d="M9 5h4M11 5v3M18 12h2v4h-2M2 12v4" />
    </svg>
  );
}

function FuelDropIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
      <path d="M2 21h12M3 10h10" />
      <path d="M19 9v9M16.5 15.5 19 18l2.5-2.5" />
    </svg>
  );
}

function AlertIconRow({ alerts, onOpen }: { alerts: CardAlert[]; onOpen: (group?: CardAlertGroup) => void }) {
  // The alert store sorts critical items first. Keep that order and show each category once.
  const groups = Array.from(new Set(alerts.map((alert) => alert.group)));
  return (
    <section aria-label="Alertes actives" className="px-4 pt-3 pb-4">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">Alertes actives</h3>
        <button type="button" onClick={() => onOpen()} className="min-h-8 text-[13px] font-medium text-[#0848FE] hover:underline">
          Voir tout ({alerts.length})
        </button>
      </div>
      <div className="divide-y divide-[#E3E9F4]">
        {groups.map((group) => {
          const items = alerts.filter((a) => a.group === group);
          const critical = items.filter((a) => a.critical).length;
          return (
            <button
              key={group}
              type="button"
              onClick={() => onOpen(group)}
              className="flex w-full min-h-10 items-center gap-3 text-[13px] hover:bg-[#F2F6FF] hover:text-[#0848FE]"
            >
              <span className="text-[#475569]"><AlertGlyph group={group} /></span>
              <span className="flex-1 text-left">{CARD_ALERT_GROUP_LABEL[group]}</span>
              {critical > 0 && (
                <span className="text-[#A12328] text-[12px] font-medium">
                  {critical} critique{critical > 1 ? 's' : ''}
                </span>
              )}
              <span className="min-w-4 text-right font-semibold tabular-nums">{items.length}</span>
              <ChevronRight size={16} className="text-[#475569]" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
/* ───────────────────────── Détails ───────────────────────── */

type FieldConfig = ReturnType<typeof useVehicleFieldConfig>;

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  if (value === '—') return null;
  return (
    <button
      type="button"
      title="Copier"
      aria-label="Copier"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        });
      }}
      className="w-7 h-7 rounded-lg text-[#626F85] hover:text-[#0848FE] hover:bg-[#F2F6FF] inline-flex items-center justify-center shrink-0"
    >
      {done ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function DetailsTab({
  vehicle,
  alerts,
  config,
  actions,
  onConfigure,
}: {
  vehicle: Vehicle;
  alerts: CardAlert[];
  config: FieldConfig;
  actions: VehicleCardActions;
  onConfigure: () => void;
}) {
  const sections = FIELD_SECTIONS.map((s) => ({
    ...s,
    fields: VEHICLE_FIELDS.filter((f) => f.section === s.id && config.isVisible(f.id)),
  })).filter((s) => s.fields.length > 0);

  return (
    <>
      <div className="px-[18px] pt-3.5">
        <DashboardPanel vehicle={vehicle} alerts={alerts} config={config} />
      </div>
      {sections.length === 0 ? (
        <div className="mx-[18px] mt-4 px-4 py-6 rounded-lg border border-dashed border-[#DCE3EF] text-center">
          <p className="text-sm font-medium">Aucune information affichée</p>
          <p className="text-[12.5px] text-[#5B6B8C] mt-1">Choisissez les informations à afficher sur la fiche.</p>
          <button type="button" onClick={onConfigure} className="mt-3 h-8 px-3 rounded-[10px] bg-[#F2F6FF] text-[#0848FE] text-[13px] font-medium">
            Personnaliser
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-[18px] pt-3.5">
          {sections.map((s) => (
            <section key={s.id} aria-label={s.label} className="rounded-lg border border-[#E3E9F4] overflow-hidden">
              <h4 className="px-3.5 py-2 bg-[#F2F6FF] border-b border-[#E3E9F4] text-[11.5px] font-semibold text-[#5B6B8C] tracking-[0.04em] uppercase">
                {s.label}
              </h4>
              <dl className="divide-y divide-[#EEF1F7]">
                {s.fields.map((f) => {
                  const Icon = f.icon;
                  const value = f.value(vehicle);
                  return (
                    <div key={f.id} className="flex items-center gap-2.5 pl-3.5 pr-2 py-2.5 min-h-[44px]">
                      <Icon className="w-4 h-4 text-[#0848FE] shrink-0" />
                      <dt className="text-[12.5px] text-[#5B6B8C] shrink-0">{f.label}</dt>
                      <dd
                        className={`flex-1 min-w-0 text-right text-[13px] font-medium break-words ${value === '—' ? 'text-[#B8C3DA]' : ''} ${
                          f.copy ? 'tabular-nums' : ''
                        }`}
                      >
                        {value}
                      </dd>
                      {f.copy ? <CopyButton value={value} /> : <span className="w-1.5 shrink-0" />}
                    </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>
      )}
      <Cta
        primary={{ label: 'Rapport détaillé', onClick: actions.onOpenReport && (() => actions.onOpenReport?.(vehicle)) }}
        secondary={{ label: 'Personnaliser', onClick: onConfigure }}
      />
    </>
  );
}

/* ───────────────────────── Tableau de bord ───────────────────────── */

const dashKey = (id: string) => `dash:${id}`;

function DashboardPanel({ vehicle, alerts, config }: { vehicle: Vehicle; alerts: CardAlert[]; config: FieldConfig }) {
  const active = useMemo(() => getActiveDashIndicators(vehicle, alerts.map((a) => a.raw)), [vehicle, alerts]);
  const [onlyActive, setOnlyActive] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const shown = DASH_INDICATORS.filter((d) => config.isVisible(dashKey(d.id)));
  if (shown.length === 0) return null;
  const list = onlyActive ? shown.filter((d) => active.has(d.id)) : shown;
  const activeCount = shown.filter((d) => active.has(d.id)).length;
  const selected = selectedId ? DASH_BY_ID[selectedId] : null;
  const selectedOn = selected ? active.has(selected.id) : false;

  return (
    <section aria-label="Tableau de bord" className="rounded-lg border border-[#E3E9F4] overflow-hidden">
      <div className="flex items-center gap-2 px-3.5 py-2 bg-[#F2F6FF] border-b border-[#E3E9F4]">
        <h4 className="flex-1 text-[11.5px] font-semibold text-[#5B6B8C] tracking-[0.04em] uppercase">
          Tableau de bord{' '}
          <span className="normal-case tracking-normal font-semibold">
            · {activeCount} actif{activeCount > 1 ? 's' : ''}
          </span>
        </h4>
        <div className="flex gap-0.5 p-0.5 rounded-lg bg-white border border-[#E3E9F4]" role="group" aria-label="Filtrer les indicateurs">
          {[
            { v: false, l: 'Tous' },
            { v: true, l: 'Actifs' },
          ].map((o) => (
            <button
              key={o.l}
              type="button"
              aria-pressed={onlyActive === o.v}
              onClick={() => setOnlyActive(o.v)}
              className={`h-6 px-2 rounded-md text-[11.5px] ${
                onlyActive === o.v ? 'bg-[#17233B] text-white font-medium' : 'text-[#5B6B8C] font-semibold'
              }`}
            >
              {o.l}
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="px-3.5 py-4 text-[12.5px] text-[#626F85] text-center">Aucun indicateur actif.</p>
      ) : (
        <div className="grid grid-cols-7 gap-1 p-2">
          {list.map((d) => {
            const on = active.has(d.id);
            const isSel = selectedId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(isSel ? null : d.id)}
                title={`${d.label} — ${on ? 'Actif' : 'Inactif'}`}
                aria-label={`${d.label}, ${on ? 'actif' : 'inactif'}`}
                aria-pressed={isSel}
                className={`h-11 rounded-lg flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0848FE] ${
                  isSel ? 'bg-[#F2F6FF] ring-1 ring-[#BFD3FF]' : 'hover:bg-[#F2F6FF]'
                }`}
              >
                <DashIcon indicator={d} active={on} size={26} />
              </button>
            );
          })}
        </div>
      )}
      {selected && (
        <div className="flex items-start gap-3 mx-2 mb-2 px-3 py-2.5 rounded-lg bg-[#F2F6FF] border border-[#E3E9F4]">
          <DashIcon indicator={selected} active={selectedOn} size={28} className="shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-[13px] font-medium">
              {selected.label}
              <span
                className="ml-1.5 inline-flex px-1.5 py-px rounded-full text-[10.5px] font-semibold align-middle"
                style={
                  selectedOn
                    ? { background: `${DASH_TONE_COLOR[selected.tone]}1F`, color: DASH_TONE_COLOR[selected.tone] }
                    : { background: '#EEF1F7', color: '#5B6B8C' }
                }
              >
                {selectedOn ? 'Actif' : 'Inactif'}
              </span>
            </p>
            <p className="text-[12px] text-[#5B6B8C] mt-0.5">{selected.meaning}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function DashboardConfigSection({ config }: { config: FieldConfig }) {
  const keys = DASH_INDICATORS.map((d) => dashKey(d.id));
  const shown = keys.filter((k) => config.isVisible(k)).length;
  const all = shown === keys.length;
  return (
    <section className="rounded-lg border border-[#E3E9F4] overflow-hidden">
      <div className="flex items-center gap-2 px-3.5 py-2 bg-[#F2F6FF] border-b border-[#E3E9F4]">
        <span className="flex-1 text-[11.5px] font-semibold text-[#5B6B8C] tracking-[0.04em] uppercase">
          Tableau de bord <span className="font-semibold normal-case tracking-normal">· {shown}/{keys.length}</span>
        </span>
        <button
          type="button"
          onClick={() => config.setMany(keys, !all)}
          className="text-[12px] font-medium text-[#0848FE] hover:underline"
        >
          {all ? 'Tout masquer' : 'Tout afficher'}
        </button>
      </div>
      <div className="p-2 flex flex-col gap-2">
        {DASH_GROUPS.map((g) => (
          <div key={g.id}>
            <p className="px-1.5 pb-1 text-[11px] font-medium text-[#626F85]">{g.label}</p>
            <div className="grid grid-cols-2 gap-1">
              {DASH_INDICATORS.filter((d) => d.group === g.id).map((d) => {
                const on = config.isVisible(dashKey(d.id));
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => config.toggle(dashKey(d.id))}
                    title={d.meaning}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border text-left transition-colors ${
                      on ? 'border-[#BFD3FF] bg-[#F5F8FF]' : 'border-[#E3E9F4] bg-white opacity-60 hover:opacity-100'
                    }`}
                  >
                    <DashIcon indicator={d} active={on} size={20} className="shrink-0" />
                    <span className={`text-[11.5px] font-semibold leading-tight ${on ? 'text-[#17233B]' : 'text-[#626F85]'}`}>
                      {d.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────── Personnaliser la fiche ─────────────────── */

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`relative w-9 h-5 rounded-full shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0848FE] ${
        on ? 'bg-[#0848FE]' : 'bg-[#DCE3EF]'
      }`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : ''}`} />
    </button>
  );
}

function FieldConfigPanel({ config, onDone }: { config: FieldConfig; onDone: () => void }) {
  const total = VEHICLE_FIELDS.length;
  return (
    <>
      <div className="px-[18px] pt-3.5">
        <p className="text-[15px] font-semibold">Personnaliser la fiche</p>
        <p className="text-[12.5px] text-[#5B6B8C] mt-0.5">
          Choisissez les informations affichées dans Aperçu et Détails · {total - config.hiddenCount}/{total} affichées
        </p>
      </div>
      <div className="flex flex-col gap-3 px-[18px] pt-3">
        {FIELD_SECTIONS.map((s) => {
          const fields = VEHICLE_FIELDS.filter((f) => f.section === s.id);
          const shown = fields.filter((f) => config.isVisible(f.id)).length;
          const all = shown === fields.length;
          return (
            <section key={s.id} className="rounded-lg border border-[#E3E9F4] overflow-hidden">
              <div className="flex items-center gap-2 px-3.5 py-2 bg-[#F2F6FF] border-b border-[#E3E9F4]">
                <span className="flex-1 text-[11.5px] font-semibold text-[#5B6B8C] tracking-[0.04em] uppercase">
                  {s.label} <span className="font-semibold normal-case tracking-normal">· {shown}/{fields.length}</span>
                </span>
                <button
                  type="button"
                  onClick={() => config.setSection(s.id, !all)}
                  className="text-[12px] font-medium text-[#0848FE] hover:underline"
                >
                  {all ? 'Tout masquer' : 'Tout afficher'}
                </button>
              </div>
              <ul className="divide-y divide-[#EEF1F7]">
                {fields.map((f) => {
                  const Icon = f.icon;
                  const on = config.isVisible(f.id);
                  return (
                    <li key={f.id} className="flex items-center gap-2.5 px-3.5 py-2">
                      <Icon className={`w-4 h-4 shrink-0 ${on ? 'text-[#0848FE]' : 'text-[#B8C3DA]'}`} />
                      <span className={`flex-1 text-[13px] font-semibold ${on ? '' : 'text-[#626F85]'}`}>{f.label}</span>
                      <Switch on={on} label={`Afficher ${f.label}`} onChange={() => config.toggle(f.id)} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <DashboardConfigSection config={config} />
      </div>
      <Cta primary={{ label: 'Terminé', onClick: onDone }} secondary={{ label: 'Réinitialiser', onClick: config.reset }} />
    </>
  );
}

/* ───────────────────────── Maintenance ───────────────────────── */

function MaintenanceTab({ vehicle, actions }: { vehicle: Vehicle; actions: VehicleCardActions }) {
  const { services, documents } = useMemo(() => getDemoMaintenance(vehicle), [vehicle]);
  const next = [...services].sort((a, b) => a.remainingKm - b.remainingKm)[0];
  const toRenew = documents.filter((d) => d.days < 30).length;
  const openMaintenance = actions.onOpenMaintenance && (() => actions.onOpenMaintenance?.(vehicle));
  const openDocuments = actions.onOpenDocuments && (() => actions.onOpenDocuments?.(vehicle));

  return (
    <>
      <div className="flex items-center gap-3.5 mx-[18px] mt-3.5 px-4 py-3.5 rounded-lg bg-gradient-to-br from-[#FFF7E6] to-[#FFFBF2] border border-[#F8E2B0]">
        <div className="w-11 h-11 rounded-lg bg-[#FDE9B8] flex items-center justify-center shrink-0">
          <Wrench className="w-5 h-5 text-[#92400E]" />
        </div>
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <span className="text-[12.5px] text-[#92400E] font-medium">Prochain entretien</span>
          <span className="text-[15px] font-semibold leading-snug">
            {next.label} · {fmt(next.remainingKm)} km
          </span>
        </div>
        <button
          type="button"
          onClick={openMaintenance}
          disabled={!openMaintenance}
          className="h-[34px] px-3 rounded-[11px] bg-[#17233B] text-white text-[12.5px] font-medium hover:bg-[#1B2A57] disabled:opacity-50"
        >
          Planifier
        </button>
      </div>

      <div className="flex flex-col gap-3.5 px-[18px] pt-4">
        <SectionTitle>Entretien</SectionTitle>
        {services.map((s) => {
          const warn = s.used >= 0.8;
          const color = warn ? FIQ.stopped : s.used >= 0.5 ? FIQ.blue : FIQ.moving;
          return (
            <div key={s.label} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{s.label}</span>
                <span className={warn ? 'text-[#92400E] font-medium' : 'text-[#5B6B8C] font-semibold'}>{fmt(s.remainingKm)} km restants</span>
              </div>
              <div className="h-[7px] rounded bg-[#EEF1F7]" role="progressbar" aria-label={s.label} aria-valuenow={Math.round(s.used * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-[7px] rounded" style={{ width: `${Math.round(s.used * 100)}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5 px-[18px] pt-[18px]">
        <SectionTitle>Documents{toRenew ? ` · ${toRenew} à renouveler` : ''}</SectionTitle>
        {documents.map((d) => {
          const expired = d.days < 0;
          return (
            <div
              key={d.label}
              className={`flex items-center gap-3 px-3.5 py-[11px] rounded-lg border ${
                expired ? 'bg-[#FDECEC] border-[#F8C9CB]' : 'bg-[#FFF7E6] border-[#F8E2B0]'
              }`}
            >
              {expired ? <ShieldAlert className="w-5 h-5 text-[#E5484D] shrink-0" /> : <FileText className="w-5 h-5 text-[#F59E0B] shrink-0" />}
              <div className="flex-1 flex flex-col min-w-0">
                <span className="text-sm font-medium">{d.label}</span>
                <span className={`text-[12.5px] ${expired ? 'text-[#B4343A]' : 'text-[#92400E]'}`}>
                  {expired ? `Expirée depuis ${-d.days} jour${-d.days > 1 ? 's' : ''}` : `Expire dans ${d.days} jours`}
                </span>
              </div>
              <button
                type="button"
                onClick={openDocuments}
                disabled={!openDocuments}
                className={`h-8 px-3 rounded-[10px] border bg-white text-[12.5px] font-medium disabled:opacity-50 ${
                  expired ? 'border-[#F0A9AC] text-[#9B1C22] hover:bg-[#FDECEC]' : 'border-[#EBCB86] text-[#92400E] hover:bg-[#FFF7E6]'
                }`}
              >
                {expired ? 'Renouveler' : 'Voir'}
              </button>
            </div>
          );
        })}
      </div>

      <Cta primary={{ label: 'Ajouter un entretien', onClick: openMaintenance }} secondary={{ label: 'Historique', onClick: openMaintenance }} />
      <DemoNote />
    </>
  );
}

/* ───────────────────────── Alertes ───────────────────────── */

function AlertsTab({
  vehicle,
  alerts,
  actions,
  initialFilter = 'all',
}: {
  vehicle: Vehicle;
  alerts: CardAlert[];
  actions: VehicleCardActions;
  initialFilter?: 'all' | CardAlertGroup;
}) {
  const [filter, setFilter] = useState<'all' | CardAlertGroup>(initialFilter);
  // "Critique" counts critical alerts; every alert also counts in its own group,
  // so the chips match the icon tiles on the Aperçu tab.
  const counts = alerts.reduce<Partial<Record<CardAlertGroup, number>>>((acc, a) => {
    if (a.critical) acc.critique = (acc.critique ?? 0) + 1;
    acc[a.group] = (acc[a.group] ?? 0) + 1;
    return acc;
  }, {});
  const groups = (Object.keys(CARD_ALERT_GROUP_LABEL) as CardAlertGroup[]).filter((g) => counts[g]);
  const visible = alerts.filter((a) => filter === 'all' || (filter === 'critique' ? a.critical : a.group === filter));
  const hasCritical = !!counts.critique;

  if (alerts.length === 0) {
    return (
      <>
        <div className="mx-[18px] mt-4 px-4 py-6 rounded-lg border border-[#E3E9F4] text-center">
          <p className="text-sm font-medium">Aucune alerte active</p>
          <p className="text-[12.5px] text-[#5B6B8C] mt-1">Ce véhicule n’a pas d’alerte en cours.</p>
        </div>
        <Cta
          primary={{ label: 'Centre d’alertes', onClick: actions.onOpenAlerts && (() => actions.onOpenAlerts?.(vehicle)) }}
          secondary={{ label: 'Historique', onClick: actions.onOpenAlertHistory && (() => actions.onOpenAlertHistory?.(vehicle)) }}
        />
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 px-[18px] pt-3.5" role="group" aria-label="Filtrer les alertes">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} label={`Toutes ${alerts.length}`} />
        {groups.map((g) => (
          <FilterChip
            key={g}
            active={filter === g}
            critical={g === 'critique'}
            onClick={() => setFilter(g)}
            label={`${CARD_ALERT_GROUP_LABEL[g]} ${counts[g]}`}
          />
        ))}
      </div>

      <ul className="flex flex-col gap-2.5 px-[18px] pt-3.5">
        {visible.map((a) => (
          <li
            key={a.id}
            className={`flex gap-3 px-3.5 py-3 rounded-lg border ${a.critical ? 'bg-[#FDECEC] border-[#F8C9CB]' : 'border-[#E3E9F4]'}`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                a.critical ? 'bg-[#E5484D] text-white' : a.group === 'documents' ? 'bg-[#F2F6FF] text-[#0848FE]' : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              <AlertGlyph group={a.critical ? 'critique' : a.group} />
            </div>
            <div className="flex flex-col gap-0.5 flex-1 min-w-0">
              <div className="flex justify-between gap-2">
                <span className={`text-sm truncate ${a.critical ? 'font-semibold text-[#9B1C22]' : 'font-medium'}`}>{a.title}</span>
                <span className={`text-xs shrink-0 ${a.critical ? 'text-[#B4343A]' : 'text-[#5B6B8C]'}`}>{a.when}</span>
              </div>
              <span className={`text-[12.5px] ${a.critical ? 'text-[#B4343A]' : 'text-[#5B6B8C]'}`}>{a.message}</span>
            </div>
          </li>
        ))}
      </ul>

      <Cta
        primary={{
          label: hasCritical ? 'Traiter l’alerte critique' : 'Ouvrir le centre d’alertes',
          onClick: actions.onOpenAlerts && (() => actions.onOpenAlerts?.(vehicle)),
        }}
        secondary={{ label: 'Tout lire', onClick: actions.onOpenAlertHistory && (() => actions.onOpenAlertHistory?.(vehicle)) }}
      />
    </>
  );
}

function AlertGlyph({ group }: { group: CardAlertGroup }) {
  const cls = 'w-[18px] h-[18px]';
  switch (group) {
    case 'critique':
      return <AlertTriangle className={cls} />;
    case 'maintenance':
      return <Wrench className={cls} />;
    case 'moteur':
      return <EngineIcon className={cls} />;
    case 'carburant':
      return <FuelDropIcon className={cls} />;
    case 'documents':
      return <FileText className={cls} />;
    case 'zone':
      return <MapPin className={cls} />;
    case 'conduite':
      return <Gauge className={cls} />;
    default:
      return <ShieldAlert className={cls} />;
  }
}

function FilterChip({ label, active, critical, onClick }: { label: string; active: boolean; critical?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-8 px-3 rounded-full text-[13px] inline-flex items-center gap-1 transition-colors ${
        active
          ? 'bg-[#17233B] text-white font-medium'
          : critical
            ? 'border border-[#F8C9CB] bg-[#FDECEC] text-[#9B1C22] font-medium'
            : 'border border-[#DCE3EF] bg-white text-[#5B6B8C] font-semibold hover:text-[#17233B]'
      }`}
    >
      {label}
    </button>
  );
}
