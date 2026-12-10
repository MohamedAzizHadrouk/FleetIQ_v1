import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, ChevronLeft, ChevronRight, Lock, ShieldCheck, Store } from 'lucide-react';
import { StatusTag } from '../../ui/StatusTag';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import { ACTIVITY_LABEL, activityBucket, frIsoDate, initials, monthLabel, type ActivityBucket } from './cells';

type Props = {
  /** Clients du périmètre (propriétaire choisi dans la vue BI, sinon tout le réseau) */
  rows: ClientInfo[];
  asOf: Date;
  onActivity: (a: ActivityBucket) => void;
  onMonth: (ym: string) => void;
  onOpenClient: (id: number) => void;
  /** Couleur de chaque propriétaire (même repère que la vue BI) */
  ownerColor: Map<string, string>;
};

const MONTHS = 6;
const BLOCKED_PAGE = 5;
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
 * et un clic filtre la liste (ou ouvre la fiche).
 */
export function ClientsBiInsights({ rows, asOf, onActivity, onMonth, onOpenClient, ownerColor }: Props) {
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

  /* 4. Clients bloqués : les plus récemment bloqués d’abord */
  const blocked = useMemo(() => {
    const list = rows
      .filter((i) => !i.active)
      .sort((a, b) => (b.client.expiry ?? '').localeCompare(a.client.expiry ?? '') || a.client.name.localeCompare(b.client.name));
    return {
      list,
      total: list.length,
      direct: list.filter((i) => i.owner.startsWith('Tunav')).length,
      equipments: list.reduce((t, i) => t + (i.client.type === 'Revendeur' ? 0 : i.assigned), 0)
    };
  }, [rows]);

  // Pagination des clients bloqués (revient à la page 1 quand le périmètre change)
  const [bPage, setBPage] = useState(1);
  useEffect(() => setBPage(1), [rows]);
  const bPages = Math.max(1, Math.ceil(blocked.total / BLOCKED_PAGE));
  const bCur = Math.min(bPage, bPages);
  const bRows = blocked.list.slice((bCur - 1) * BLOCKED_PAGE, bCur * BLOCKED_PAGE);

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

      {/* 3. Clients bloqués : tableau compact, une ligne par client, pagination quand la liste s’allonge */}
      <Block
        wide
        title="Clients bloqués"
        hint={
          blocked.total
            ? `${blocked.direct} direct(s) Tunav · ${blocked.total - blocked.direct} chez des revendeurs · ${blocked.equipments.toLocaleString('fr-FR')} équipement(s) concernés · cliquez sur un client pour ouvrir sa fiche`
            : 'Accès suspendu (paiement ou abonnement expiré)'
        }
        right={<StatusTag label={`${blocked.total} bloqué${blocked.total > 1 ? 's' : ''}`} family="danger" icon={Lock} />}
      >
        {blocked.total === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-success-50 text-success" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <p className="text-small text-text-muted">Aucun client bloqué dans ce périmètre.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-card border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-small">
                <thead>
                  <tr className="bg-surface-muted text-left text-overline uppercase text-text-muted">
                    <th className="h-row-head px-3 font-semibold">Client</th>
                    <th className="h-row-head px-3 font-semibold">Propriétaire</th>
                    <th className="h-row-head px-3 font-semibold">Échéance</th>
                    <th className="h-row-head px-3 text-right font-semibold">Équipements</th>
                    <th className="h-row-head w-10 px-3">
                      <span className="sr-only">Ouvrir</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bRows.map((i) => {
                    const direct = i.owner.startsWith('Tunav');
                    return (
                      <tr
                        key={i.client.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`Ouvrir la fiche de ${i.client.name}`}
                        onClick={() => onOpenClient(i.client.id)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpenClient(i.client.id))}
                        className={`group h-row cursor-pointer border-t border-border ${TRANSITION} hover:bg-primary-50/60 focus-visible:bg-primary-50 focus-visible:outline-none`}
                      >
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-2.5">
                            <span
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-danger-50 text-mention font-semibold text-danger-700"
                              aria-hidden="true"
                            >
                              {initials(i.client.name)}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-text group-hover:text-primary">{i.client.name}</span>
                              <span className="block text-mention text-text-muted">{i.client.type === 'Revendeur' ? 'Revendeur' : 'Client final'}</span>
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <OwnerChip owner={i.owner} direct={direct} color={ownerColor.get(i.owner)} />
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-text">{frIsoDate(i.client.expiry)}</td>
                        <td className="px-3 py-2 text-right font-mono text-text">
                          {i.client.type === 'Revendeur' ? '—' : i.assigned.toLocaleString('fr-FR')}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <ChevronRight size={16} className="inline text-text-muted group-hover:text-primary" aria-hidden="true" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {bPages > 1 && (
              <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-muted/40 px-3 py-2">
                <span className="text-mention text-text-muted">
                  {(bCur - 1) * BLOCKED_PAGE + 1}–{Math.min(bCur * BLOCKED_PAGE, blocked.total)} sur {blocked.total}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Page précédente des clients bloqués"
                    disabled={bCur <= 1}
                    onClick={() => setBPage(bCur - 1)}
                    className={`grid h-7 w-7 place-items-center rounded-control border border-border bg-surface text-text disabled:opacity-40 ${FOCUS} ${TRANSITION} enabled:hover:border-accent`}
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                  </button>
                  <span className="min-w-[44px] text-center text-mention text-text">
                    {bCur} / {bPages}
                  </span>
                  <button
                    type="button"
                    aria-label="Page suivante des clients bloqués"
                    disabled={bCur >= bPages}
                    onClick={() => setBPage(bCur + 1)}
                    className={`grid h-7 w-7 place-items-center rounded-control border border-border bg-surface text-text disabled:opacity-40 ${FOCUS} ${TRANSITION} enabled:hover:border-accent`}
                  >
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Block>
    </div>
  );
}

/** Propriétaire du client : Tunav (direct) ou revendeur, avec la couleur de la vue BI */
function OwnerChip({ owner, direct, color }: { owner: string; direct: boolean; color?: string }) {
  const Icon = direct ? Building2 : Store;
  return (
    <span
      className={`inline-flex max-w-[150px] shrink-0 items-center gap-1.5 rounded-pill border px-2 py-0.5 text-mention ${
        direct ? 'border-primary-200 bg-primary-50 text-primary' : 'border-border bg-surface-muted text-text'
      }`}
      title={direct ? 'Client direct Tunav' : `Client du revendeur ${owner}`}
    >
      <Icon size={12} aria-hidden="true" style={!direct && color ? { color } : undefined} />
      <span className="truncate">{direct ? 'Tunav · direct' : owner}</span>
    </span>
  );
}

function Block({
  title,
  hint,
  right,
  wide,
  children
}: {
  title: string;
  hint: string;
  right?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-card border border-border p-3 ${wide ? 'lg:col-span-2' : ''}`}>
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
