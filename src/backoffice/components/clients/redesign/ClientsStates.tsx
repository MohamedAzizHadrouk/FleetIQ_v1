import type { LucideIcon } from 'lucide-react';
import { CloudOff, RotateCcw, SearchX } from 'lucide-react';
import { Button } from '../../ui/Button';

/** Chargement : squelette aux dimensions du tableau (évite le saut de mise en page). */
export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-label="Chargement des clients" className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-row items-center gap-4 px-4 py-6">
          <span className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-surface-muted" />
          <span className="h-3 w-48 animate-pulse rounded bg-surface-muted" />
          <span className="h-3 w-24 animate-pulse rounded bg-surface-muted max-md:hidden" />
          <span className="h-3 w-28 animate-pulse rounded bg-surface-muted max-md:hidden" />
          <span className="ml-auto h-5 w-16 animate-pulse rounded-pill bg-surface-muted" />
        </div>
      ))}
      <span className="sr-only">Chargement des clients…</span>
    </div>
  );
}

type Action = { label: string; icon: LucideIcon; onClick: () => void; primary?: boolean };

export function EmptyState({ title, text, action }: { title: string; text: string; action?: Action }) {
  const Icon = action?.icon;
  return (
    <div role="status" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-50 text-primary" aria-hidden="true">
        <SearchX size={22} />
      </span>
      <div>
        <p className="text-section text-text">{title}</p>
        <p className="mt-1 max-w-md text-small text-text-muted">{text}</p>
      </div>
      {action && Icon && (
        <Button variant={action.primary ? 'primary' : 'secondary'} onClick={action.onClick}>
          <Icon size={16} aria-hidden="true" /> {action.label}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-danger-50 text-danger" aria-hidden="true">
        <CloudOff size={22} />
      </span>
      <div>
        <p className="text-section text-text">Impossible de charger les clients</p>
        <p className="mt-1 max-w-md text-small text-text-muted">
          La connexion au serveur a échoué. Vos filtres sont conservés : réessayez dans un instant.
        </p>
      </div>
      <Button variant="primary" onClick={onRetry}>
        <RotateCcw size={16} aria-hidden="true" /> Réessayer
      </Button>
    </div>
  );
}
