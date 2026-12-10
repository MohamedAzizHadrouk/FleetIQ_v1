import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CalendarClock,
  ChevronRight,
  Cpu,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings2,
  UserRound,
  Users,
  Wallet,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import { Button } from '../../ui/Button';
import { StatusTag } from '../../ui/StatusTag';
import { FOCUS, TRANSITION } from '../../ui/focus';
import type { ClientInfo } from '../../../utils/clientsKpis';
import type { ClientProfile, FleetClient, FleetEquipment } from '../../../state/FleetStore';
import { ExpiryCell, PackBadge, ParcCell, StatusCell, frDate, frDateShort, frIsoDate, hasPacks, initials } from './cells';

type Tab = 'clients' | 'equipements' | 'infos';

type Props = {
  info: ClientInfo | null;
  profile?: ClientProfile;
  subClients: ClientInfo[];
  asOf: Date;
  connHours: number;
  expiryWindow: number;
  canAddEdit: boolean;
  canPay: boolean;
  onClose: () => void;
  onOpenClient: (id: number) => void;
  onEdit: (c: FleetClient) => void;
  onPayment: (c: FleetClient) => void;
  onManageEquipments: (c: FleetClient) => void;
};

const EQ_PREVIEW = 8;

/**
 * Fiche client en panneau latéral : la liste reste visible derrière,
 * les actions principales sont en haut, le détail est rangé en onglets.
 */
