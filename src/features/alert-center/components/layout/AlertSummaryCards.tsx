import { useState } from 'react';
import { Ban, Car, ChevronRight, ShieldAlert } from 'lucide-react';
import type { Vehicle } from '@/types';
import type { FleetAlert } from '@/types/alerts';
import { getTaxonomyEntry } from '../../constants/alert-taxonomy';

interface AlertSummaryCardsProps {
  vehicles: Vehicle[];
  alerts: FleetAlert[];
  onInspect: (vehicle: Vehicle) => void;
  onOpenSos: () => void;
}

const card = 'flex min-h-full w-full items-center gap-4 rounded border border-[#e8edf3] bg-white px-5 py-[1.15rem] text-left shadow-sm';
const icon = 'grid size-12 shrink-0 place-items-center rounded-full';

function SummaryValue({ value, label }: { value: number; label: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-[1.875rem] font-bold leading-[1.1] text-slate-900">
        {value} <span className="text-sm font-semibold text-slate-500">véhicules</span>
      </span>
      <span className="mt-1 block text-[0.7rem] font-bold uppercase tracking-wider text-slate-500">{label}</span>
    </span>
  );
}

export function AlertSummaryCards({ vehicles, alerts, onInspect, onOpenSos }: AlertSummaryCardsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const alertsByVehicle = new Map<string, FleetAlert>();
  const sosVehicleIds = new Set<string>();
  for (const alert of alerts) {
    const previous = alertsByVehicle.get(alert.vehicleId);
    if (!previous || (alert.severity === 'critical' && previous.severity !== 'critical')) {
      alertsByVehicle.set(alert.vehicleId, alert);
    }
    if (alert.type === 'sos') sosVehicleIds.add(alert.vehicleId);
  }
  const concerned = vehicles.filter((vehicle) => alertsByVehicle.has(vehicle.id));
  const offline = vehicles.filter((vehicle) => vehicle.status === 'offline').length;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="relative" onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          event.currentTarget.querySelector('button')?.focus();
        }
      }}>
        <button type="button" className={`${card} hover:border-blue-300`} aria-expanded={isOpen}
          aria-controls="alert-concerned-vehicles" onClick={() => setIsOpen(!isOpen)}>
          <span className={`${icon} bg-blue-100 text-blue-600`}><Car size={24} aria-hidden="true" /></span>
          <SummaryValue value={concerned.length} label="Véhicules concernés" />
          <ChevronRight size={18} className={`shrink-0 text-slate-400 ${isOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
        </button>
        <section id="alert-concerned-vehicles" hidden={!isOpen} aria-label="Véhicules concernés"
          className="absolute inset-x-0 top-full z-30 mt-1.5 rounded border border-[#e8edf3] bg-white px-3.5 py-3 shadow-lg">
          <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-wide text-slate-500">Véhicules concernés</p>
          {concerned.length ? (
            <ul className="max-h-[22rem] overflow-y-auto">
              {concerned.map((vehicle) => {
                const alert = alertsByVehicle.get(vehicle.id);
                return (
                  <li key={vehicle.id}>
                    <button type="button" onClick={() => onInspect(vehicle)}
                      className="flex w-full items-center justify-between gap-3 border-t border-slate-100 px-1 py-2 text-left hover:bg-slate-50">
                      <span className="min-w-0">
                        <strong className="block text-sm">{vehicle.matricule || vehicle.name}</strong>
                        {alert && <span className="block text-xs text-slate-500">{getTaxonomyEntry(alert.type).label}</span>}
                      </span>
                      <ChevronRight size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-xs text-slate-500">Aucun véhicule concerné.</p>}
        </section>
      </div>
      <button type="button" className={`${card} hover:border-red-300`} onClick={onOpenSos}>
        <span className={`${icon} bg-red-100 text-red-600`}><ShieldAlert size={24} aria-hidden="true" /></span>
        <SummaryValue value={sosVehicleIds.size} label="SOS actifs" />
      </button>
      <div className={card}>
        <span className={`${icon} bg-slate-100 text-slate-500`}><Ban size={24} aria-hidden="true" /></span>
        <SummaryValue value={offline} label="Véhicules hors ligne" />
      </div>
    </div>
  );
}
