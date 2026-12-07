import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SIM_OVER, SIM_OVER_MONTH } from '../../state/mock/simOverconsumption';
import { formatMonthFr } from '../../state/mock/dates';
import { BACKOFFICE_ROUTE_PATHS } from '../../utils/backofficePermissions';
import { volume } from '../../utils/dashboardKpis';
import { Legend } from '../charts';
import { Panel } from '../shell/PageShell';
import { TUNAV_SIM_OVER_ROUTE } from './DailyActions';
import type { DetailSpec } from './DetailModal';

const top = [...SIM_OVER].sort((a, b) => b.o - a.o).slice(0, 10);
const max = Math.max(1, ...top.map(row => row.q + row.o));
const month = formatMonthFr(SIM_OVER_MONTH);

export function TopSimOverconsumption({
  onSelect, canOpenSims,
}: {
  onSelect: (detail: DetailSpec) => void;
  canOpenSims: boolean;
}) {
  return (
    <Panel title="Top 10 des puces en surconsommation · clients Tunav" hint={month}
      actions={canOpenSims ? (
        <Link to={BACKOFFICE_ROUTE_PATHS.sims + TUNAV_SIM_OVER_ROUTE}
          className="inline-flex items-center gap-1 text-small font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus">
          Voir plus de détails <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ) : undefined} bodyClassName="space-y-3 p-4">
      <Legend items={[{ tone:'series1', label:'Forfait' }, { tone:'danger', label:'Dépassement' }]} />
      <div className="overflow-x-auto">
        <ul className="grid min-w-[35rem] grid-cols-10 gap-2">
          {top.map(row => (
            <li key={row.eq}>
              <button type="button"
                className="flex w-full min-w-0 flex-col items-center gap-1 rounded-control px-1 py-2 text-mention hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                aria-label={`${row.eq} · ${row.cl} : +${volume(row.o)} au-delà du forfait`}
                onClick={() => onSelect({
                  title: `${row.eq} · ${row.ty}`,
                  big: `+${volume(row.o)}`,
                  caption: `au-delà du forfait · ${month}`,
                  table: { headers: ['Indicateur', 'Valeur'], rows: [
                    ['Client', row.cl], ['Forfait', volume(row.q)], ['Consommé', volume(row.q + row.o)], ['Dépassement', `+${volume(row.o)}`],
                  ] },
                  route: 'sims',
                  routeLabel: 'Gestion des puces',
                  routeQuery: TUNAV_SIM_OVER_ROUTE,
                })}>
                <span className="font-semibold text-danger-700">+{volume(row.o)}</span>
                <span className="flex h-32 w-full flex-col justify-end" aria-hidden="true">
                  <span className="mx-auto block w-3/4 rounded-t bg-danger" style={{ height: `${row.o / max * 100}%` }} />
                  <span className="mx-auto block w-3/4 rounded-b bg-primary" style={{ height: `${row.q / max * 100}%` }} />
                </span>
                <span className="max-w-full truncate font-qty text-text" title={row.eq}>{row.eq}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
