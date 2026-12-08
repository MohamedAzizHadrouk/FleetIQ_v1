import { BadgeCheck, CalendarClock, Lock, TriangleAlert } from 'lucide-react';
import { StatusTag } from '../../ui/StatusTag';
import type { ClientInfo } from '../../../utils/clientsKpis';

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

export const frDate = (d: Date | null | undefined) => (d ? d.toLocaleDateString('fr-FR') : '—');

export const frIsoDate = (iso: string | null | undefined) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : frDate(d);
};

/** « aujourd’hui », « il y a 3 j », sinon la date */
export function frDateShort(d: Date, asOf: Date) {
  const days = Math.round((asOf.getTime() - d.getTime()) / 86_400_000);
  if (days <= 0) return 'Aujourd’hui';
  if (days === 1) return 'Hier';
  if (days < 30) return `Il y a ${days} j`;
  return frDate(d);
}

/**
 * Statut d’abonnement : deux valeurs seulement, toujours avec pictogramme.
 * L’activité (connexion) et le parc ont leurs propres colonnes.
 */
export function StatusCell({ info }: { info: ClientInfo }) {
  return info.active ? (
    <span title="Abonnement en cours : le client accède à la plateforme">
      <StatusTag label="Actif" family="success" icon={BadgeCheck} />
    </span>
  ) : (
    <span title="Accès suspendu (paiement ou abonnement expiré)">
      <StatusTag label="Bloqué" family="danger" icon={Lock} />
    </span>
  );
}

/**
 * Équipements connectés : chiffres en couleur neutre ; seule la barre porte l’état.
 * Rouge uniquement si aucun équipement ne communique.
 */
export function ParcCell({ info, compact = false }: { info: ClientInfo; compact?: boolean }) {
  const n = info.assigned;
  if (!n) return <span className="text-mention text-text-muted">Aucun équipement</span>;
  const on = info.connected;
  const pct = Math.round((on * 100) / n);
  const bar = on === n ? 'bg-success' : on === 0 ? 'bg-danger' : 'bg-warning';
  return (
    <div className={compact ? 'min-w-[100px]' : 'min-w-[96px] xl:min-w-[130px]'} title={`${on} connecté(s) sur ${n} · ${pct} %`}>
      <div className="flex items-baseline gap-1 text-small">
        <span className="font-mono font-semibold text-text">{on.toLocaleString('fr-FR')}</span>
        <span className="text-text-muted">/ {n.toLocaleString('fr-FR')}</span>
        
      </div>
      <div className={`mt-1 h-1.5 w-full max-w-[140px] overflow-hidden rounded-pill ${on === 0 ? 'bg-danger-200' : 'bg-surface-muted'}`} aria-hidden="true">
        <div className={`h-full rounded-pill ${bar}`} style={{ width: `${Math.max(pct, on ? 4 : 0)}%` }} />
      </div>
    </div>
  );
}

/** Échéance : la date, plus une étiquette seulement quand il faut agir. */
export function ExpiryCell({ info, windowDays }: { info: ClientInfo; windowDays: number }) {
  const d = info.daysToExpiry;
  const date = frIsoDate(info.client.expiry);
  let tag: JSX.Element | null = null;
  if (info.active && info.blockedInDays != null) {
    tag = <StatusTag label={`Expiré · blocage J-${info.blockedInDays}`} family="danger" icon={TriangleAlert} />;
  } else if (info.active && d != null && d >= 0 && d <= windowDays) {
    tag = <StatusTag label={d === 0 ? 'Aujourd’hui' : `J-${d}`} family="warning" icon={CalendarClock} />;
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-text">{date}</span>
      {tag}
    </div>
  );
}

/** Échéance dans la fenêtre (abonnement encore actif). */
export const isExpiring = (i: ClientInfo, windowDays: number) =>
  i.active && i.daysToExpiry != null && i.daysToExpiry <= windowDays;

/** Au moins un équipement ne communique plus. */
export const isOffline = (i: ClientInfo) => i.assigned > 0 && i.connected < i.assigned;

/* ---- Activité des utilisateurs (dernière connexion) : tranches sans chevauchement ---- */
export type ActivityBucket = 'j7' | 'j8_30' | 'plus30' | 'jamais';
export const ACTIVITY_LABEL: Record<ActivityBucket, string> = {
  j7: 'Connecté ces 7 derniers jours',
  j8_30: 'Dernière connexion entre 8 et 30 j',
  plus30: 'Aucune connexion depuis plus de 30 j',
  jamais: 'Jamais connecté'
};
export function activityBucket(i: ClientInfo, asOf: Date): ActivityBucket {
  if (!i.lastLogin) return 'jamais';
  const days = (asOf.getTime() - i.lastLogin.getTime()) / 86_400_000;
  return days <= 7 ? 'j7' : days <= 30 ? 'j8_30' : 'plus30';
}

/** « 2027-02 » → « février 2027 » */
export function monthLabel(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}
