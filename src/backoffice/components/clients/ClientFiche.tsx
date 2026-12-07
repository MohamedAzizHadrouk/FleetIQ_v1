/**
 * CLI-F-01 – Fiche « Détails du client » (œil du tableau) – carte FleetIQ 06.
 * Onglets : Synthèse (KPI + équipements) · Informations (Général, Contact, Configuration, Compte).
 * Sécurité : le mot de passe du compte client n'est jamais affiché (« •••• », sans bouton « afficher »).
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  Globe,
  Hash,
  Key,
  Mail,
  MapPin,
  Phone,
  Shield,
  TriangleAlert,
  Users,
  Wifi,
  WifiOff
} from 'lucide-react';
import { Modal } from '../Modal';
import { StatusTag, StatusTagFromLabel } from '../ui/StatusTag';
import type { ClientProfile, OfferChange, Pack, SimCard, SimConsumption, UserConnection } from '../../state/FleetStore';
import { daysBetween } from '../../state/mock/dates';
import { fmt, frDate, frIso, pct, type ClientInfo } from '../../utils/clientsKpis';

export type FicheTab = 'synthese' | 'equipements' | 'activite' | 'informations';
/** Onglets : Synthèse (KPI + équipements) · Informations */
const TABS: Array<{ key: FicheTab; label: string }> = [
  { key: 'synthese', label: 'Synthèse' },
  { key: 'informations', label: 'Informations' }
];
const normTab = (t: FicheTab): FicheTab =>
  t === 'activite' || t === 'equipements' ? 'synthese' : t;


type Props = {
  info: ClientInfo | null;
  profile?: ClientProfile;
  packs: Pack[];
  offerChanges: OfferChange[];
  userConnections: UserConnection[];
  simCards: SimCard[];
  simConsumption: SimConsumption[];
  canSeePrices: boolean;
  asOf: Date;
  now: Date;
  delayDays: number;
  connHours: number;
  initialTab?: FicheTab;
  onClose: () => void;
};

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'danger' | 'warning' | 'success' }) {
  const rail = tone === 'danger' ? 'shadow-rail-danger' : tone === 'warning' ? 'shadow-rail-warning' : '';
  return (
    <div className={`rounded-card border border-border bg-surface p-3 ${rail}`}>
      <div className="text-overline uppercase text-text-muted">{label}</div>
      <div className="mt-1 text-kpi text-text font-qty">{value}</div>
      {sub && <div className="text-mention text-text-muted">{sub}</div>}
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div>
      <div className="text-text-muted text-mention mb-1 flex items-center gap-1.5">
        <Icon size={12} aria-hidden="true" /> {label}
      </div>
      <div className="font-medium text-text break-words">{value || '-'}</div>
    </div>
  );
}

