import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, ChevronRight } from 'lucide-react';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import { ACTIVITY_LABEL, activityBucket, clientState, monthLabel, type ActivityBucket, type ClientState } from './cells';

type Props = {
  /** Clients directs Tunav. */
  rows: ClientInfo[];
  asOf: Date;
  onActivity: (a: ActivityBucket) => void;
  onMonth: (ym: string) => void;
  onEquipmentClient?: (clientId: number) => void;
  onStatusOwner: (owner: string, status: ClientState) => void;
};

const MONTHS = 6;
const CLIENT_STATUSES: { key: ClientState; label: string; color: string }[] = [
  { key: 'blocked', label: 'Bloqués', color: '#C62828' },
  { key: 'active', label: 'Actifs', color: '#1B7F3B' },
  { key: 'inactive', label: 'Non actifs', color: '#B45309' }
];
const formatCount = new Intl.NumberFormat('fr-FR');
const formatShare = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 });
const ACTIVITY_ORDER: ActivityBucket[] = ['j7', 'j8_30', 'plus30', 'jamais'];
const ACTIVITY_STYLE: Record<ActivityBucket, { color: string; short: string }> = {
  j7: { color: '#1B7F3B', short: '≤ 7 j' },
  j8_30: { color: '#0099FF', short: '8 – 30 j' },
  plus30: { color: '#B45309', short: '> 30 j' },
  jamais: { color: '#C62828', short: 'Jamais' }
};

const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

/**
 * Compléments BI : chaque bloc répond à une question d’action
 * et permet de filtrer la liste.
 */
export function ClientsBiInsights({ rows, asOf, onActivity, onMonth, onEquipmentClient, onStatusOwner }: Props) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ClientRenewals rows={rows} asOf={asOf} onMonth={onMonth} />
      <ClientActivity rows={rows} asOf={asOf} onActivity={onActivity} />
      <ClientStatusBreakdown
        rows={rows}
        asOf={asOf}
        onStatusOwner={onStatusOwner}
      />
      {onEquipmentClient && <ClientEquipmentChart rows={rows} onClient={onEquipmentClient} />}
    </div>
  );
}

