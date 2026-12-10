import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SIM_OVER } from '../../state/mock/simOverconsumption';
import { BACKOFFICE_ROUTE_PATHS, type BackofficeRouteKey } from '../../utils/backofficePermissions';
import { fmt, type DashboardData, type GoalKpi } from '../../utils/dashboardKpis';
import { Panel } from '../shell/PageShell';

type Action = {
  metric: GoalKpi['snapshotKey'];
  label: string;
  count: number;
  tone: 'danger' | 'warning';
  route: BackofficeRouteKey;
  search: string;
};

const BLOCKED_ROUTE = '?statut=off';
const RENEW_ROUTE = '?detail=renew';
export const TUNAV_SIM_OVER_ROUTE = '?conso=over&own=tunav#conso';

export function dailyActions(data: DashboardData, packRenewals = 0) {
  const value = (key: string) => data.kpis.find(kpi => kpi.snapshotKey === key)?.value ?? 0;
  const remaining = (key: string) => {
    const kpi = data.kpis.find(item => item.snapshotKey === key);
    return kpi?.of != null ? Math.max(0, kpi.of - kpi.value) : 0;
  };
  const actions: Action[] = [
    { metric:'clientsActifs', label:'Clients bloqués', count:remaining('clientsActifs'), tone:'danger', route:'clients', search:BLOCKED_ROUTE },
    { metric:'installes', label:'Équipements à installer', count:remaining('installes'), tone:'warning', route:'equipments', search:'?etat=wait' },
    { metric:'connectes', label:'Équipements non connectés', count:remaining('connectes'), tone:'danger', route:'equipments', search:'?etat=off' },
  ];
  if (data.scope.kind === 'network') {
    actions.push(
      { metric:'pucesInstallees', label:'Puces en surconsommation · Tunav', count:SIM_OVER.length, tone:'danger', route:'sims', search:TUNAV_SIM_OVER_ROUTE },
      { metric:'packsVendus30', label:'Clients avec pack à renouveler · Tunav', count:packRenewals, tone:'warning', route:'subscriptions', search:RENEW_ROUTE },
    );
  } else {
    actions.push({ metric:'echeances30', label:'Clients à renouveler dans 30 j', count:value('echeances30'), tone:'warning', route:'clients', search:'?ech=1' });
  }
  return actions.filter(action => action.count > 0).sort((a, b) => b.count - a.count);
}

export function DashboardKpiAction({ action }: { action: Action }) {
  const tone = action.tone === 'danger' ? 'bg-danger-50 text-danger-700' : 'bg-warning-50 text-warning-700';
  return (
    <Link to={BACKOFFICE_ROUTE_PATHS[action.route] + action.search}
      className={`mx-4 mb-3 flex items-center justify-between gap-2 rounded-control px-2.5 py-1.5 text-mention font-medium hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus ${tone}`}>
      <span><strong className="font-qty">{fmt(action.count)}</strong> · {action.label}</span>
      <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
    </Link>
  );
}

export function DailyActions({ actions, totals }: { actions: Action[]; totals: GoalKpi[] }) {
  const max = actions[0]?.count ?? 1;
  return (
    <Panel bodyClassName="grid gap-5 p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      {actions.length ? (
        <ul className="divide-y divide-border-subtle">
          {actions.map(({ metric, label, count, tone, route, search }) => (
            <li key={metric}>
              <Link to={BACKOFFICE_ROUTE_PATHS[route] + search}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-control px-2 py-2 text-small hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto]"
                aria-label={`${label} : ${fmt(count)} · Voir la liste`}>
                <span className="font-medium text-text">{label}</span>
                <span className="hidden h-1.5 overflow-hidden rounded-full bg-surface-muted sm:block" aria-hidden="true">
                  <span className={`block h-full rounded-full ${tone === 'danger' ? 'bg-danger' : 'bg-warning'}`} style={{ width: `${count / max * 100}%` }} />
                </span>
                <strong className="font-qty text-text">{fmt(count)}</strong>
                <ArrowRight size={15} className="text-primary" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="text-small text-text-muted">Aucune action à traiter.</p>}
      <dl className="divide-y divide-border-subtle rounded-card border border-border bg-surface-muted px-3">
        {totals.map(kpi => (
          <div key={kpi.id} className="flex items-center justify-between gap-3 py-2 text-small">
            <dt className="text-text-muted">{kpi.label}</dt>
            <dd className="font-qty font-semibold text-text">{fmt(kpi.of ?? kpi.value)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
