import { useRef, useState } from 'react';
import { ChevronDown, Settings } from 'lucide-react';
import type { AlertType, FleetAlert } from '@/types/alerts';
import type { AlertCenterSection, AlertCenterSectionId } from '../../constants/alert-config-sections';
import { getAlertTypesForCenterSection } from '../../constants/alert-config-sections';
import { useSectionDisplayConfig } from '../../hooks/useSectionDisplayConfig';
import { AlertTypeIndicatorTile } from './AlertTypeIndicatorTile';
import { SectionDisplayConfigSheet } from './SectionDisplayConfigSheet';
import { cn } from '@/lib/utils';

interface AlertSectionPanelProps {
  section: AlertCenterSection;
  alerts: FleetAlert[];
  defaultOpen?: boolean;
  onSelectAlertType: (alertType: AlertType, sectionId: AlertCenterSectionId) => void;
}

/** Webtrace `.alert-section` accordion with horizontal type cards grid. */
export function AlertSectionPanel({
  section,
  alerts,
  defaultOpen = true,
  onSelectAlertType,
}: AlertSectionPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [configOpen, setConfigOpen] = useState(false);
  const configButton = useRef<HTMLButtonElement>(null);
  const { visibleAlertTypes, config, setItemVisible, moveItem, resetToDefaults } =
    useSectionDisplayConfig(section.id);

  const sectionTypes = new Set(getAlertTypesForCenterSection(section.id));
  const vehicleIds = new Set<string>();
  const vehiclesByType = new Map<AlertType, Set<string>>();
  for (const { type, vehicleId } of alerts) {
    if (!sectionTypes.has(type)) continue;
    vehicleIds.add(vehicleId);
    const affected = vehiclesByType.get(type) ?? new Set<string>();
    affected.add(vehicleId);
    vehiclesByType.set(type, affected);
  }

  return (
    <>
      <section className="w-full rounded border border-[#e8edf3] bg-white shadow-sm">
        <div className="relative rounded-t hover:bg-slate-50">
          <h2>
            <button type="button" aria-expanded={open} aria-controls={`alerts-${section.id}`}
              onClick={() => setOpen((value) => !value)}
              className="flex w-full items-center justify-between gap-3 rounded-t px-5 py-4 text-left focus-visible:outline-[#0848FE]">
              <span className="min-w-0 pr-8">
                <span className="block text-base font-semibold text-slate-800">{section.label}</span>
                <span className="mt-0.5 block text-sm font-normal text-slate-500">
                  {vehicleIds.size} véhicule(s) avec alerte(s) active(s)
                </span>
              </span>
              <ChevronDown size={20} className={cn('shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} aria-hidden />
            </button>
          </h2>
          <button ref={configButton} type="button" title="Configuration"
            className="absolute right-11 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-[#0848FE]"
            onClick={() => setConfigOpen(true)} aria-label={`Configuration — ${section.label}`}>
            <Settings size={20} aria-hidden />
          </button>
        </div>

        <div id={`alerts-${section.id}`} hidden={!open} className="px-5 pb-[1.15rem]">
          {open && (visibleAlertTypes.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">
                Aucune alerte à afficher.
              </p>
            ) : (
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr))',
                }}
              >
                {visibleAlertTypes.map((alertType) => (
                  <AlertTypeIndicatorTile
                    key={alertType}
                    alertType={alertType}
                    vehicleCount={vehiclesByType.get(alertType)?.size ?? 0}
                    onClick={() => onSelectAlertType(alertType, section.id)}
                  />
                ))}
              </div>
            ))}
        </div>
      </section>

      <SectionDisplayConfigSheet
        sectionId={section.id}
        sectionLabel={section.label}
        open={configOpen}
        onOpenChange={setConfigOpen}
        onRestoreFocus={() => configButton.current?.focus()}
        config={config}
        setItemVisible={setItemVisible}
        moveItem={moveItem}
        resetToDefaults={resetToDefaults}
      />
    </>
  );
}
