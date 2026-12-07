import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { getBiKpis, type FuelBiData, type FuelMode } from '../../mocks/mockBiKpis';

const data = getBiKpis('jour');
const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

function ChartCard({ title, summary, children }: { title: string; summary?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-[min(100%,22rem)] flex-[1_1_22rem] rounded border border-[#e8edf3] bg-white px-5 py-[1.15rem] shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 className="text-[0.8125rem] font-bold leading-tight text-slate-800">{title}</h2>
        {summary && <div className="text-sm font-semibold text-slate-800">{summary}</div>}
      </div>
      {children}
    </section>
  );
}

interface BarRow {
  label: string;
  value: string;
  width: number;
}

function ChartBars({ rows, color }: { rows: BarRow[]; color: string }) {
  return (
    <ul className="mt-3.5 max-h-64 space-y-[0.7rem] overflow-y-auto">
      {rows.map(({ label, value, width }) => (
        <li key={label}>
          <div className="flex justify-between gap-3 text-[0.8125rem]">
            <span className="font-semibold text-slate-700">{label}</span>
            <span className="shrink-0 tabular-nums text-slate-800">{value}</span>
          </div>
          <div className="mt-[0.3rem] h-[0.4rem] overflow-hidden rounded-full bg-[#e8edf3]" aria-hidden="true">
            <div className={cn('h-full rounded-full', color)} style={{ width: `${width}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function FuelDrift({ fuel }: { fuel: FuelBiData }) {
  const metrics = [
    { label: 'Indice de dérive', value: fuel.driftIndex, note: 'vs estimation constructeur' },
    { label: 'Réel / estimé', value: `${fuel.avgFuel} / ${fuel.avgEst}`, note: 'L/100 km, moyenne affichée' },
    { label: 'Surcoût de la dérive', value: `${fuel.driftCostDay} DT/j`, note: `${fuel.driftLitersDay} L` },
  ];
  const chartColumns = 'grid grid-cols-[minmax(5.5rem,1fr)_minmax(0,2fr)_3.5rem] items-center gap-2';

  return (
    <>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {metrics.map(({ label, value, note }) => (
          <div key={label} className="rounded bg-slate-50 p-2 text-[0.65rem] text-slate-500">
            <p>{label}</p>
            <p className="my-0.5 text-sm font-bold tabular-nums text-slate-900">{value}</p>
            <p>{note}</p>
          </div>
        ))}
      </div>
      <ul className="my-2 flex flex-wrap gap-x-2.5 gap-y-1 text-[0.65rem] text-slate-600">
        {fuel.driftLegend.map(({ label, color }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />{label}
          </li>
        ))}
      </ul>
      <div className={chartColumns} aria-hidden="true">
        <span />
        <div className="relative h-4 text-[0.6rem] text-slate-500">
          <span className="absolute left-0">−100 %</span>
          <span className="absolute left-1/2 -translate-x-1/2">0 %</span>
          <span className="absolute right-0">+100 %</span>
        </div>
      </div>
      <ul className="space-y-2">
        {fuel.driftBars.map((bar) => {
          const drift = Number(bar.drift.replace('−', '-').replace('%', ''));
          const width = Math.min(Math.abs(drift), 100) / 2;
          return (
            <li key={bar.plate} className={chartColumns}>
              <div className="text-xs font-semibold text-slate-800">
                {bar.plate}
                <span className="block text-[0.6rem] font-normal text-slate-500">{bar.real} → {bar.est} L/100 km</span>
              </div>
              <div className="relative h-3 rounded-sm bg-slate-100" aria-hidden="true">
                <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300" />
                <span className="absolute inset-y-0.5 rounded-sm"
                  style={{ left: `${drift < 0 ? 50 - width : 50}%`, width: `${width}%`, backgroundColor: bar.color }} />
              </div>
              <div className="text-right text-xs font-semibold text-slate-800">
                {bar.drift}
                <span className="block text-[0.6rem] font-normal text-slate-500">{bar.cost} DT/j</span>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 border-t border-slate-200 pt-2">
        <p className="flex flex-wrap justify-between gap-1 text-xs"><span>Coût carburant estimé</span><strong>{fuel.costDay} DT/jour</strong></p>
        <p className="mt-1 text-[0.65rem] text-slate-500">{fuel.litersDay} L · {fuel.fleetKm} km · gasoil {fuel.fuelPrice} DT/L</p>
      </div>
    </>
  );
}

function FuelChart() {
  const [mode, setMode] = useState<FuelMode>('raw');
  const { fuel } = data;
  const isDrift = mode === 'drift';
  return (
    <ChartCard title={isDrift ? 'Dérive carburant vs estimation constructeur' : 'Consommation carburant par véhicule'}
      summary={<div className="flex gap-1.5" role="group" aria-label="Mode carburant">
        {(['raw', 'drift'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={mode === option} onClick={() => setMode(option)}
            className={cn('rounded-full border px-2.5 py-0.5 text-xs font-semibold',
              mode === option ? 'border-blue-300 bg-blue-100 text-blue-700' : 'border-slate-300 text-slate-600')}>
            {option === 'raw' ? 'Brut' : 'Dérive'}
          </button>
        ))}
      </div>}>
      {isDrift ? <FuelDrift fuel={fuel} /> : (
        <>
          <p className="mt-3 text-right text-sm font-semibold text-slate-800">Moyenne · {fuel.avgPct} %</p>
          <ChartBars color="bg-blue-600" rows={fuel.bars.map(({ plate, pct }) => ({
            label: plate, value: `${pct} %`, width: Number(pct.replace(',', '.')),
          }))} />
        </>
      )}
    </ChartCard>
  );
}

export function AlertOverviewCharts() {
  const criticalTotal = data.topCriticalAlerts.reduce((total, row) => total + row.count, 0);
  return (
    <div className="flex flex-wrap items-stretch gap-[1.15rem]">
      <FuelChart />
      <ChartCard title="Score de risque moyen — conducteurs" summary={`Moyenne parc · ${data.driverAvgScore} / 100`}>
        <ChartBars color="bg-red-600" rows={data.driverBars.map(({ name, score }) => ({
          label: name, value: `${score} / 100`, width: score,
        }))} />
      </ChartCard>
      <ChartCard title="Alertes critiques les plus fréquentes" summary={`Total · ${criticalTotal}`}>
        <ChartBars color="bg-amber-700" rows={data.topCriticalAlerts.map(({ label, count }) => {
          const share = count / criticalTotal * 100;
          return { label, value: `${format.format(share)} %`, width: share };
        })} />
      </ChartCard>
      <ChartCard title="Répartition des alertes" summary={`Total · ${data.alertTotal}`}>
        <ChartBars color="bg-blue-700" rows={data.alertSplit.map(({ label, pct }) => ({
          label, value: `${pct} %`, width: pct,
        }))} />
      </ChartCard>
    </div>
  );
}
