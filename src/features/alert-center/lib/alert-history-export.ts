import type { AlertHistoryRow } from '../api/alert-api';

const headers = ['Date / Heure', 'Véhicule', 'Chauffeur', 'Lieu ou zone', "Type d’alerte"];

function exportRows(rows: AlertHistoryRow[]): string[][] {
  return rows.map((row) => [
    new Date(row.createdAt).toLocaleString('fr-FR'),
    row.vehicleName,
    row.driverName,
    row.locationOrZone,
    row.alertTypeLabel,
  ]);
}

function filename(): string {
  return `historique-alertes-${new Date().toISOString().slice(0, 10)}`;
}

export async function exportAlertHistoryExcel(rows: AlertHistoryRow[]): Promise<void> {
  if (!rows.length) return;
  const { exportTableToExcel } = await import('@/backoffice/utils/tableExport');
  exportTableToExcel(headers, exportRows(rows), 'Alertes', filename());
}

export async function exportAlertHistoryPdf(rows: AlertHistoryRow[]): Promise<void> {
  if (!rows.length) return;
  const { exportTableToPdf } = await import('@/backoffice/utils/tableExport');
  exportTableToPdf('Historique des alertes', headers, exportRows(rows), filename());
}
