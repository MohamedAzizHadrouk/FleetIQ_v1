import {
  BarChart3, Bell, BellOff, Check, ChevronDown, LayoutDashboard, Lock, LogOut,
  Mail, MapPinned, Menu, Moon, Radio, Settings, Siren, Sun, Truck, UserCircle, Users,
  type LucideIcon,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface TopBarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  unreadAlertsCount?: number;
  hideBadges?: boolean;
  onToggleHideBadges?: () => void;
  darkMode?: boolean;
  onToggleTheme?: () => void;
  onLogout?: () => void;
}

interface Section {
  id: string;
  label: string;
  icon: LucideIcon;
  locked?: boolean;
}

const modules: Section[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, locked: true },
  { id: 'suivie', label: 'Suivi', icon: MapPinned },
  { id: 'parc', label: 'Parc', icon: Truck },
  { id: 'alertes', label: 'Alertes', icon: Siren },
  { id: 'rapports', label: 'Rapports', icon: BarChart3, locked: true },
  { id: 'surveillance', label: 'Surveillance', icon: Radio, locked: true },
];

const administration: Section[] = [
  { id: 'administration', label: 'Gestion des comptes', icon: UserCircle },
  { id: 'departments', label: 'Gestion des départements', icon: Users },
  { id: 'alert_configuration', label: 'Paramétrage des alertes', icon: Settings },
  { id: 'notifications', label: 'Envoi des alertes par Mail/SMS', icon: Mail },
];

const sectionTitles: Record<string, string> = {
  suivie: 'Suivi de flotte',
  parc: 'Gestion du parc',
  gestion_sinistres: 'Gestion des sinistres',
  alert_history: 'Historique des alertes',
  rapport_detail: 'Détail du rapport',
};

const railButton = 'relative flex h-12 w-full shrink-0 items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-slate-500';
const headerButton = 'inline-flex shrink-0 items-center justify-center h-11 min-w-11 rounded-control hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary data-[state=open]:bg-primary-50 data-[state=open]:text-primary';
const menuStyle = 'z-[1500] max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[calc(100vw-16px)] overflow-y-auto rounded-card border-neutral-200 p-1.5 font-sans text-text shadow-raised';
const menuItem = 'min-h-11 cursor-pointer gap-3 rounded-control px-3 text-small focus:bg-primary-50 focus:text-primary data-[highlighted]:bg-primary-50 data-[highlighted]:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary';
const counter = 'inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold tabular-nums text-white';

