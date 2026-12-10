import { useMemo, useState, type ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type LabelProps } from 'recharts';
import { LayoutGrid, Table2 } from 'lucide-react';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import { isExpiring, type ActivityBucket, type ClientState } from './cells';
import { ClientsBiInsights } from './ClientsBiInsights';
import { clientGroup } from './clientScopes';

/** Couleurs propriétaires (reprises de la vue BI précédente pour garder les repères). */
const OWNER_COLORS = ['#64748B', '#0848FE', '#D97706', '#059669', '#DB2777', '#7C3AED', '#0891B2', '#65A30D', '#0099FF', '#777777'];

type OwnerStat = {
  owner: string;
  color: string;
  clients: number;
  equipments: number;
  connected: number;
  blocked: number;
  expiring: number;
};

export type NetworkMetric = 'clients' | 'assigned' | 'connected' | 'offline' | 'blocked' | 'expiring';

type Props = {
  /** Comptes de la vue sélectionnée avant filtre de propriétaire ou de réseau. */
  rows: ClientInfo[];
  owner: string;
  byReseller: boolean;
  singleNetwork: boolean;
  onMetric: (owner: string, metric: NetworkMetric) => void;
  onStatusOwner: (owner: string, status: ClientState) => void;
  expiryWindow: number;
  asOf: Date;
  onActivity: (a: ActivityBucket) => void;
  onMonth: (ym: string) => void;
  onEquipmentClient?: (clientId: number) => void;
};

