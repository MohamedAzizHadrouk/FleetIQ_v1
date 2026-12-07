import { ChevronDown, ChevronUp } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { DASHBOARD_INDICATORS } from '@/design-system/dashboard-indicators';
import { getAlertTypeIconConfigWithFallback } from '@/design-system/alert-type-icons';
import type { AlertType } from '@/types/alerts';
import type { AlertCenterSectionId } from '../../constants/alert-config-sections';
import { getTaxonomyEntry } from '../../constants/alert-taxonomy';
import {
  getPoolAlertTypesForSection,
  isDoorOrTrunkAlert,
  type SectionDisplayConfig,
} from '../../constants/section-display-config';
import { cn } from '@/lib/utils';

interface SectionDisplayConfigSheetProps {
  sectionId: AlertCenterSectionId;
  sectionLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreFocus: () => void;
  config: SectionDisplayConfig;
  setItemVisible: (alertType: AlertType, visible: boolean) => void;
  moveItem: (alertType: AlertType, direction: 'up' | 'down') => void;
  resetToDefaults: () => void;
}

export function SectionDisplayConfigSheet({
  sectionId,
  sectionLabel,
  open,
  onOpenChange,
  onRestoreFocus,
  config,
  setItemVisible,
  moveItem,
  resetToDefaults,
}: SectionDisplayConfigSheetProps) {
  const sortedItems = [...config.items].sort((a, b) => a.displayOrder - b.displayOrder);
  const visibleCount = sortedItems.filter((item) => item.visible).length;
  const totalCount = getPoolAlertTypesForSection(sectionId).length;
  const isDashboard = sectionId === 'dashboard';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="bg-white sm:max-w-md lg:max-w-md"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onRestoreFocus();
        }}
      >
        <SheetHeader className="space-y-1 bg-blue-600 text-left">
          <SheetTitle className="text-base">Configuration — {sectionLabel}</SheetTitle>
          <SheetDescription>{visibleCount} alerte(s) affichée(s) sur {totalCount}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 px-4 py-4">
          {sortedItems.map((item, index) => {
            const entry = getTaxonomyEntry(item.alertType);
            const indicator = DASHBOARD_INDICATORS.find(
              (i) => i.alertTypeId === item.alertType
            );
            const iconConfig = getAlertTypeIconConfigWithFallback(
              item.alertType,
              entry.defaultSeverity
            );
            const Icon = indicator?.icon ?? iconConfig.icon;
            const isDoorTrunk = isDashboard && isDoorOrTrunkAlert(item.alertType);
            const tag = isDoorTrunk
              ? 'Porte/coffre'
              : isDashboard && entry.defaultSeverity !== 'critical'
                ? 'Non critique'
                : null;

            return (
              <div
                key={item.alertType}
                className={cn(
                  'flex items-center gap-3 rounded-lg border p-3',
                  item.visible
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-100 bg-slate-50/80 opacity-75'
                )}
              >
                <div className="flex shrink-0 flex-col gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveItem(item.alertType, 'up')}
                    className="grid h-7 w-7 place-items-center text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    aria-label={`Monter : ${entry.label}`}
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === sortedItems.length - 1}
                    onClick={() => moveItem(item.alertType, 'down')}
                    className="grid h-7 w-7 place-items-center text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    aria-label={`Descendre : ${entry.label}`}
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ background: '#f1f5f9' }}
                >
                  <Icon className="h-4 w-4 text-slate-600" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {indicator?.label ?? entry.label}
                    </p>
                    {tag ? (
                      <span className="shrink-0 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500">
                        {tag}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-400">Ordre #{index + 1}</p>
                </div>

                <label className="flex shrink-0 cursor-pointer flex-col items-end gap-1">
                  <button
                    type="button"
                    role="switch"
                    aria-label={`Afficher : ${entry.label}`}
                    aria-checked={item.visible}
                    onClick={() => setItemVisible(item.alertType, !item.visible)}
                    className={cn(
                      'relative h-6 w-10 rounded-full transition-colors',
                      item.visible ? 'bg-emerald-700' : 'bg-slate-500'
                    )}
                  >
                    <span
                      className="absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-all"
                      style={{ left: item.visible ? 20 : 2 }}
                    />
                  </button>
                  <span className="text-[10px] text-slate-500">
                    {item.visible ? 'Affiché' : 'Masqué'}
                  </span>
                </label>
              </div>
            );
          })}
        </div>

        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
          <button
            type="button"
            onClick={resetToDefaults}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Réinitialiser aux valeurs par défaut
          </button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
