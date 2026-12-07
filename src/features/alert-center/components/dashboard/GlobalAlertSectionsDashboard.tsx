import type { AlertType, FleetAlert } from '@/types/alerts';
import { ALERT_CENTER_SECTIONS, type AlertCenterSectionId } from '../../constants/alert-config-sections';
import { AlertSectionPanel } from './AlertSectionPanel';

interface GlobalAlertSectionsDashboardProps {
  alerts: FleetAlert[];
  onSelectAlertType: (alertType: AlertType, sectionId: AlertCenterSectionId) => void;
}

export function GlobalAlertSectionsDashboard({ alerts, onSelectAlertType }: GlobalAlertSectionsDashboardProps) {
  return (
    <div className="space-y-3">
      {ALERT_CENTER_SECTIONS.map((section) => (
        <AlertSectionPanel key={section.id} section={section} alerts={alerts} onSelectAlertType={onSelectAlertType} />
      ))}
    </div>
  );
}