export function ClientDrawer({
  info,
  profile,
  subClients,
  asOf,
  connHours,
  expiryWindow,
  canAddEdit,
  canPay,
  onClose,
  onOpenClient,
  onEdit,
  onPayment,
  onManageEquipments
}: Props) {
  const isReseller = info?.client.type === 'Revendeur';
  const [tab, setTab] = useState<Tab>('equipements');
  const [showAllEq, setShowAllEq] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Onglet par défaut selon le type, focus sur « Fermer », retour du focus à la fermeture
  useEffect(() => {
    if (!info) return;
    setTab(isReseller ? 'clients' : 'equipements');
    setShowAllEq(false);
  }, [info?.client.id, isReseller]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!info) return;
    lastFocus.current = (document.activeElement as HTMLElement) ?? null;
    closeRef.current?.focus();
    // Échap ferme la fiche seulement si le focus est dedans (pas quand une fenêtre Paiement / Modifier est ouverte)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && panelRef.current?.contains(document.activeElement)) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
    };
  }, [!!info]); // eslint-disable-line react-hooks/exhaustive-deps

  const packName = useMemo(() => new Map((info?.packs ?? []).map((p) => [p.packId, p.name])), [info]);

  if (!info) return null;
  const c = info.client;

  const eqState = (e: FleetEquipment): { label: string; family: 'success' | 'warning' | 'neutral'; on: boolean } => {
    if (!e.lastCommunication) return { label: 'Jamais connecté', family: 'neutral', on: false };
    const last = new Date(e.lastCommunication);
    const hours = (Date.now() - last.getTime()) / 3_600_000;
    if (hours <= connHours) return { label: 'Connecté', family: 'success', on: true };
    return { label: `Hors ligne · ${frDateShort(last, asOf).toLowerCase()}`, family: 'warning', on: false };
  };
  const eqs = [...info.equipments].sort((a, b) => Number(eqState(a).on) - Number(eqState(b).on));
  const eqShown = showAllEq ? eqs : eqs.slice(0, EQ_PREVIEW);

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    ...(isReseller ? [{ id: 'clients' as Tab, label: 'Ses clients', count: subClients.length }] : []),
    { id: 'equipements', label: isReseller ? 'Équipements du réseau' : 'Équipements', count: info.assigned },
    { id: 'infos', label: 'Informations' }
  ];

  return (
    <div className="fixed inset-0 z-overlay flex justify-end" role="presentation">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-[#0f172a]/30" onClick={onClose} tabIndex={-1} />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fiche-title"
        className="relative flex h-full w-full max-w-[560px] flex-col bg-surface shadow-overlay"
      >
        {/* En-tête : identité + statut + actions */}
        <header className="border-b border-border px-5 pb-4 pt-5">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-50 text-small font-semibold text-primary" aria-hidden="true">
              {initials(c.name)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="fiche-title" className="truncate text-h4 text-text">
                {c.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-mention text-text-muted">
                <StatusCell info={info} asOf={asOf} />
                <span>{isReseller ? 'Revendeur' : 'Client final'}</span>
                <span aria-hidden="true">·</span>
                <span>{info.owner === 'Tunav (direct)' ? (isReseller ? 'Rattaché à Tunav' : info.owner) : `Revendeur : ${info.owner}`}</span>
                {hasPacks(info) && info.packs.map((p) => <PackBadge key={p.packId} name={p.name} />)}
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              aria-label="Fermer la fiche"
              onClick={onClose}
              className={`grid h-control w-control place-items-center rounded-control text-text-muted hover:bg-primary-50 hover:text-primary ${FOCUS} ${TRANSITION}`}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {canAddEdit && (
              <Button variant="primary" onClick={() => onEdit(c)}>
                <Pencil size={16} aria-hidden="true" /> Modifier
              </Button>
            )}
            {canPay && (
              <Button variant="secondary" onClick={() => onPayment(c)}>
                <Wallet size={16} aria-hidden="true" /> {info.active ? 'Paiement / blocage' : 'Débloquer (paiement)'}
              </Button>
            )}
            {!isReseller && canAddEdit && (
              <Button variant="secondary" onClick={() => onManageEquipments(c)}>
                <Settings2 size={16} aria-hidden="true" /> Équipements
              </Button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {/* L'essentiel */}
          <section aria-label="Synthèse" className="grid grid-cols-2 gap-3 px-5 pt-4">
            <Tile label="Échéance">
              <ExpiryCell info={info} windowDays={expiryWindow} />
            </Tile>
            <Tile label="Équipements connectés">
              <ParcCell info={info} compact />
            </Tile>
            <Tile label="Dernière connexion">
              <span className="text-text">
                {info.lastLogin ? `${frDateShort(info.lastLogin, asOf)}${info.lastChannel ? ` · ${info.lastChannel}` : ''}` : 'Jamais connecté'}
              </span>
            </Tile>
            <Tile label="Client depuis">
              <span className="text-text">{frIsoDate(c.createdAt)}</span>
            </Tile>
          </section>

          {info.reasons.length > 0 && (
            <section aria-label="À traiter" className="mx-5 mt-3 rounded-card border border-warning-200 bg-warning-50 px-3 py-2">
              <p className="text-overline uppercase text-warning-700">À traiter</p>
              <ul className="mt-1 space-y-0.5">
                {info.reasons.slice(0, 3).map((r) => (
                  <li key={r.reason} className="text-small text-text">
                    <span className="font-medium">{r.reason}</span> <span className="text-text-muted">→ {r.action}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Détail à la demande */}
          <div role="tablist" aria-label="Détail du client" className="sticky top-0 z-10 mt-4 flex gap-1 border-b border-border bg-surface px-5">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                aria-controls={`fiche-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 px-2.5 py-2.5 text-small font-medium ${FOCUS} ${TRANSITION} ${
                  tab === t.id ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'
                }`}
              >
                {t.label}
                {t.count != null && <span className="ml-1.5 rounded-pill bg-surface-muted px-1.5 text-mention text-text-muted">{t.count}</span>}
              </button>
            ))}
          </div>

          <div className="px-5 py-4">
            {tab === 'clients' && (
              <div id="fiche-clients" role="tabpanel">
                {subClients.length === 0 ? (
                  <p className="py-6 text-center text-small text-text-muted">Ce revendeur n’a pas encore de client.</p>
                ) : (
                  <ul className="divide-y divide-border rounded-card border border-border">
                    {subClients.map((s) => (
                      <li key={s.client.id}>
                        <button
                          type="button"
                          onClick={() => onOpenClient(s.client.id)}
                          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${FOCUS} ${TRANSITION} hover:bg-primary-50/60`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-small font-semibold text-text">{s.client.name}</p>
                            <p className="text-mention text-text-muted">
                              {s.assigned ? `${s.connected} / ${s.assigned} équip. connectés` : 'Aucun équipement'} · échéance {frIsoDate(s.client.expiry)}
                            </p>
                          </div>
                          <StatusCell info={s} asOf={asOf} />
                          <ChevronRight size={16} className="text-text-muted" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'equipements' && (
              <div id="fiche-equipements" role="tabpanel">
                {eqs.length === 0 ? (
                  <p className="py-6 text-center text-small text-text-muted">Aucun équipement affecté à ce client.</p>
                ) : (
                  <>
                    <ul className="divide-y divide-border rounded-card border border-border">
                      {eqShown.map((e) => {
                        const st = eqState(e);
                        return (
                          <li key={e.id} className="flex items-center gap-3 px-3 py-2.5">
                            <Cpu size={16} className="shrink-0 text-text-muted" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-mono text-small text-text">{e.serial}</p>
                              <p className="truncate text-mention text-text-muted">
                                {info.client.reseller === 'Tunav' && !isReseller ? (e.packId != null && packName.get(e.packId)) || 'Sans pack' : 'Équipement'}
                                {e.car ? ` · ${e.car}` : ''}
                                {isReseller && e.client ? ` · ${e.client}` : ''}
                              </p>
                            </div>
                            <StatusTag label={st.label} family={st.family} icon={st.on ? Wifi : WifiOff} />
                          </li>
                        );
                      })}
                    </ul>
                    {eqs.length > EQ_PREVIEW && (
                      <Button variant="ghost" size="compact" className="mt-2" onClick={() => setShowAllEq((v) => !v)}>
                        {showAllEq ? 'Afficher moins' : `Afficher les ${eqs.length} équipements`}
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}

            {tab === 'infos' && (
              <div id="fiche-infos" role="tabpanel" className="space-y-4">
                <InfoGroup title="Contact">
                  <InfoRow icon={Mail} label="E-mail" value={c.email} extra={profile?.email2} />
                  <InfoRow icon={Phone} label="Téléphone" value={c.tel} extra={profile?.tel2} />
                  <InfoRow icon={MapPin} label="Adresse" value={profile?.address} />
                  <InfoRow icon={Globe} label="Site web" value={profile?.website} />
                </InfoGroup>
                <InfoGroup title="Abonnement et configuration">
                  <InfoRow icon={CalendarClock} label="Date d’expiration" value={frIsoDate(c.expiry)} />
                  <InfoRow icon={Settings2} label="Formule" value={profile?.formula} />
                  <InfoRow
                    icon={Cpu}
                    label="Véhicules autorisés"
                    value={c.vehicleLimit == null || c.vehicleLimit < 0 ? 'Illimité' : String(c.vehicleLimit)}
                  />
                  <InfoRow
                    icon={Users}
                    label="Comptes autorisés"
                    value={profile?.accountLimit == null ? undefined : profile.accountLimit < 0 ? 'Illimité' : String(profile.accountLimit)}
                  />
                  <InfoRow icon={Globe} label="Décalage horaire" value={profile?.timezone} />
                </InfoGroup>
                {hasPacks(info) && (
                  <section aria-labelledby="fiche-packs-title">
                    <h3 id="fiche-packs-title" className="mb-1.5 text-overline uppercase text-text-muted">Packs du client</h3>
                    {c.packs.length ? (
                      <ul className="divide-y divide-border rounded-card border border-border px-3">
                        {c.packs.map((assignment) => (
                          <li key={assignment.packId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                            <PackBadge name={packName.get(assignment.packId) ?? `Pack ${assignment.packId}`} />
                            <span className="text-mention text-text-muted">
                              Affecté le {frIsoDate(assignment.assignedAt)} · Échéance {frIsoDate(assignment.expiresAt ?? c.expiry)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-small text-text-muted">Sans pack</p>}
                  </section>
                )}
                <InfoGroup title="Compte">
                  <InfoRow icon={UserRound} label="Identifiant" value={profile?.username} />
                  <InfoRow icon={CalendarClock} label="Créé le" value={frIsoDate(c.createdAt)} />
                </InfoGroup>
                <p className="text-mention text-text-muted">Données au {frDate(asOf)}.</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-surface px-3 py-2.5">
      <p className="mb-1 text-overline uppercase text-text-muted">{label}</p>
      <div className="text-small">{children}</div>
    </div>
  );
}

function InfoGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 text-overline uppercase text-text-muted">{title}</h3>
      <dl className="divide-y divide-border rounded-card border border-border">{children}</dl>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  extra
}: {
  icon: typeof Mail;
  label: string;
  value?: string | null;
  extra?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 px-3 py-2">
      <Icon size={15} className="mt-0.5 shrink-0 text-text-muted" aria-hidden="true" />
      <dt className="w-36 shrink-0 text-small text-text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 break-words text-small text-text">
        {value?.trim() ? value : <span className="text-text-muted">Non renseigné</span>}
        {extra?.trim() ? <span className="block text-text-muted">{extra}</span> : null}
      </dd>
    </div>
  );
}