function ClientActivity({ rows, asOf, onActivity }: Pick<Props, 'rows' | 'asOf' | 'onActivity'>) {
  const activity = useMemo(() => {
    const n: Record<ActivityBucket, number> = { j7: 0, j8_30: 0, plus30: 0, jamais: 0 };
    rows.forEach((i) => (n[activityBucket(i, asOf)] += 1));
    return n;
  }, [rows, asOf]);
  const pct = (a: number) => (rows.length ? Math.round((a * 100) / rows.length) : 0);

  return (
    <Block title="Activité des utilisateurs" hint="Dernière connexion à la plateforme · cliquez pour filtrer">
      <div className="mb-3 flex h-3 w-full overflow-hidden rounded-pill bg-surface-muted" aria-hidden="true">
        {ACTIVITY_ORDER.map((k) => (
          <span key={k} style={{ width: `${pct(activity[k])}%`, background: ACTIVITY_STYLE[k].color }} />
        ))}
      </div>
      <ul className="space-y-1">
        {ACTIVITY_ORDER.map((k) => (
          <li key={k}>
            <button
              type="button"
              onClick={() => onActivity(k)}
              className={`flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left text-small ${FOCUS} ${TRANSITION} hover:bg-primary-50/60`}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: ACTIVITY_STYLE[k].color }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-text">{ACTIVITY_LABEL[k]}</span>
              <span className="font-mono text-text">{activity[k]}</span>
              <span className="w-10 text-right text-mention text-text-muted">{pct(activity[k])} %</span>
            </button>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function ClientRenewals({ rows, asOf, onMonth }: Pick<Props, 'rows' | 'asOf' | 'onMonth'>) {
  const months = useMemo(() => {
    const list = Array.from({ length: MONTHS }, (_, k) => {
      const d = new Date(asOf.getFullYear(), asOf.getMonth() + k, 1);
      return { key: ym(d), label: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''), clients: 0, equipments: 0 };
    });
    const idx = new Map(list.map((m, k) => [m.key, k]));
    for (const i of rows) {
      if (!i.active || !i.client.expiry) continue;
      const k = idx.get(i.client.expiry.slice(0, 7));
      if (k == null) continue;
      list[k].clients += 1;
      list[k].equipments += i.client.type === 'Revendeur' ? 0 : i.assigned;
    }
    return list;
  }, [rows, asOf]);
  const totalRenew = months.reduce((t, m) => t + m.clients, 0);
  const renewEq = months.reduce((t, m) => t + m.equipments, 0);

  return (
    <Block
      title={`Échéances des ${MONTHS} prochains mois`}
      hint={`${totalRenew} client(s) à renouveler · ${renewEq.toLocaleString('fr-FR')} équipement(s) concernés · cliquez sur un mois`}
    >
      <div className="h-48">
        <ResponsiveContainer>
          <BarChart data={months} margin={{ top: 16, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} stroke="#F2F6FF" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6E6E6E' }} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ fill: '#F2F6FF' }}
              labelFormatter={(_, p) => (p?.[0] ? monthLabel(String(p[0].payload.key)) : '')}
              formatter={(v: number, n: string) => [v, n === 'clients' ? 'Clients à renouveler' : n]}
            />
            <Bar
              dataKey="clients"
              radius={[4, 4, 0, 0]}
              className="cursor-pointer"
              label={{ position: 'top', fontSize: 11, fill: '#3F3F3F' }}
              onClick={(d: { key?: string }) => d.key && onMonth(d.key)}
            >
              {months.map((m, k) => (
                <Cell key={m.key} fill={k === 0 ? '#B45309' : '#0848FE'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-mention text-text-muted">Mois en cours en orange : renouvellements urgents.</p>
    </Block>
  );
}

function ClientEquipmentChart({ rows, onClient }: { rows: ClientInfo[]; onClient: (clientId: number) => void }) {
  const ranked = useMemo(
    () => [...rows].sort((a, b) => b.assigned - a.assigned || a.client.name.localeCompare(b.client.name, 'fr')),
    [rows]
  );
  const maxAssigned = Math.max(1, ranked[0]?.assigned ?? 0);

  return (
    <Block title="Équipements par client" hint="Parc des clients directs Tunav · cliquez sur un client pour ouvrir sa fiche">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-mention text-text-muted">
        <span className="flex flex-wrap gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />Connectés</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-neutral-400" aria-hidden="true" />Hors ligne</span>
        </span>
        <span className="pr-2">Connectés / affectés</span>
      </div>
      <ul aria-label="Parc par client, classé par nombre d’équipements affectés" className="max-h-64 space-y-1 overflow-y-auto p-1">
        {ranked.map(({ client, connected, assigned }) => (
          <li key={client.id}>
            <button
              type="button"
              onClick={() => onClient(client.id)}
              aria-label={`${client.name} · ${formatCount.format(connected)} connectés sur ${formatCount.format(assigned)} affectés. Ouvrir la fiche`}
              className={`grid w-full grid-cols-[minmax(0,1fr)_minmax(48px,1fr)_auto] items-center gap-2 rounded-control px-2 py-2 text-left text-small hover:bg-primary-50 ${FOCUS} ${TRANSITION}`}
            >
              <span className="min-w-0 break-words text-text">{client.name}</span>
              <span className="flex h-2.5 overflow-hidden rounded-pill bg-surface-muted" aria-hidden="true">
                <span className="bg-primary" style={{ width: `${(connected / maxAssigned) * 100}%` }} />
                <span className="bg-neutral-400" style={{ width: `${((assigned - connected) / maxAssigned) * 100}%` }} />
              </span>
              <span className="min-w-[5ch] whitespace-nowrap text-right font-mono text-text">{formatCount.format(connected)} / {formatCount.format(assigned)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function ClientStatusBreakdown({ rows, asOf, onStatusOwner }: Pick<Props, 'rows' | 'asOf' | 'onStatusOwner'>) {
  const [selected, setSelected] = useState<ClientState>('blocked');
  const groups = useMemo(() => {
    const byStatus: Record<ClientState, number> = { blocked: 0, active: 0, inactive: 0 };
    for (const row of rows) {
      byStatus[clientState(row, asOf)] += 1;
    }

    return CLIENT_STATUSES.map((status) => {
      const count = byStatus[status.key];
      return { ...status, count, share: formatShare.format(rows.length ? count / rows.length : 0) };
    });
  }, [rows, asOf]);
  const selectedGroup = groups.find((group) => group.key === selected) ?? groups[0];
  const segments = groups.filter((group) => group.count > 0);
  const owner = rows[0]?.owner ?? 'Tunav (direct)';

  return (
    <Block title="Répartition des clients par statut" hint="Sélectionnez un statut puis le réseau Tunav pour afficher ses clients.">
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(172px,1fr)_minmax(0,1.35fr)]">
        <div className="min-w-0">
          <div className="relative mx-auto h-40 w-40">
            {segments.length ? (
              <div className="h-full w-full" aria-hidden="true">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={segments}
                      dataKey="count"
                      nameKey="label"
                      innerRadius="61%"
                      outerRadius="100%"
                      paddingAngle={segments.length > 1 ? 2 : 0}
                      stroke="none"
                      isAnimationActive={false}
                      rootTabIndex={-1}
                      className="cursor-pointer"
                      onClick={(_, index) => setSelected(segments[index].key)}
                    >
                      {segments.map((segment) => (
                        <Cell key={segment.key} fill={segment.color} opacity={selected === segment.key ? 1 : 0.55} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="absolute inset-2 rounded-full border-[25px] border-surface-muted" aria-hidden="true" />
            )}
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <span className="font-mono text-[24px] leading-none text-text">{formatCount.format(rows.length)}</span>
              <span className="text-mention text-text-muted">{rows.length === 1 ? 'client' : 'clients'}</span>
            </div>
          </div>

          <ul className="mt-3 space-y-1" aria-label="Statuts des clients">
            {groups.map((group) => (
              <li key={group.key}>
                <button
                  type="button"
                  aria-pressed={selected === group.key}
                  onClick={() => setSelected(group.key)}
                  className={`flex w-full items-center gap-2 rounded-control border px-2 py-1.5 text-left text-small ${FOCUS} ${TRANSITION} ${
                    selected === group.key ? 'border-primary-200 bg-primary-50 font-semibold' : 'border-transparent hover:bg-surface-muted'
                  }`}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: group.color }} aria-hidden="true" />
                  <span className="flex-1 text-text">{group.label}</span>
                  <span className="font-mono text-text">{formatCount.format(group.count)}</span>
                  <span className="min-w-14 text-right text-mention text-text-muted">{group.share}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 overflow-hidden rounded-card border border-border">
          <h5 className="flex items-center gap-2 border-b border-border px-3 py-2 text-small font-medium text-text" aria-live="polite">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: selectedGroup.color }} aria-hidden="true" />
            {selectedGroup.label} · {formatCount.format(selectedGroup.count)}
          </h5>
          <table className="w-full table-fixed text-small">
            <caption className="sr-only">Nombre de clients Tunav pour le statut sélectionné</caption>
            <thead>
              <tr className="bg-surface-muted text-left text-overline uppercase text-text-muted">
                <th scope="col" className="h-row-head px-3 font-semibold">Réseau</th>
                <th scope="col" className="h-row-head pl-5 pr-3 font-semibold">Nombre de clients</th>
              </tr>
            </thead>
            <tbody>
              {selectedGroup.count ? (
                <tr className="h-row border-t border-border">
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      aria-label={`Afficher les clients ${selectedGroup.label.toLowerCase()} de ${owner}`}
                      onClick={() => onStatusOwner(owner, selectedGroup.key)}
                      className={`flex max-w-full items-center gap-1.5 rounded-control text-left font-medium text-text hover:text-primary ${FOCUS}`}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-pill border border-primary-200 bg-primary-50 px-2 py-0.5 text-mention text-primary">
                        <Building2 size={12} className="shrink-0" aria-hidden="true" /> Tunav · direct
                      </span>
                      <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
                    </button>
                  </td>
                  <td className="py-2 pl-5 pr-3 text-left font-mono text-text">{formatCount.format(selectedGroup.count)}</td>
                </tr>
              ) : (
                <tr><td colSpan={2} className="px-3 py-6 text-center text-text-muted">Aucun client pour ce statut.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Block>
  );
}

function Block({
  title,
  hint,
  children
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-card border border-border p-3">
      <div className="mb-2">
        <h4 className="text-small font-medium text-text">{title}</h4>
        <p className="text-mention text-text-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}
