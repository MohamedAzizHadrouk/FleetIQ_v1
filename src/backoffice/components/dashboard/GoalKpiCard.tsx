import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { GoalMeter } from '../charts';
import { fmt, pct, type GoalKpi } from '../../utils/dashboardKpis';
import { FOCUS, TRANSITION } from '../ui/focus';

export type CompareInfo = { label: string; previous: number | null } | null;

type Props = {
  kpi: GoalKpi;
  compare: CompareInfo;
  onOpen: () => void;
  action?: ReactNode;
};

/** Carte KPI « L'essentiel » – Industrial Tech (DL § 9.6). */
export function GoalKpiCard({ kpi, compare, onOpen, action }: Props) {
  const rate = kpi.of != null ? pct(kpi.value, kpi.of) : null;
  let delta: { txt: string; cls: string; prevTxt: string } | null = null;
  if (compare && compare.previous != null) {
    const d = rate != null ? rate - compare.previous : kpi.value - compare.previous;
    delta = {
      txt: `${d > 0 ? '+' : ''}${fmt(d)}${rate != null ? ' pt' : ''}`,
      cls: d > 0 ? 'bg-success-50 text-success-700' : d < 0 ? 'bg-danger-50 text-danger-700' : 'bg-neutral-50 text-neutral-700',
      prevTxt: rate != null ? `${compare.previous} %` : fmt(compare.previous)
    };
  }
  return (
    <article className={`flex h-full w-full min-w-0 flex-col rounded-card border border-border border-l-4 border-l-primary bg-surface shadow-card hover:border-border-strong ${TRANSITION}`}>
      <button type="button" onClick={onOpen}
        className={`group flex w-full min-w-0 flex-1 flex-col gap-1.5 rounded-card px-4 pt-4 pb-3.5 text-left ${FOCUS}`}>
      <span className="text-overline uppercase text-text-muted">{kpi.label}</span>
      <span className="text-kpi text-text">
        {fmt(kpi.value)}
        <small className="ml-1.5 font-sans text-small font-medium text-text-muted">
          {rate != null ? `/ ${fmt(kpi.of ?? 0)} ${kpi.unit}` : kpi.unit}
        </small>
      </span>
      {rate != null && (
        <GoalMeter
          value={rate}
          tone="series1"
          label={`${rate} %`}
        />
      )}
      <span className="text-[12.5px] text-text-muted">{kpi.context}</span>
      {compare && (
        <span className="text-[12.5px] text-text-muted">
          {delta ? (
            <>
              <span className={`rounded-[6px] px-1.5 py-px font-mono text-mention font-semibold ${delta.cls}`}>{delta.txt}</span> vs {compare.label} ({delta.prevTxt})
            </>
          ) : (
            <>Pas d’instantané pour {compare.label}</>
          )}
        </span>
      )}
      <span className="mt-auto inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary-hover">
        {kpi.routeLabel}
        <ArrowRight size={12} aria-hidden="true" />
      </span>
      </button>
      {action}
    </article>
  );
}
