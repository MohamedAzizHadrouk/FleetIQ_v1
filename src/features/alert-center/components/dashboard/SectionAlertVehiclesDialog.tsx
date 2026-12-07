import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import type { AlertType } from '@/types/alerts';
import type { AlertCenterSectionId } from '../../constants/alert-config-sections';
import { getTaxonomyEntry } from '../../constants/alert-taxonomy';
import {
  getCellValue,
  type SectionAlertColumn,
  type SectionAlertVehicleRow,
} from '../../constants/alert-section-vehicle-rows';
import { useVehiclesForAlertType } from '../../hooks/useAlertQueries';
import { TableFooter } from '@/components/TableFooter';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SectionAlertVehiclesDialogProps {
  alertType: AlertType | null;
  sectionId: AlertCenterSectionId | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigateToVehicle?: (vehicleId: string, coordinates: [number, number]) => void;
  onSelectVehicle?: (vehicleId: string) => void;
}

const columns: SectionAlertColumn[] = [
  { id: 'alertDateTime', label: 'Date / Heure' },
  { id: 'licensePlate', label: 'Matricule' },
  { id: 'driverName', label: 'Chauffeur' },
  { id: 'location', label: 'Lieu' },
  { id: 'action', label: 'Action' },
];

/** Webtrace alert-details-modal — blue header + datagrid. */
export function SectionAlertVehiclesDialog({
  alertType,
  sectionId,
  open,
  onOpenChange,
  onNavigateToVehicle,
  onSelectVehicle,
}: SectionAlertVehiclesDialogProps) {
  const { data: rows = [], isLoading, isError, refetch } = useVehiclesForAlertType(
    open ? alertType : null,
    open ? sectionId : null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const label = alertType ? getTaxonomyEntry(alertType).label : '';

  useEffect(() => {
    setCurrentPage(1);
  }, [alertType, sectionId, open]);

  const start = (currentPage - 1) * itemsPerPage;
  const paginatedRows = rows.slice(start, start + itemsPerPage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] w-[calc(100%-1.5rem)] max-w-5xl flex-col gap-0 overflow-hidden p-0 [&>button]:text-white">
        <DialogHeader className="bg-blue-600 px-6 py-3 pr-14 text-left">
          <DialogTitle className="text-base font-bold text-white">{label}</DialogTitle>
          <DialogDescription className="sr-only">Véhicules concernés par cette alerte de démonstration</DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-auto">
          {isError ? (
            <div className="space-y-3 p-5">
              <p role="alert" className="text-sm">Impossible de charger les véhicules concernés.</p>
              <Button onClick={() => void refetch()}>Réessayer</Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-2 px-6 py-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Aucun véhicule avec cette alerte
            </p>
          ) : (
            <>
              <table className="w-full min-w-[40rem] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-left">
                    {columns.map((col) => (
                      <th
                        key={col.id}
                        className={cn(
                          'px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-wider text-slate-500',
                          col.id === 'action' && 'text-right'
                        )}
                      >
                        {col.id === 'action' ? <span className="sr-only">{col.label}</span> : col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((row: SectionAlertVehicleRow, idx) => (
                    <tr
                      key={row.vehicleId}
                      className={cn(
                        'border-b border-slate-100',
                        idx % 2 === 1 && 'bg-[#f8fafc]'
                      )}
                    >
                      {columns.map((col) => {
                        if (col.id === 'action') {
                          return (
                            <td key={col.id} className="px-5 py-3 text-right">
                              {onNavigateToVehicle && <button
                                type="button"
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700"
                                onClick={() => {
                                  onNavigateToVehicle(row.vehicleId, row.coordinates);
                                  onOpenChange(false);
                                }}
                              >
                                <MapPin size={14} aria-hidden /> Voir sur carte
                              </button>}
                            </td>
                          );
                        }
                        const value = getCellValue(row, col.id);
                        const isVehicleCol = col.id === 'licensePlate';
                        return (
                          <td
                            key={col.id}
                            className={cn(
                              'px-5 py-3',
                              col.id === 'alertDateTime' &&
                                'whitespace-nowrap text-slate-500',
                              (col.id === 'location' || col.id === 'detail') &&
                                'text-slate-500'
                            )}
                          >
                            {isVehicleCol && (onSelectVehicle || onNavigateToVehicle) ? (
                              <button
                                type="button"
                                className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                                onClick={() => {
                                  if (onSelectVehicle) {
                                    onSelectVehicle(row.vehicleId);
                                  } else {
                                    onNavigateToVehicle?.(row.vehicleId, row.coordinates);
                                  }
                                  onOpenChange(false);
                                }}
                              >
                                {value}
                              </button>
                            ) : (
                              value
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <TableFooter
                currentPage={currentPage}
                totalItems={rows.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
                showExports={false}
                className="flex-wrap gap-2"
              />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