/** Vue BI de Gestion Clients : répartition réseau par propriétaire. */
export function ClientsBiPanel({ rows, owner, byReseller, singleNetwork, onMetric, onStatusOwner, expiryWindow, asOf, onActivity, onMonth, onEquipmentClient }: Props) {
  const [view, setView] = useState<'cards' | 'table'>('cards');

  const stats = useMemo<OwnerStat[]>(() => {
    const map = new Map<string, OwnerStat>();
    for (const i of rows) {
      const group = clientGroup(i, byReseller);
      const s =
        map.get(group) ??
        { owner: group, color: '', clients: 0, equipments: 0, connected: 0, blocked: 0, expiring: 0 };
      s.clients += 1;
      // Revendeur : ses équipements couvrent tout son réseau → on ne les recompte pas (déjà portés par ses clients)
      if (i.client.type !== 'Revendeur') {
        s.equipments += i.assigned;
        s.connected += i.connected;
      }
      if (!i.active) s.blocked += 1;
      if (isExpiring(i, expiryWindow)) s.expiring += 1;
      map.set(group, s);
    }
    return Array.from(map.values())
      .sort((a, b) => (a.owner.startsWith('Tunav') ? -1 : b.owner.startsWith('Tunav') ? 1 : b.clients - a.clients))
      .map((s, k) => ({ ...s, color: OWNER_COLORS[k % OWNER_COLORS.length] }));
  }, [rows, expiryWindow, byReseller]);

  const scopedRows = useMemo(() => (owner ? rows.filter((i) => clientGroup(i, byReseller) === owner) : rows), [rows, owner, byReseller]);
  const total = rows.length;
  const isDirectTunav = singleNetwork && !byReseller;
  const showTableTab = !singleNetwork || isDirectTunav;
  const showCharts = !singleNetwork && view === 'cards';

  const maxBlockedPct = Math.max(1, ...stats.map((s) => (s.clients ? s.blocked / s.clients : 0)));
  const maxExp = Math.max(1, ...stats.map((s) => s.expiring));
  const pctOf = (a: number, b: number) => (b ? Math.round((a * 100) / b) : 0);

  return (
    <section aria-labelledby="bi-title">
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 id="bi-title" className="text-section text-text">
              {singleNetwork ? (byReseller ? 'Analyse de votre réseau' : 'Analyse des clients directs Tunav') : byReseller ? 'Comparaison des réseaux revendeurs' : 'Réseau par revendeur'}
            </h3>
            <p className="text-mention text-text-muted">Sélectionnez une valeur pour afficher les clients correspondants.</p>
          </div>
          {showTableTab && <div className="inline-flex rounded-control border border-border bg-surface-muted p-0.5" role="tablist" aria-label="Affichage">
            {(
              [
                ['cards', 'Graphiques', LayoutGrid],
                ['table', 'Tableau', Table2]
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                onClick={() => setView(id)}
                className={`inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 text-mention ${FOCUS} ${TRANSITION} ${
                  view === id ? 'bg-surface text-primary shadow-card' : 'text-text-muted hover:text-text'
                }`}
              >
                <Icon size={14} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>}
        </div>

        {showCharts ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Répartition des clients */}
            <div className="rounded-card border border-border p-3">
              <h4 className="mb-2 text-small font-medium text-text">Répartition des clients</h4>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="relative h-44 w-44 shrink-0">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={stats}
                        dataKey="clients"
                        nameKey="owner"
                        innerRadius="62%"
                        outerRadius="100%"
                        paddingAngle={1}
                        stroke="none"
                        onClick={(_, index) => onMetric(stats[index].owner, 'clients')}
                        className="cursor-pointer"
                      >
                        {stats.map((s) => (
                          <Cell key={s.owner} fill={s.color} opacity={!owner || owner === s.owner ? 1 : 0.3} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number, n: string) => [`${v} clients`, n]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                    <div>
                      <p className="font-mono text-[24px] leading-none text-text">{total}</p>
                      <p className="text-mention text-text-muted">clients</p>
                    </div>
                  </div>
                </div>
                <ul className="w-full space-y-1.5">
                  {stats.map((s) => (
                    <li key={s.owner}>
                      <button
                        type="button"
                        onClick={() => onMetric(s.owner, 'clients')}
                        className={`flex w-full items-center gap-2 rounded-control px-1 py-0.5 text-left text-small hover:bg-primary-50 ${FOCUS} ${TRANSITION}`}
                      >
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-text">{s.owner}</span>
                        <span className="font-mono text-text">{s.clients}</span>
                        <span className="w-10 text-right text-mention text-text-muted">{pctOf(s.clients, total)} %</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <NetworkEquipmentChart stats={stats} owner={owner} byReseller={byReseller} onMetric={onMetric} />
          </div>
        ) : null}

        {view === 'cards' && (
          <ClientsBiInsights
            rows={scopedRows}
            asOf={asOf}
            onActivity={onActivity}
            onMonth={onMonth}
            onEquipmentClient={onEquipmentClient}
            owner={owner}
            byReseller={byReseller}
            onStatusOwner={onStatusOwner}
            ownerColor={new Map(stats.map((x) => [x.owner, x.color]))}
          />
        )}

        {showTableTab && view === 'table' && <div>
          <h4 className="mb-2 text-small font-medium text-text">{isDirectTunav ? 'Synthèse des clients directs Tunav' : byReseller ? 'Synthèse par réseau revendeur' : 'Synthèse par revendeur'}</h4>
          <div className="overflow-x-auto rounded-card border border-border">
            <table className="w-full text-small">
              <thead>
                <tr className="bg-surface-muted text-left text-overline uppercase text-text-muted">
                  <th scope="col" className="h-row-head px-3">{byReseller || isDirectTunav ? 'Réseau' : 'Revendeur'}</th>
                  <th scope="col" className="h-row-head px-3 text-right">Clients</th>
                  <th scope="col" className="h-row-head px-3 text-right">Équipements</th>
                  <th scope="col" className="h-row-head px-3 text-center">Connectés</th>
                  <th scope="col" className="h-row-head px-3 text-center">Bloqués</th>
                  {isDirectTunav && <th scope="col" className="h-row-head whitespace-nowrap px-3 text-center">Échéances ≤ {expiryWindow} j</th>}
                </tr>
              </thead>
              <tbody>
                {stats.map((s) => {
                  const conn = pctOf(s.connected, s.equipments);
                  const bl = s.clients ? s.blocked / s.clients : 0;
                  const direct = s.owner.startsWith('Tunav');
                  return (
                    <tr
                      key={s.owner}
                      className={`border-t border-border ${owner === s.owner ? 'bg-primary-50/50' : ''}`}
                    >
                      <NetworkCell label={`Clients de ${s.owner}`} onClick={() => onMetric(s.owner, 'clients')}>
                        <span className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block truncate text-text">{s.owner}</span>
                            <span className="block text-mention text-text-muted">{isDirectTunav ? 'Clients directs' : byReseller ? 'Réseau revendeur' : direct ? 'Clients directs et revendeurs' : 'Revendeur'}</span>
                          </span>
                        </span>
                      </NetworkCell>
                      <NetworkCell label={`Tous les clients de ${s.owner}`} onClick={() => onMetric(s.owner, 'clients')} align="text-right">
                        <span className="font-mono text-text">{s.clients.toLocaleString('fr-FR')}</span>
                        <span className="block text-mention text-text-muted">{pctOf(s.clients, total)} % du réseau</span>
                      </NetworkCell>
                      <NetworkCell label={`Clients avec au moins un équipement affecté · ${s.owner}`} onClick={() => onMetric(s.owner, 'assigned')} align="text-right">
                        <span className="font-mono text-text">{s.equipments.toLocaleString('fr-FR')}</span>
                      </NetworkCell>
                      <NetworkCell label={`Clients avec au moins un équipement connecté · ${s.owner}`} onClick={() => onMetric(s.owner, 'connected')} align="text-center">
                        <HeatValue
                          text={s.equipments ? `${conn} %` : '—'}
                          level={s.equipments ? (100 - conn) / 40 : 0}
                          rgb="8,72,254"
                          bar={s.equipments ? conn : undefined}
                        />
                        <span className="block text-mention text-text-muted">{s.connected.toLocaleString('fr-FR')} équipements</span>
                      </NetworkCell>
                      <NetworkCell label={`Clients bloqués · ${s.owner}`} onClick={() => onMetric(s.owner, 'blocked')} align="text-center">
                        <HeatValue text={`${s.blocked} · ${pctOf(s.blocked, s.clients)} %`} level={bl / maxBlockedPct} rgb="198,40,40" />
                      </NetworkCell>
                      {isDirectTunav && (
                        <NetworkCell label={`Clients à échéance sous ${expiryWindow} jours · ${s.owner}`} onClick={() => onMetric(s.owner, 'expiring')} align="text-center">
                          <HeatValue text={String(s.expiring)} level={s.expiring / maxExp} rgb="180,83,9" />
                        </NetworkCell>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>}
      </div>
    </section>
  );
}

const equipmentCount = new Intl.NumberFormat('fr-FR');
const equipmentShare = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 });
const equipmentStates = [
  { metric: 'connected', label: 'Connectés', fill: 'var(--tunav-primary, #0848FE)', color: 'bg-primary' },
  { metric: 'offline', label: 'Déconnectés', fill: 'var(--tunav-warning, #B45309)', color: 'bg-warning' }
] as const;

function equipmentSegmentLabel(box: LabelProps['viewBox'], count: number, total: number, right: boolean, color: string) {
  if (!count || !box || !('x' in box) || box.x == null || box.y == null || box.width == null || box.height == null) return null;

  const { x, y, width, height } = box;
  const countLabel = equipmentCount.format(count);
  const shareLabel = equipmentShare.format(count / total);
  const centerY = y + height / 2;
  const inside = height >= 27;
  const compactLabel = `${countLabel} · ${shareLabel}`;

  if (!inside && height >= 15 && compactLabel.length * 6 <= width - 4) {
    return (
      <text className="font-mono" x={x + width / 2} y={centerY} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={10} fontWeight={600} pointerEvents="none" aria-hidden="true">
        {compactLabel}
      </text>
    );
  }

  const edgeX = right ? x + width : x;
  const labelX = inside ? x + width / 2 : edgeX + (right ? 8 : -8);
  const labelY = inside ? centerY : Math.max(16, centerY - 8);

  return (
    <g pointerEvents="none" aria-hidden="true">
      {!inside && <line x1={edgeX} y1={centerY} x2={labelX} y2={labelY} stroke={color} strokeWidth={1} />}
      <text className="font-mono" x={labelX} y={labelY - 2} textAnchor={inside ? 'middle' : right ? 'start' : 'end'} fill={inside ? '#fff' : color} fontSize={12} fontWeight={600}>
        <tspan x={labelX}>{countLabel}</tspan>
        <tspan x={labelX} dy={12} fontSize={10}>{shareLabel}</tspan>
      </text>
    </g>
  );
}

function NetworkEquipmentChart({ stats, owner, byReseller, onMetric }: Pick<Props, 'owner' | 'byReseller' | 'onMetric'> & { stats: OwnerStat[] }) {
  const data = stats.map((s) => ({ ...s, offline: s.equipments - s.connected }));
  const title = byReseller ? 'Équipements par réseau' : 'Équipements par revendeur';

  return (
    <div className="min-w-0 rounded-card border border-border p-3">
      <h4 className="mb-3 text-small font-medium text-text">{title}</h4>
      <div className="overflow-x-auto" role="group" aria-label={title}>
        <div className="h-56" style={{ minWidth: Math.max(270, data.length * 146 + 44) }}>
          <ResponsiveContainer>
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#F2F6FF" />
              <XAxis dataKey="owner" interval={0} tick={{ fontSize: 11, fill: '#6E6E6E' }} tickLine={false} axisLine={false} />
              <YAxis width={36} allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: '#F2F6FF' }} />
              {equipmentStates.map(({ metric, label, fill }) => (
                <Bar
                  key={metric}
                  dataKey={metric}
                  name={label}
                  stackId="equipment"
                  maxBarSize={60}
                  fill={fill}
                  className="cursor-pointer"
                  onClick={(entry: { owner?: string; payload?: { owner?: string } }) => {
                    const name = entry.owner ?? entry.payload?.owner;
                    if (name) onMetric(name, metric);
                  }}
                >
                  {data.map((s) => (
                    <Cell
                      key={s.owner}
                      stroke={owner === s.owner ? '#172554' : undefined}
                      className="focus-visible:stroke-text focus-visible:stroke-2"
                      role={s[metric] ? 'button' : undefined}
                      tabIndex={s[metric] ? 0 : undefined}
                      aria-label={s[metric] ? `${s.owner} · ${label} · ${equipmentCount.format(s[metric])} · ${equipmentShare.format(s[metric] / s.equipments)}` : undefined}
                      onKeyDown={(event) => {
                        if (s[metric] && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault();
                          onMetric(s.owner, metric);
                        }
                      }}
                    />
                  ))}
                  <LabelList
                    dataKey={metric}
                    content={({ index, viewBox }) => {
                      const entry = index == null ? undefined : data[index];
                      return entry ? equipmentSegmentLabel(viewBox, entry[metric], entry.equipments, metric === 'offline', fill) : null;
                    }}
                  />
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <ul aria-label="Légende des couleurs" className="mt-1 flex flex-wrap justify-center gap-x-5 gap-y-1 text-small text-text">
        {equipmentStates.map(({ metric, label, color }) => (
          <li key={metric} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NetworkCell({ label, onClick, align = 'text-left', children }: {
  label: string;
  onClick: () => void;
  align?: string;
  children: ReactNode;
}) {
  return (
    <td className="p-1.5">
      <button
        type="button"
        title={label}
        onClick={onClick}
        className={`block min-h-10 w-full rounded-control px-1.5 py-1 hover:bg-primary-100 hover:underline ${align} ${FOCUS} ${TRANSITION}`}
      >
        <span className="sr-only">{label} · </span>
        {children}
      </button>
    </td>
  );
}

function HeatValue({ text, level, rgb, bar }: { text: string; level: number; rgb: string; bar?: number }) {
  const a = Math.max(0.05, Math.min(1, level)) * 0.28;
  return (
    <span className="block rounded-control px-2 py-1.5 font-mono text-text" style={{ background: `rgba(${rgb},${a})` }}>
      {text}
      {bar != null && (
        <span className="mx-auto mt-1 block h-1 max-w-[120px] overflow-hidden rounded-pill bg-surface/70" aria-hidden="true">
          <span className="block h-full rounded-pill" style={{ width: `${bar}%`, background: `rgb(${rgb})` }} />
        </span>
      )}
    </span>
  );
}
