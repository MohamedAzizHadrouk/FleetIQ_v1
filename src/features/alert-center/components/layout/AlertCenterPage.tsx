import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import type { Vehicle } from '@/types';
import type { AlertType } from '@/types/alerts';
import { initAlertStore } from '../../api/alert-api';
import type { AlertCenterSectionId } from '../../constants/alert-config-sections';
import { useAlertCenterContext } from '../../context/AlertCenterContext';
import { alertKeys, useAlerts } from '../../hooks/useAlertQueries';
import { AlertOverviewCharts } from '../bi/AlertOverviewCharts';
import { GlobalAlertSectionsDashboard } from '../dashboard/GlobalAlertSectionsDashboard';
import { SectionAlertVehiclesDialog } from '../dashboard/SectionAlertVehiclesDialog';
import { VehicleInspectionView } from '../inspection/VehicleInspectionView';
import { AlertSummaryCards } from './AlertSummaryCards';

interface AlertCenterPageProps {
  vehicles: Vehicle[];
  onNavigateToVehicle?: (vehicleId: string, coordinates: [number, number]) => void;
  onOpenHistory?: (vehicleIds?: string[]) => void;
  onUnreadCountChange?: (count: number) => void;
}

export function AlertCenterPage({ vehicles, onNavigateToVehicle, onOpenHistory, onUnreadCountChange }: AlertCenterPageProps) {
  const queryClient = useQueryClient();
  const { filters, unreadCount, refreshUnreadCount } = useAlertCenterContext();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [details, setDetails] = useState<{ type: AlertType; section: AlertCenterSectionId } | null>(null);
  const alerts = useAlerts(filters);
  const active = (alerts.data ?? []).filter((alert) => alert.status !== 'resolved');

  useEffect(() => {
    initAlertStore(vehicles);
    void queryClient.invalidateQueries({ queryKey: alertKeys.all });
    refreshUnreadCount();
  }, [vehicles, queryClient, refreshUnreadCount]);

  useEffect(() => {
    onUnreadCountChange?.(unreadCount);
  }, [unreadCount, onUnreadCountChange]);

  if (selectedVehicle) {
    return (
      <main className="h-full overflow-y-auto bg-slate-50 px-4 py-4 sm:px-6">
        <VehicleInspectionView
          vehicle={selectedVehicle}
          alerts={active.filter((alert) => alert.vehicleId === selectedVehicle.id)}
          onOpenHistory={onOpenHistory && (() => onOpenHistory([selectedVehicle.id]))}
          onBack={() => setSelectedVehicle(null)}
        />
      </main>
    );
  }

  return (
    <main className="h-full overflow-y-auto bg-[#f4f6f8] text-slate-900">
      <div className="flex w-full flex-col gap-[1.15rem] px-4 pb-9 pt-5 sm:px-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[1.75rem] font-bold leading-tight text-slate-800">Centre d'alertes</h1>
            <p className="mt-1 text-sm text-slate-500" aria-live="polite">
              {unreadCount.toLocaleString('fr-FR')} alerte(s) non lue(s)
              <span className="ml-2">· Données de démonstration</span>
            </p>
          </div>
          {onOpenHistory && (
            <button type="button" onClick={() => onOpenHistory()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50">
              <Clock size={14} aria-hidden="true" /> Historique
            </button>
          )}
        </header>
        <AlertSummaryCards vehicles={vehicles} alerts={active} onInspect={setSelectedVehicle}
          onOpenSos={() => setDetails({ type: 'sos', section: 'security' })} />
        <AlertOverviewCharts />
        {alerts.isError ? (
          <p role="alert" className="text-sm text-slate-600">
            Impossible de charger les alertes. <button type="button" className="font-semibold underline" onClick={() => void alerts.refetch()}>Réessayer</button>
          </p>
        ) : alerts.isLoading ? (
          <p role="status" className="text-sm text-slate-500">Chargement des alertes...</p>
        ) : (
          <GlobalAlertSectionsDashboard alerts={active}
            onSelectAlertType={(type, section) => setDetails({ type, section })} />
        )}
      </div>

      <SectionAlertVehiclesDialog alertType={details?.type ?? null} sectionId={details?.section ?? null}
        open={Boolean(details)} onOpenChange={(open) => { if (!open) setDetails(null); }}
        onNavigateToVehicle={onNavigateToVehicle} />
    </main>
  );
}
