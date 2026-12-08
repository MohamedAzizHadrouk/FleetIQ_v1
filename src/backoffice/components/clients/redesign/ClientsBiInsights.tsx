import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronRight, OctagonAlert, TriangleAlert } from 'lucide-react';
import { StatusTag } from '../../ui/StatusTag';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import { ACTIVITY_LABEL, activityBucket, monthLabel, type ActivityBucket } from './cells';

type Props = {
  /** Clients du périmètre (propriétaire choisi dans la vue BI, sinon tout le réseau) */
  rows: ClientInfo[];
  asOf: Date;
  onActivity: (a: ActivityBucket) => void;
  onPack: (packId: string) => void;
  onMonth: (ym: string) => void;
  onOpenClient: (id: number) => void;
};

const MONTHS = 6;
const ACTIVITY_ORDER: ActivityBucket[] = ['j7', 'j8_30', 'plus30', 'jamais'];
const ACTIVITY_STYLE: Record<ActivityBucket, { color: string; short: string }> = {
  j7: { color: '#1B7F3B', short: '≤ 7 j' },
  j8_30: { color: '#0099FF', short: '8 – 30 j' },
  plus30: { color: '#B45309', short: '> 30 j' },
  jamais: { color: '#C62828', short: 'Jamais' }
};
const PACK_COLORS = ['#0848FE', '#0099FF', '#059669', '#D97706', '#7C3AED', '#777777'];

const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

/**
 * Compléments BI : chaque bloc répond à une question d’action
 * et un clic filtre la liste (ou ouvre la fiche).
 */
export function ClientsBiInsights({ rows, asOf, onActivity, onPack, onMonth, onOpenClient }: Props) {
  /* 1. Échéances des 6 prochains mois (clients encore actifs) */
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

  /* 2. Activité des utilisateurs */
  const activity = useMemo(() => {
    const n: Record<ActivityBucket, number> = { j7: 0, j8_30: 0, plus30: 0, jamais: 0 };
    rows.forEach((i) => (n[activityBucket(i, asOf)] += 1));
    return n;
  }, [rows, asOf]);

  /* 3. Répartition par pack (clients finaux) */
  const packs = useMemo(() => {
    const m = new Map<number, { id: number; name: string; clients: number; equipments: number }>();
    for (const i of rows) {
      if (i.client.type === 'Revendeur') continue;
      for (const p of i.packs) {
        const s = m.get(p.packId) ?? { id: p.packId, name: p.name, clients: 0, equipments: 0 };
        s.clients += 1;
        s.equipments += p.equipments;
        m.set(p.packId, s);
      }
    }
    return Array.from(m.values()).sort((a, b) => b.equipments - a.equipments);
  }, [rows]);
  const maxPackEq = Math.max(1, ...packs.map((p) => p.equipments));

  /* 4. Clients prioritaires (motifs calculés par computeClients) */
  const priority = useMemo(() => {
    const rank = { Critique: 0, 'À risque': 1, 'À surveiller': 2, OK: 3 } as const;
    const list = rows
      .filter((i) => i.priority === 'Critique' || i.priority === 'À risque')
      // Critiques d’abord ; parmi eux, ceux qu’on peut encore sauver (pas encore bloqués) passent devant
      .sort(
        (a, b) =>
          rank[a.priority] - rank[b.priority] ||
          Number(!a.active) - Number(!b.active) ||
          (a.daysToExpiry ?? 9999) - (b.daysToExpiry ?? 9999)
      );
    return {
      critique: rows.filter((i) => i.priority === 'Critique').length,
      risque: rows.filter((i) => i.priority === 'À risque').length,
      top: list.slice(0, 6)
    };
  }, [rows]);

  const pct = (a: number) => (rows.length ? Math.round((a * 100) / rows.length) : 0);

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      {/* 1. Renouvellements */}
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

      {/* 2. Activité */}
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

      {/* 3. Packs */}
      <Block title="Répartition par pack" hint="Clients finaux et équipements par offre · cliquez pour filtrer">
        {packs.length === 0 ? (
          <p className="py-6 text-center text-small text-text-muted">Aucun pack affecté dans ce périmètre.</p>
        ) : (
          <ul className="space-y-2">
            {packs.map((p, k) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onPack(String(p.id))}
                  className={`w-full rounded-control px-2 py-1.5 text-left ${FOCUS} ${TRANSITION} hover:bg-primary-50/60`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-small">
                    <span className="text-text">{p.name}</span>
                    <span className="text-mention text-text-muted">
                      <span className="font-mono text-text">{p.equipments.toLocaleString('fr-FR')}</span> équip. · {p.clients} client(s)
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-pill bg-surface-muted" aria-hidden="true">
                    <div
                      className="h-full rounded-pill"
                      style={{ width: `${Math.max(3, (p.equipments * 100) / maxPackEq)}%`, background: PACK_COLORS[k % PACK_COLORS.length] }}
                    />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Block>

      {/* 4. Priorités */}
      <Block
        title="Clients prioritaires"
        hint="Blocage proche, équipements jamais connectés, inactivité… · cliquez pour ouvrir la fiche"
        right={
          <div className="flex gap-1.5">
            <StatusTag label={`${priority.critique} critiques`} family="danger" icon={OctagonAlert} />
            <StatusTag label={`${priority.risque} à risque`} family="warning" icon={TriangleAlert} />
          </div>
        }
      >
        {priority.top.length === 0 ? (
          <p className="py-6 text-center text-small text-text-muted">Aucun client prioritaire dans ce périmètre.</p>
        ) : (
          <ul className="divide-y divide-border rounded-card border border-border">
            {priority.top.map((i) => (
              <li key={i.client.id}>
                <button
                  type="button"
                  onClick={() => onOpenClient(i.client.id)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left ${FOCUS} ${TRANSITION} hover:bg-primary-50/60`}
                >
                  <span
                    className={`h-8 w-1 shrink-0 rounded-pill ${i.priority === 'Critique' ? 'bg-danger' : 'bg-warning'}`}
                    aria-label={i.priority}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-small text-text">{i.client.name}</p>
                    <p className="truncate text-mention text-text-muted">
                      {i.reasons[0]?.reason} → {i.reasons[0]?.action}
                    </p>
                  </div>
                  <span className="text-mention text-text-muted max-sm:hidden">{i.owner}</span>
                  <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  );
}

function Block({ title, hint, right, children }: { title: string; hint: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border p-3">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-small font-medium text-text">{title}</h4>
          <p className="text-mention text-text-muted">{hint}</p>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}