export function ClientFiche({
  info,
  profile,
  packs,
  asOf,
  now,
  delayDays,
  connHours,
  initialTab = 'synthese',
  onClose
}: Props) {
  const [tab, setTab] = useState<FicheTab>(normTab(initialTab));
  useEffect(() => setTab(normTab(initialTab)), [info?.client.id, initialTab]);
  const c = info?.client;
  const packName = useMemo(() => new Map(packs.map((p) => [p.id, p.name])), [packs]);

  if (!info || !c) return null;

  const connDays = Math.round(connHours / 24);
  const expiryTxt =
    info.daysToExpiry == null
      ? '—'
      : info.daysToExpiry >= 0
        ? `J-${info.daysToExpiry}`
        : `${info.daysToExpiry} j`;
  const expirySub = !info.active
    ? `Bloqué · échéance ${frIso(c.expiry)}`
    : info.blockedInDays != null
      ? `Expiré le ${frIso(c.expiry)} · bloqué dans ${info.blockedInDays} j`
      : `Échéance ${frIso(c.expiry)}`;
  const limit = c.vehicleLimit;
  const accountLimit = profile?.accountLimit ?? null;
  const daysSinceLogin = info.lastLogin ? Math.max(0, Math.round(daysBetween(info.lastLogin, asOf))) : null;

  return (
    <Modal isOpen={!!info} onClose={onClose} title="Détails du Client" size="xl">
      <div className="space-y-5 pb-1">
        {/* En-tête : type, statut, revendeur, pack, priorité */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-50 text-primary rounded-pill flex items-center justify-center">
              <Users size={24} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-section text-text">{c.name}</h3>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-mention">
                <span
                  className={`inline-flex h-6 px-2 items-center rounded-tag border text-mention font-medium ${
                    c.type === 'Revendeur' ? 'bg-info-50 text-info-700 border-info-200' : 'bg-neutral-50 text-neutral-700 border-neutral-200'
                  }`}
                >
                  {c.type === 'Revendeur' ? 'Revendeur' : 'Client final'}
                </span>
                {info.active ? (
                  info.blockedInDays != null ? (
                    <StatusTag label={`Actif · bloqué dans ${info.blockedInDays} j`} family="warning" icon={TriangleAlert} />
                  ) : (
                    <StatusTagFromLabel label="Actif" />
                  )
                ) : (
                  <StatusTagFromLabel label="Bloqué" />
                )}
                <span className="text-text-muted">
                  Propriétaire : {info.owner} · {info.packs.length ? info.packs.map((p) => p.name).join(' + ') : 'Sans pack'}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-overline uppercase text-text-muted">Priorité</div>
            <div className="mt-1">
              <StatusTagFromLabel label={info.priority} />
            </div>
          </div>
        </div>

        <div role="tablist" aria-label="Sections de la fiche" className="flex flex-wrap border-b border-border">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`relative min-h-[44px] px-1 mr-5 text-body transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus ${
                tab === t.key ? 'text-primary-hover font-semibold after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary-hover' : 'text-text-muted hover:text-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'synthese' && (
          <div className="space-y-5" role="tabpanel">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Tile label="Abonnement" value={expiryTxt} sub={expirySub} tone={!info.active || info.blockedInDays != null ? 'danger' : (info.daysToExpiry ?? 99) <= delayDays ? 'warning' : undefined} />
              <Tile
                label="Équipements connectés"
                value={`${info.connected} / ${info.assigned}`}
                sub={`${pct(info.connected, info.assigned)} % · données ≤ ${connDays} j`}
                tone={info.assigned && info.connected * 2 < info.assigned ? 'danger' : undefined}
              />
              <Tile
                label="Dernière connexion"
                value={daysSinceLogin == null ? 'jamais' : `${daysSinceLogin} j`}
                sub={info.lastLogin ? `${frDate(info.lastLogin)} · ${info.lastChannel}` : 'aucun utilisateur connecté'}
                tone={daysSinceLogin == null || daysSinceLogin > delayDays ? 'warning' : undefined}
              />
              <Tile label="Client depuis" value={frIso(c.createdAt)} sub="date de création (à confirmer back-end)" />
            </div>

            <div>
              <h4 className="text-small font-semibold text-text mb-2">Équipements ({fmt(info.assigned)})</h4>
              <div className="border border-border rounded-card overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-small min-w-[720px]">
                  <thead>
                    <tr className="bg-surface-muted border-b border-border text-overline uppercase text-text">
                      <th className="px-4 py-3">Équipement</th>
                      <th className="px-4 py-3">Pack</th>
                      <th className="px-4 py-3">Affecté le</th>
                      <th className="px-4 py-3">1er envoi</th>
                      <th className="px-4 py-3">Dernière position</th>
                      <th className="px-4 py-3">Connexion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {info.equipments.length ? (
                      info.equipments.map((e) => {
                        const last = e.lastCommunication ? new Date(e.lastCommunication) : null;
                        const days = last ? daysBetween(last, now) : null;
                        const ok = days != null && days * 24 <= connHours;
                        return (
                          <tr key={e.id} className="hover:bg-primary-50">
                            <td className="px-4 py-2.5">
                              <div className="font-medium text-text">{e.equipmentType ?? e.type}</div>
                              <div className="text-mention text-text-muted font-mono flex items-center gap-1">
                                <Hash size={11} aria-hidden="true" />
                                {e.serial}
                                {c.type === 'Revendeur' && <span className="font-sans"> · {e.client}</span>}
                              </div>
                            </td>
                            <td className="px-4 py-2.5">{e.packId != null ? packName.get(e.packId) ?? '—' : '—'}</td>
                            <td className="px-4 py-2.5 tabular-nums">{frIso(e.assignedAt ?? e.contractDate)}</td>
                            <td className="px-4 py-2.5 tabular-nums">{e.firstSendDate ? frIso(e.firstSendDate) : 'Jamais'}</td>
                            <td className="px-4 py-2.5 tabular-nums">{last ? `${frDate(last)} · ${Math.floor(days ?? 0)} j` : '—'}</td>
                            <td className="px-4 py-2.5">
                              <span
                                className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-tag border text-mention font-medium whitespace-nowrap ${
                                  !last
                                    ? 'bg-neutral-50 text-neutral-700 border-neutral-200'
                                    : ok
                                      ? 'bg-success-50 text-success-700 border-success-200'
                                      : 'bg-danger-50 text-danger-700 border-danger-200'
                                }`}
                              >
                                {ok ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
                                {!last ? 'Jamais connecté' : ok ? 'Connecté' : 'Non connecté'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-text-muted">
                          Aucun équipement affecté à ce client.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'informations' && (
          <div role="tabpanel" className="space-y-5 text-small">
            <section>
              <h4 className="text-small font-semibold text-text mb-3 pb-2 border-b border-border-subtle">Informations générales</h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                <Field icon={Hash} label="Type de client" value={c.type === 'Revendeur' ? 'Revendeur' : 'Simple'} />
                <Field icon={Building2} label="Revendeur" value={c.reseller} />
                <Field icon={Clock} label="Date d’expiration" value={frIso(c.expiry)} />
                <Field icon={Globe} label="Site web" value={profile?.website ?? ''} />
                <Field icon={Shield} label="Formule commerciale" value={profile?.formula ?? ''} />
                <Field icon={Clock} label="Décalage horaire" value={profile?.timezone ?? ''} />
              </div>
            </section>
            <section>
              <h4 className="text-small font-semibold text-text mb-3 pb-2 border-b border-border-subtle">Contact</h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                <div className="col-span-2">
                  <Field icon={MapPin} label="Adresse complète" value={profile?.address ?? ''} />
                </div>
                <Field icon={Phone} label="Téléphone 1" value={c.tel} />
                <Field icon={Mail} label="Email 1" value={c.email} />
                <Field icon={Phone} label="Téléphone 2" value={profile?.tel2 ?? ''} />
                <Field icon={Mail} label="Email 2" value={profile?.email2 ?? ''} />
              </div>
            </section>
            <section>
              <h4 className="text-small font-semibold text-text mb-3 pb-2 border-b border-border-subtle">Configuration</h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                <Field icon={Users} label="Nombre de véhicules autorisé" value={limit == null ? 'Illimité' : String(limit)} />
                <Field
                  icon={Users}
                  label="Nombre de comptes autorisé"
                  value={accountLimit == null ? '-' : accountLimit === -1 ? 'Illimité' : String(accountLimit)}
                />
              </div>
            </section>
            <section>
              <h4 className="text-small font-semibold text-text mb-3 pb-2 border-b border-border-subtle">Compte</h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                <Field icon={Users} label="Nom d’utilisateur" value={profile?.username ?? ''} />
                {/* Sécurité (FleetIQ 06) : jamais de mot de passe affiché, pas de bouton « afficher » */}
                <div>
                  <div className="text-text-muted text-mention mb-1 flex items-center gap-1.5">
                    <Key size={12} aria-hidden="true" /> Mot de passe
                  </div>
                  <div className="font-medium text-text" aria-label="Mot de passe masqué">
                    ••••
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

      </div>
    </Modal>
  );
}
