import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { LayoutGrid, Table2 } from 'lucide-react';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import { isExpiring, type ActivityBucket } from './cells';
import { ClientsBiInsights } from './ClientsBiInsights';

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

type Props = {
  /** Tous les clients (sans filtre propriétaire) */
  rows: ClientInfo[];
  owner: string;
  onOwner: (owner: string) => void;
  expiryWindow: number;
  asOf: Date;
  onActivity: (a: ActivityBucket) => void;
  onMonth: (ym: string) => void;
  onOpenClient: (id: number) => void;
};

/**
 * Vue BI de Gestion Clients : répartition réseau par propriétaire.
 * Les étiquettes « Propriétaires » pilotent le même filtre que la liste.
 */
export function ClientsBiPanel({ rows, owner, onOwner, expiryWindow, asOf, onActivity, onMonth, onOpenClient }: Props) {
  const [view, setView] = useState<'cards' | 'table'>('cards');

  const stats = useMemo<OwnerStat[]>(() => {
    const map = new Map<string, OwnerStat>();
    for (const i of rows) {
      const s =
        map.get(i.owner) ??
        { owner: i.owner, color: '', clients: 0, equipments: 0, connected: 0, blocked: 0, expiring: 0 };
      s.clients += 1;
      // Revendeur : ses équipements couvrent tout son réseau → on ne les recompte pas (déjà portés par ses clients)
      if (i.client.type !== 'Revendeur') {
        s.equipments += i.assigned;
        s.connected += i.connected;
      }
      if (!i.active) s.blocked += 1;
      if (isExpiring(i, expiryWindow)) s.expiring += 1;
      map.set(i.owner, s);
    }
    return Array.from(map.values())
      .sort((a, b) => (a.owner.startsWith('Tunav') ? -1 : b.owner.startsWith('Tunav') ? 1 : b.clients - a.clients))
      .map((s, k) => ({ ...s, color: OWNER_COLORS[k % OWNER_COLORS.length] }));
  }, [rows, expiryWindow]);

  const total = rows.length;

  const maxBlockedPct = Math.max(1, ...stats.map((s) => (s.clients ? s.blocked / s.clients : 0)));
  const maxExp = Math.max(1, ...stats.map((s) => s.expiring));
  const pctOf = (a: number, b: number) => (b ? Math.round((a * 100) / b) : 0);

  return (
    <section aria-labelledby="bi-title" className="space-y-4">
      {/* Propriétaires = filtre réseau */}
      <div>
        <div className="mb-2 flex flex-wrap items-baseline gap-2">
          <h2 id="bi-title" className="text-overline uppercase text-text-muted">
            Propriétaires
          </h2>
          <span className="text-mention text-text-muted">Sélectionnez un propriétaire pour filtrer toute la page</span>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrer par propriétaire">
          <OwnerTag label="Tous" count={total} color="#CBD5E1" selected={!owner} onClick={() => onOwner('')} />
          {stats.map((s) => (
            <OwnerTag
              key={s.owner}
              label={s.owner}
              count={s.clients}
              color={s.color}
              selected={owner === s.owner}
              onClick={() => onOwner(owner === s.owner ? '' : s.owner)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-section text-text">Réseau par propriétaire</h3>
            <p className="text-mention text-text-muted">Vue d’ensemble Tunav et revendeurs · cliquez pour filtrer</p>
          </div>
          <div className="inline-flex rounded-control border border-border bg-surface-muted p-0.5" role="tablist" aria-label="Affichage">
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
          </div>
        </div>

        {view === 'cards' ? (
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
                        onClick={(d: { owner?: string }) => d.owner && onOwner(owner === d.owner ? '' : d.owner)}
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
                    <li key={s.owner} className="flex items-center gap-2 text-small">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-text">{s.owner}</span>
                      <span className="font-mono text-text">{s.clients}</span>
                      <span className="w-10 text-right text-mention text-text-muted">{pctOf(s.clients, total)} %</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Équipements par propriétaire */}
            <div className="rounded-card border border-border p-3">
              <h4 className="mb-2 text-small font-medium text-text">Équipements par propriétaire</h4>
              <div className="h-56">
                <ResponsiveContainer>
                  <BarChart data={stats} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                    <CartesianGrid vertical={false} stroke="#F2F6FF" />
                    <XAxis dataKey="owner" tick={{ fontSize: 11, fill: '#6E6E6E' }} interval={0} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#6E6E6E' }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      cursor={{ fill: '#F2F6FF' }}
                      formatter={(v: number, n: string) => [v.toLocaleString('fr-FR'), n === 'connected' ? 'Connectés' : 'Équipements']}
                    />
                    <Bar
                      dataKey="equipments"
                      radius={[4, 4, 0, 0]}
                      className="cursor-pointer"
                      onClick={(d: { owner?: string }) => d.owner && onOwner(owner === d.owner ? '' : d.owner)}
                    >
                      {stats.map((s) => (
                        <Cell key={s.owner} fill={s.color} opacity={!owner || owner === s.owner ? 1 : 0.3} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : null}

        {/* Compléments : renouvellements, activité, clients bloqués (suivent le propriétaire choisi) */}
        {view === 'cards' && (
          <ClientsBiInsights
            rows={owner ? rows.filter((i) => i.owner === owner) : rows}
            asOf={asOf}
            onActivity={onActivity}
            onMonth={onMonth}
            onOpenClient={onOpenClient}
            ownerColor={new Map(stats.map((x) => [x.owner, x.color]))}
          />
        )}

        {/* Synthèse par propriétaire (toujours visible en mode tableau, sous les graphiques sinon) */}
        <div className={view === 'cards' ? 'mt-4' : ''}>
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h4 className="text-small font-medium text-text">Synthèse par propriétaire</h4>
              <p className="text-mention text-text-muted">
                Clients, équipements, connexion, blocages et échéances ≤ {expiryWindow} j · plus la teinte est soutenue, plus la valeur est à
                surveiller · cliquez sur une ligne pour filtrer
              </p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-card border border-border">
            <table className="w-full text-small">
              <thead>
                <tr className="bg-surface-muted text-left text-overline uppercase text-text-muted">
                  <th className="h-row-head px-3">Propriétaire</th>
                  <th className="h-row-head px-3 text-right">Clients</th>
                  <th className="h-row-head px-3 text-right">Équipements</th>
                  <th className="h-row-head px-3 text-center">Connectés</th>
                  <th className="h-row-head px-3 text-center">Bloqués</th>
                  <th className="h-row-head px-3 text-center">Échéances ≤ {expiryWindow} j</th>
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
                      onClick={() => onOwner(owner === s.owner ? '' : s.owner)}
                      className={`cursor-pointer border-t border-border ${TRANSITION} hover:bg-primary-50/60 ${owner === s.owner ? 'bg-primary-50' : ''}`}
                    >
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block truncate text-text">{s.owner}</span>
                            <span className="block text-mention text-text-muted">{direct ? 'Clients directs et revendeurs' : 'Revendeur'}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span className="font-mono text-text">{s.clients.toLocaleString('fr-FR')}</span>
                        <span className="block text-mention text-text-muted">{pctOf(s.clients, total)} % du réseau</span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span className="font-mono text-text">{s.equipments.toLocaleString('fr-FR')}</span>
                        <span className="block text-mention text-text-muted">{s.connected.toLocaleString('fr-FR')} connectés</span>
                      </td>
                      <HeatCell
                        text={s.equipments ? `${conn} %` : '—'}
                        // moins de connexions = plus soutenu
                        level={s.equipments ? (100 - conn) / 40 : 0}
                        rgb="8,72,254"
                        bar={s.equipments ? conn : undefined}
                      />
                      <HeatCell text={`${s.blocked} · ${pctOf(s.blocked, s.clients)} %`} level={bl / maxBlockedPct} rgb="198,40,40" />
                      <HeatCell text={String(s.expiring)} level={s.expiring / maxExp} rgb="180,83,9" />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function OwnerTag({
  label,
  count,
  color,
  selected,
  onClick
}: {
  label: string;
  count: number;
  color: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1 text-small ${FOCUS} ${TRANSITION} ${
        selected ? 'border-primary bg-primary-50 text-primary' : 'border-border bg-surface text-text hover:border-accent'
      }`}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
      {label}
      <span className="text-mention text-text-muted">{count}</span>
    </button>
  );
}

function HeatCell({ text, level, rgb, bar }: { text: string; level: number; rgb: string; bar?: number }) {
  const a = Math.max(0.05, Math.min(1, level)) * 0.28;
  return (
    <td className="px-1.5 py-1.5">
      <div className="rounded-control px-2 py-1.5 text-center font-mono text-text" style={{ background: `rgba(${rgb},${a})` }}>
        {text}
        {bar != null && (
          <div className="mx-auto mt-1 h-1 w-full max-w-[120px] overflow-hidden rounded-pill bg-surface/70" aria-hidden="true">
            <div className="h-full rounded-pill" style={{ width: `${bar}%`, background: `rgb(${rgb})` }} />
          </div>
        )}
      </div>
    </td>
  );
}