export function TopBar({
  activeSection,
  onSectionChange,
  unreadAlertsCount = 0,
  hideBadges = false,
  onToggleHideBadges,
  darkMode = false,
  onToggleTheme,
  onLogout,
}: TopBarProps) {
  const adminPage = administration.find(item => item.id === activeSection);
  const sectionTitle = sectionTitles[activeSection] ?? adminPage?.label ??
    modules.find(item => item.id === activeSection)?.label;
  const moduleId = activeSection === 'alert_history' ? 'alertes'
    : activeSection === 'gestion_sinistres' ? 'parc' : activeSection;
  const showCount = !hideBadges && unreadAlertsCount > 0;
  const count = unreadAlertsCount > 99 ? '99+' : unreadAlertsCount;
  const badgeLabel = hideBadges ? "Afficher les badges d’alerte" : "Masquer les badges d’alerte";
  const themeLabel = darkMode ? 'Activer le mode clair' : 'Activer le mode sombre';

  return (
    <>
      <header className="relative z-50 flex h-14 shrink-0 items-center bg-white pe-2 font-sans text-text shadow-[inset_0_-1px_0_#E2E8F0] sm:pe-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Menu principal" className={`${headerButton} mx-1 lg:hidden`}>
              <Menu size={22} aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" collisionPadding={8} sideOffset={8} className={`${menuStyle} w-64`}>
            <DropdownMenuLabel className="px-3 text-mention text-text-muted">Navigation</DropdownMenuLabel>
            {modules.map(({ id, label, icon: Icon, locked }) => (
              <DropdownMenuItem key={id} className={menuItem} disabled={locked}
                aria-current={moduleId === id ? 'page' : undefined}
                onSelect={() => onSectionChange(id)}>
                <Icon size={19} aria-hidden />
                {label}
                {id === 'alertes' && showCount && !onToggleHideBadges && <span className={`${counter} ms-auto`}>{count}</span>}
                {moduleId === id && <Check className="ms-auto" size={17} aria-hidden />}
                {locked && <Lock className="ms-auto" size={14} aria-label="Bientôt disponible" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="hidden w-16 shrink-0 items-center justify-center lg:flex">
          <img src="/brand/tunav-symbole-blanc.svg" alt="TUNAV" className="size-9 rounded-control bg-primary" />
        </div>
        <span className="shrink-0 text-[20px] font-bold leading-none tracking-tight">
          Fleet<span className="text-primary">IQ</span>
        </span>
        <span className="mx-4 hidden h-5 w-px shrink-0 bg-neutral-200 min-[420px]:block" />
        <h1 className="hidden truncate text-small font-medium min-[420px]:block sm:text-body">{sectionTitle}</h1>

        <div className="ms-auto flex shrink-0 items-center ps-1">
          {onToggleTheme && (
            <button type="button" data-theme-toggle className={headerButton} onClick={onToggleTheme}
              aria-label={themeLabel} title={themeLabel}>
              {darkMode ? <Sun size={20} strokeWidth={1.75} aria-hidden /> : <Moon size={20} strokeWidth={1.75} aria-hidden />}
            </button>
          )}
          {onToggleHideBadges && (
            <button type="button" className={`${headerButton} relative`} onClick={onToggleHideBadges}
              title={badgeLabel} aria-label={showCount ? `${badgeLabel} (${unreadAlertsCount})` : badgeLabel}>
              {hideBadges ? <BellOff size={20} strokeWidth={1.75} aria-hidden /> : <Bell size={20} strokeWidth={1.75} aria-hidden />}
              {showCount && <span className={`${counter} absolute end-0 top-0.5 ring-2 ring-white`}>{count}</span>}
            </button>
          )}
          <span className="mx-1 h-6 w-px bg-neutral-200 sm:mx-3" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Administration" title="Administration"
                className={`${headerButton} group gap-2 px-1.5 sm:px-2 ${adminPage ? 'bg-primary-50 text-primary' : ''}`}>
                <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-small font-semibold text-text" aria-hidden>A</span>
                <span className="hidden text-small font-medium sm:inline">Administration</span>
                <ChevronDown size={15} className="transition-transform group-data-[state=open]:rotate-180" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" collisionPadding={8} sideOffset={8} className={`${menuStyle} w-[300px]`}>
              <DropdownMenuLabel className="px-3 text-mention text-text-muted">Administration</DropdownMenuLabel>
              {administration.map(({ id, icon: Icon, label }) => (
                <DropdownMenuItem key={id} className={menuItem}
                  aria-current={activeSection === id ? 'page' : undefined}
                  onSelect={() => onSectionChange(id)}>
                  <Icon size={18} className="shrink-0" aria-hidden />
                  {label}
                </DropdownMenuItem>
              ))}
              {onLogout && (
                <>
                  <DropdownMenuSeparator className="mx-1 bg-neutral-200" />
                  <DropdownMenuItem onSelect={onLogout}
                    className="min-h-11 cursor-pointer gap-3 rounded-control px-3 text-small font-medium text-danger focus:bg-danger-50 focus:text-danger-hover">
                    <LogOut size={18} aria-hidden />Déconnexion
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <nav aria-label="Navigation principale" className="fixed bottom-0 start-0 top-14 z-40 hidden w-16 flex-col gap-1 overflow-y-auto border-e border-neutral-200 bg-white py-2 text-text lg:flex">
        {modules.map(({ id, label, icon: Icon, locked }) => {
          const active = moduleId === id;
          const title = locked ? `${label} — bientôt disponible` : label;
          return (
            <button key={id} type="button" disabled={locked}
              aria-current={active ? 'page' : undefined}
              aria-label={title} title={title} onClick={() => onSectionChange(id)}
              className={`${railButton} ${active ? 'bg-primary-50 text-primary' : 'enabled:hover:bg-slate-100'}`}>
              {active && <span className="absolute inset-y-1 start-0 w-[3px] rounded-e-full bg-primary" />}
              <Icon size={22} strokeWidth={active ? 2 : 1.75} aria-hidden />
              {locked && <Lock className="absolute end-2 top-1.5" size={11} aria-hidden />}
            </button>
          );
        })}
      </nav>
    </>
  );
}
