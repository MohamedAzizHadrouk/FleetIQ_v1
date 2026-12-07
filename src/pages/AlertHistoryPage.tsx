import { useMemo, useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/types';
import type { AlertHistoryFilters } from '@/features/alert-center/api/alert-api';
import { initAlertStore } from '@/features/alert-center/api/alert-api';
import { useAlertHistory } from '@/features/alert-center/hooks/useAlertQueries';
import { AlertHistoryFiltersBar } from '@/features/alert-center/components/history/AlertHistoryFiltersBar';
import { AlertHistoryTable } from '@/features/alert-center/components/history/AlertHistoryTable';
import {
  exportAlertHistoryExcel,
  exportAlertHistoryPdf,
} from '@/features/alert-center/lib/alert-history-export';
import { TableFooter } from '@/components/TableFooter';

interface AlertHistoryPageProps {
  vehicles?: Vehicle[];
  initialVehicleIds?: string[];
  onBack?: () => void;
  onNavigateToVehicle?: (vehicleId: string, coordinates: [number, number]) => void;
}

/** Webtrace alert-history chrome. */
export function AlertHistoryPage({
  vehicles = [],
  initialVehicleIds = [],
  onBack,
  onNavigateToVehicle,
}: AlertHistoryPageProps) {
  useEffect(() => {
    if (vehicles.length) initAlertStore(vehicles);
  }, [vehicles]);

  const [filters, setFilters] = useState<AlertHistoryFilters>({
    vehicleIds: initialVehicleIds.length ? initialVehicleIds : undefined,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [exportError, setExportError] = useState(false);

  const queryFilters = useMemo(
    () => ({
      ...filters,
      categories: filters.categories?.length ? filters.categories : undefined,
      alertTypes: filters.alertTypes?.length ? filters.alertTypes : undefined,
      vehicleIds: filters.vehicleIds?.length ? filters.vehicleIds : undefined,
    }),
    [filters]
  );

  const { data: rows = [], isLoading, isError, refetch } = useAlertHistory(queryFilters);

  useEffect(() => {
    setCurrentPage(1);
  }, [queryFilters]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return rows.slice(start, start + itemsPerPage);
  }, [rows, currentPage, itemsPerPage]);

  const handleFilterChange = (patch: Partial<AlertHistoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  function downloadHistory(format: 'pdf' | 'excel') {
    setExportError(false);
    const download = format === 'pdf' ? exportAlertHistoryPdf : exportAlertHistoryExcel;
    void download(rows).catch(() => setExportError(true));
  }

  return (
    <main className="h-full overflow-y-auto bg-white">
      <div className="flex w-full flex-col gap-3.5 px-4 py-6 sm:px-8">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex w-fit items-center gap-1.5 text-[0.8125rem] font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} aria-hidden />
            Retour
          </button>
        ) : null}

        <header className="mb-1">
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-[#0f2744]">
            Historique d'alerte
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">Consultez et filtrez l'historique des alertes de la flotte</p>
        </header>

        <AlertHistoryFiltersBar filters={filters} onChange={handleFilterChange} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.8125rem] text-slate-500" aria-live="polite">
            {isLoading ? 'Chargement…' : isError ? 'Historique indisponible' : `${rows.length} alerte(s) trouvée(s)`}
            {filters.vehicleIds?.length ? ' · Véhicule sélectionné' : ''}
          </p>
          {Object.values(queryFilters).some(Boolean) && (
            <button type="button" className="text-xs font-medium text-blue-700 hover:underline" onClick={() => setFilters({})}>
              Effacer les filtres
            </button>
          )}
        </div>
        {exportError && <p role="alert" className="text-sm text-rose-800">Export impossible. Réessayez.</p>}

        {isError ? <Button onClick={() => void refetch()}>Réessayer</Button> : <AlertHistoryTable
          rows={paginatedRows}
          isLoading={isLoading}
          onVehicleClick={(vehicleId) => {
            const v = vehicles.find((x) => x.id === vehicleId);
            if (v?.coordinates) {
              onNavigateToVehicle?.(vehicleId, v.coordinates);
            }
          }}
          footer={
            !isLoading ? (
              <TableFooter
                currentPage={currentPage}
                totalItems={rows.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
                showExports={rows.length > 0}
                onExportPdf={() => downloadHistory('pdf')}
                onExportExcel={() => downloadHistory('excel')}
                className="flex-wrap gap-2 px-3"
              />
            ) : undefined
          }
        />}
      </div>
    </main>
  );
}
