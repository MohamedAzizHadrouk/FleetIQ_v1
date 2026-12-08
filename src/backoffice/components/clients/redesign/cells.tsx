import { BadgeCheck, CalendarClock, Crown, Eye, Lock, MoonStar, Package, ShieldCheck, TriangleAlert, Wrench } from 'lucide-react';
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

/** Sans connexion depuis plus de N jours → « Non actif » (même seuil que l’écran précédent). */
export const INACTIVITY_DAYS = 3;

export type ClientState = 'active' | 'inactive' | 'blocked';

/** Actif = non bloqué et connecté récemment · Non actif = non bloqué mais pas de connexion récente · Bloqué = accès suspendu */
export function clientState(i: ClientInfo, asOf: Date): ClientState {
  if (!i.active) return 'blocked';
  if (!i.lastLogin) return 'inactive';
  return (asOf.getTime() - i.lastLogin.getTime()) / 86_400_000 > INACTIVITY_DAYS ? 'inactive' : 'active';
}

/** Statut : trois valeurs définies, toujours avec pictogramme et info-bulle. */
export function StatusCell({ info, asOf }: { info: ClientInfo; asOf: Date }) {
  const st = clientState(info, asOf);
  if (st === 'blocked')
    return (
      <span title="Bloqué : accès suspendu (paiement ou abonnement expiré)">
        <StatusTag label="Bloqué" family="danger" icon={Lock} />
      </span>
    );
  if (st === 'inactive')
    return (
      <span
        title={
          info.lastLogin
            ? `Non actif : abonnement en cours, mais aucune connexion depuis plus de ${INACTIVITY_DAYS} jours`
            : 'Non actif : abonnement en cours, mais jamais connecté à la plateforme'
        }
      >
        <StatusTag label="Non actif" family="warning" icon={MoonStar} />
      </span>
    );
  return (
    <span title={`Actif : abonnement en cours et connexion ces ${INACTIVITY_DAYS} derniers jours`}>
      <StatusTag label="Actif" family="success" icon={BadgeCheck} />
    </span>
  );
}

/** Les packs ne concernent que les clients directs Tunav (les revendeurs gèrent leurs propres offres). */
export const hasPacks = (i: ClientInfo) => i.client.type !== 'Revendeur' && i.client.reseller === 'Tunav';

/** « FleetIQ Mechanic » → « Mechanic » : le préfixe est commun à toutes les offres */
export const packShort = (name: string) => name.replace(/^FleetIQ\s+/i, '');

/** Identité visuelle de chaque offre (couleurs TUNAV + une teinte par offre) */
const PACK_STYLE: Record<string, { icon: typeof Crown; bg: string }> = {
  pro: { icon: Crown, bg: 'linear-gradient(135deg,#0848FE 0%,#0099FF 100%)' },
  secure: { icon: ShieldCheck, bg: 'linear-gradient(135deg,#1F2937 0%,#3F3F3F 100%)' },
  vision: { icon: Eye, bg: 'linear-gradient(135deg,#6D28D9 0%,#0099FF 100%)' },
  mechanic: { icon: Wrench, bg: 'linear-gradient(135deg,#B45309 0%,#F59E0B 100%)' }
};

/** Fond de l’offre (dégradé), réutilisé par les barres de la vue BI pour garder la même couleur */
export const packBackground = (name: string) => PACK_STYLE[packShort(name).toLowerCase()]?.bg ?? '#0848FE';

export function PackBadge({ name }: { name: string }) {
  const short = packShort(name);
  const st = PACK_STYLE[short.toLowerCase()];
  if (!st)
    return (
      <span className="inline-flex items-center gap-1 rounded-pill border border-primary-200 bg-primary-50 px-2 py-0.5 text-mention text-primary">
        <Package size={12} aria-hidden="true" />
        {short}
      </span>
    );
  const Icon = st.icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-mention font-medium tracking-wide text-white shadow-[0_1px_2px_rgba(15,23,42,.25),inset_0_1px_0_rgba(255,255,255,.25)]"
      style={{ background: st.bg }}
    >
      <Icon size={12} strokeWidth={2.25} aria-hidden="true" />
      {short}
    </span>
  );
}

/** Pack(s) d’un client direct Tunav : le premier en badge, les suivants en « +n » (liste en info-bulle). */
export function PackCell({ info }: { info: ClientInfo }) {
  if (!hasPacks(info)) return <span className="text-text-muted" title="Les packs concernent uniquement les clients directs Tunav">—</span>;
  if (!info.packs.length) return <span className="text-mention text-text-muted">Sans pack</span>;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5" title={info.packs.map((p) => `${p.name} · ${p.equipments} équip.`).join('\n')}>
      <PackBadge name={info.packs[0].name} />
      {info.packs.length > 1 && <span className="text-mention font-medium text-text-muted">+{info.packs.length - 1}</span>}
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
    <div className={compact ? 'min-w-[100px]' : 'min-w-[76px] xl:min-w-[100px] 2xl:min-w-[130px]'} title={`${on} connecté(s) sur ${n} · ${pct} %`}>
      <div className="flex items-baseline gap-1 text-small">
        <span className="font-mono font-semibold text-text">{on.toLocaleString('fr-FR')}</span>
        <span className="text-text-muted">/ {n.toLocaleString('fr-FR')}</span>
        
      </div>
      <div className={`mt-1 h-1.5 w-full max-w-[90px] xl:max-w-[110px] 2xl:max-w-[140px] overflow-hidden rounded-pill ${on === 0 ? 'bg-danger-200' : 'bg-surface-muted'}`} aria-hidden="true">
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
