import { useState } from 'react';
import { ArrowLeft, BatteryCharging, Box, Eye, Fuel, Gauge, Home, Info, MapPin, Thermometer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/types';
import type { FleetAlert } from '@/types/alerts';
import { getTaxonomyEntry } from '../../constants/alert-taxonomy';

interface VehicleInspectionViewProps {
  vehicle: Vehicle;
  alerts: FleetAlert[];
  onOpenHistory?: () => void;
  onBack: () => void;
}

const number = new Intl.NumberFormat('fr-FR');

export function VehicleInspectionView({ vehicle, alerts, onOpenHistory, onBack }: VehicleInspectionViewProps) {
  const [selectedAlertId, setSelectedAlertId] = useState<string>();
  const selected = alerts.find(({ id }) => id === selectedAlertId) ?? alerts[0];
  const critical = alerts.filter(({ severity }) => severity === 'critical').length;
  const plate = vehicle.matricule || vehicle.name;
  const gauges = [
    { label: 'Carburant', value: vehicle.fuelLevel, unit: '%', icon: Fuel, fill: vehicle.fuelLevel },
    { label: 'Batterie', value: vehicle.batteryLevel, unit: '%', icon: BatteryCharging, fill: vehicle.batteryLevel },
    { label: 'Température moteur', value: vehicle.engineTemperature, unit: '°C', icon: Thermometer, fill: vehicle.engineTemperature },
    { label: 'Vitesse', value: vehicle.speed, unit: 'km/h', icon: Gauge, fill: vehicle.speed / 1.3 },
  ];

  return (
    <div>
      <header className="mb-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem]">
          <button type="button" onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-white px-3 py-1 font-medium text-blue-700 shadow-sm hover:bg-blue-50">
            <ArrowLeft size={15} aria-hidden /> Retour au centre d'alertes
          </button>
          <nav aria-label="Fil d’Ariane" className="flex items-center gap-2 text-slate-500">
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 hover:text-blue-700">
              <Home size={15} className="text-blue-600" aria-hidden /> Centre d'alertes
            </button>
            <span aria-hidden>/</span><span aria-current="page" className="text-slate-900">Inspection 3D</span>
          </nav>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-blue-600 shadow"><Box size={22} aria-hidden /></span>
            <div>
              <h1 className="text-2xl font-bold">Inspection 3D <span className="text-blue-700">— {plate}</span></h1>
              <p className="flex items-center gap-1.5 text-xs text-slate-600"><Info size={14} aria-hidden /> Données véhicule de démonstration</p>
            </div>
          </div>
          {onOpenHistory && <Button variant="outline" onClick={onOpenHistory}>Historique du véhicule</Button>}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
        {gauges.map(({ label, value, unit, icon: Icon, fill }) => (
          <article key={label} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={18} aria-hidden /></span>
            <div className="grid size-12 shrink-0 place-items-center rounded-full p-1"
              style={{ background: `conic-gradient(#2563eb ${Math.min(100, Math.max(0, fill ?? 0))}%, #e2e8f0 0)` }}>
              <div className="grid size-full content-center rounded-full bg-white text-center text-xs font-bold">
                {value ?? '—'}{value !== undefined && <span className="text-[0.5rem] font-normal text-slate-500">{unit}</span>}
              </div>
            </div>
            <h2 className="text-xs font-medium text-slate-600">{label}</h2>
          </article>
        ))}
        <article className="col-span-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:col-span-1">
          <h2 className="text-xs font-medium text-slate-600">Kilométrage</h2>
          <p className="font-bold">{vehicle.mileage === undefined ? '—' : `${number.format(vehicle.mileage)} km`}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-600"><MapPin size={12} aria-hidden /> {vehicle.location}</p>
        </article>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-blue-100 bg-white p-2.5 shadow-sm">
          <h2 className="px-2 pb-2 text-sm font-semibold text-slate-700">Aperçu 3D de démonstration</h2>
          <iframe title="Aperçu 3D de démonstration" src="/mockups/inspection3d/Inspection3D.dc.html"
            className="block h-[65vh] min-h-[420px] w-full rounded-xl border-0 bg-blue-50" />
        </section>
        <aside className="space-y-4">
          <section className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 font-semibold"><Eye size={20} className="text-blue-600" aria-hidden /> Vue d'ensemble véhicule</h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-red-50 p-2 text-red-800"><dt>Critiques</dt><dd className="font-bold">{critical}</dd></div>
              <div className="rounded-lg bg-amber-50 p-2 text-amber-800"><dt>Autres alertes actives</dt><dd className="font-bold">{alerts.length - critical}</dd></div>
            </dl>
            <h3 className="mt-4 text-sm font-semibold">Alertes reliées</h3>
            {alerts.length ? (
              <ul className="mt-2 max-h-52 space-y-1 overflow-y-auto">
                {alerts.map((alert) => (
                  <li key={alert.id}>
                    <button type="button" aria-pressed={selected?.id === alert.id} onClick={() => setSelectedAlertId(alert.id)}
                      className="w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-50 aria-pressed:bg-blue-50 aria-pressed:text-blue-700">
                      {getTaxonomyEntry(alert.type).label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-slate-600">Aucune alerte active pour ce véhicule.</p>}
          </section>
          <section className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Diagnostic véhicule</h2>
            {selected ? (
              <div className="mt-2 text-sm">
                <p className="font-semibold text-slate-900">{getTaxonomyEntry(selected.type).label}</p>
                <p className="mt-1 text-slate-600">{selected.message}</p>
              </div>
            ) : <p className="mt-2 text-sm text-slate-600">Aucun diagnostic disponible.</p>}
          </section>
        </aside>
      </div>
    </div>
  );
}
