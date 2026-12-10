/**
 * Tableau de bord v3 – carte FleetIQ 05 (maquette Main-v3 · Documentation-TableauDeBord-v3).
 * - Vue Tunav (Admin TUNAV, Finance) : TDB-D-01…D-12, tout le réseau.
 * - Vue revendeur : TDB-R-01…R-08, ses clients seulement (@ResellerId), sans stock Tunav, sans puces, sans packs Tunav.
 * - Toujours la vue complète (ex-« Toutes ») — filtre Vue équipe retiré.
 * - Aucun prix sur cette page.
 */
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { TableExportButtons } from '../components/TableExportButtons';
import { BellMenu, UrgentBand } from '../components/dashboard/BellMenu';
import { DetailModal, type DetailSpec } from '../components/dashboard/DetailModal';
import { GoalKpiCard } from '../components/dashboard/GoalKpiCard';
import { EquipmentPartsCard, SimPartsCard } from '../components/dashboard/PartsCards';
import { ParkHealthRings } from '../components/dashboard/WhereToActCards';
import { DailyActions, DashboardKpiAction, dailyActions } from '../components/dashboard/DailyActions';
import { TopSimOverconsumption } from '../components/dashboard/TopSimOverconsumption';
import { PageChrome, PageShell, SectionRule } from '../components/shell/PageShell';
import { useFleetStore } from '../state/FleetStore';
import { buildMaquetteDashboard } from '../state/mock/maquetteDashboard';
import { addDays, startOfDay, toIsoDate } from '../state/mock/dates';
import { isTunavPackClient, packRenewalOffset, packSales } from '../state/mock/clientPacks';
import { clientStateAt } from '../utils/clientsKpis';
import { useBackofficeRole } from '../hooks/useBackofficePermissions';
import { canAccessRoute, type BackofficeRouteKey } from '../utils/backofficePermissions';
import {
  fmt,
  pct,
  PRIORITY_LABELS,
  type DashboardScope,
  type GoalKpi,
  type TodoItem
} from '../utils/dashboardKpis';
import { exportTableToExcel, exportTableToPdf } from '../utils/tableExport';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="col-span-12 grid grid-cols-12 gap-4">
      <SectionRule id={id} title={title} />
      {children}
    </section>
  );
}

export function DashboardPage() {
  const { currentUserName, clients, packs, equipments, offerChanges, dashboardSettings } = useFleetStore();
  const role = useBackofficeRole();
  const isReseller = role === 'revendeur';
  const canOpen = useCallback((route: BackofficeRouteKey) => (role ? canAccessRoute(role, route) : false), [role]);

  const asOf = useMemo(() => startOfDay(new Date()), []);
  const asOfIso = toIsoDate(asOf);
  const [bellOpen, setBellOpen] = useState(false);
  const [detail, setDetail] = useState<DetailSpec | null>(null);
  const scope: DashboardScope = useMemo(
    () => (isReseller ? { kind: 'reseller', name: currentUserName } : { kind: 'network' }),
    [isReseller, currentUserName]
  );

  const subscriptionStats = useMemo(() => {
    const direct = clients.filter(isTunavPackClient);
    const sales = packSales(direct, offerChanges);
    const soldWithin30 = (end: Date) => {
      const from = toIsoDate(addDays(end, -29));
      const to = toIsoDate(end);
      return sales.filter(({ date }) => date >= from && date <= to).length;
    };
    const directNames = new Set(direct.map((client) => client.name));
    const counts = new Map<number, number>();
    for (const e of equipments) {
      if (e.packId != null && directNames.has(e.client)) counts.set(e.packId, (counts.get(e.packId) ?? 0) + 1);
    }
    const rank = packs.map((pack) => {
      const clients = direct.filter((client) => client.packs.some(({ packId }) => packId === pack.id)).length;
      return { packId: pack.id, name: pack.name, clients, tunav: clients, resellers: 0, equipments: counts.get(pack.id) ?? 0 };
    }).sort((a, b) => b.clients - a.clients || b.equipments - a.equipments);
    return {
      rank,
      sold: soldWithin30(asOf),
      previous: soldWithin30(addDays(asOf, -30)),
      lastYear: soldWithin30(new Date(asOf.getFullYear() - 1, asOf.getMonth(), asOf.getDate())),
      renewals: direct.filter((client) => packRenewalOffset(client, asOf, 30, 0) != null).length,
      urgent: direct.flatMap((client) => {
        const days = packRenewalOffset(client, asOf, 10, 0);
        return days != null && clientStateAt(client, asOf, dashboardSettings.graceDays) === 'active' ? [{ client, days }] : [];
      }),
      clientsWithPacks: direct.filter((client) => client.packs.length).length,
      assignments: direct.reduce((sum, client) => sum + client.packs.length, 0)
    };
  }, [clients, packs, equipments, offerChanges, asOf, dashboardSettings.graceDays]);
  const data = useMemo(() => {
    const demo = buildMaquetteDashboard(scope, asOf);
    if (scope.kind !== 'network') return demo;
    const s = subscriptionStats;
    return {
      ...demo,
      packRank: s.rank,
      packClientsTotal: s.clientsWithPacks,
      kpis: demo.kpis.map<GoalKpi>((k) => k.snapshotKey === 'packsVendus30' ? {
        ...k,
        label: 'Packs vendus · 30 j · Tunav',
        value: s.sold,
        info: s.rank[0]?.clients ? `${s.rank[0].name} en tête` : 'Aucun pack',
        context: `${fmt(s.assignments)} affectations pour ${fmt(s.clientsWithPacks)} clients`,
        table: { headers: ['Pack', 'Clients distincts', 'Équipements'], rows: s.rank.map((pack) => [pack.name, pack.clients, pack.equipments]) },
        prev: { m30: [s.previous], y1: [s.lastYear] }
      } : k),
      todo: demo.todo.flatMap((item) => item.id !== 'expire10' ? [item] : s.urgent.length ? [{
        ...item,
        count: s.urgent.length,
        detail: 'Clients directs avec au moins une échéance de pack dans les 10 prochains jours.',
        table: { headers: ['Client', 'Échéance'], rows: s.urgent.map(({ client, days }) => [client.name, `J-${days}`]) }
      }] : [])
    };
  }, [scope, asOf, subscriptionStats]);

  const [kpiDetailId, setKpiDetailId] = useState<string | null>(null);
  const actionsForToday = dailyActions(data, subscriptionStats.renewals).filter(action => canOpen(action.route));

  /* ---------- fenêtres de détail ---------- */
  const kpiSpec = (k: GoalKpi): DetailSpec => {
    const rate = k.of != null ? pct(k.value, k.of) : null;
    return {
      title: k.label,
      kpiId: k.id,
      big: rate != null ? `${rate} %` : fmt(k.value),
      caption: `${fmt(k.value)}${k.of != null ? ` sur ${fmt(k.of)}` : ''} ${k.unit} · ${k.context}`,
      table: k.table,
      route: k.route,
      routeLabel: k.routeLabel,
      routeQuery: k.routeQuery
    };
  };
  const openKpi = (k: GoalKpi) => {
    setDetail(null);
    setKpiDetailId(k.id);
  };
  const kpiDetailKpi = kpiDetailId ? data.kpis.find((k) => k.id === kpiDetailId) ?? null : null;
  const openTodo = (t: TodoItem) =>
    setDetail({
      title: t.title,
      big: fmt(t.count),
      caption: `${t.unit} · ${PRIORITY_LABELS[t.priority]}`,
      table: t.table && t.table.rows.length ? t.table : undefined,
      note: <p className="text-small text-text-muted">{t.detail}</p>,
      route: t.route,
      routeLabel: t.routeLabel,
      routeQuery: t.routeQuery,
      goLabel: t.goLabel
    });

  /* ---------- exports Excel / PDF (chiffres de la page, sans prix) ---------- */
  const exportRows = (): string[][] => {
    const rows: string[][] = [];
    data.kpis.forEach((k) =>
      rows.push([
        'L’essentiel',
        `${k.id} ${k.label}`,
        String(k.value),
        k.of != null ? String(k.of) : '',
        k.of != null ? `${pct(k.value, k.of)} %` : '',
        actionsForToday.find(action => action.metric === k.snapshotKey)?.label ?? '',
        k.routeLabel
      ])
    );
    data.todo.forEach((t) =>
      rows.push([`À traiter · ${PRIORITY_LABELS[t.priority]}`, t.title, String(t.count), '', '', '', t.routeLabel])
    );
    actionsForToday.forEach((action) => {
      rows.push(['À faire aujourd’hui', action.label, String(action.count), '', '', '', '']);
    });
    const a = data.parkAll;
    (
      [
        ['Vendus', a.sold],
        ['Installés', a.installed],
        ['Connectés', a.connected],
        ['Non connectés', a.notConnected],
        ['Vendus, non installés', a.notInstalled]
      ] as Array<[string, number]>
    ).forEach(([l, n]) => rows.push(['Du stock au service', l, String(n), String(a.sold), `${pct(n, a.sold)} %`, '', 'Équipements']));
    if (!isReseller) {
      rows.push(['Du stock au service', 'En stock', String(data.stock), '', '', '', 'Équipements']);
      rows.push(['Du stock au service', 'Puces affectées · Tunav', String(data.simsInstalled), String(data.simsTotal), `${pct(data.simsInstalled, data.simsTotal)} %`, '', 'Gestion des puces']);
    }
    data.parkRows.forEach((r) =>
      rows.push(['Où agir · santé du parc', r.label, String(r.connected), String(r.installed), `${pct(r.connected, r.installed)} %`, '', 'Équipements'])
    );
    return rows;
  };
  const exportHeaders = ['Bloc', 'Indicateur', 'Valeur', 'Sur', '%', 'À régler', 'Page'];
  const exportName = `tableau-de-bord-${asOfIso}`;

  const ringsKey = isReseller ? `fiq-tdb-r07-${currentUserName}` : 'fiq-tdb-d09';
  const showSimsParts = !isReseller;
  const dateFr = asOf.toLocaleDateString('fr-FR');

  return (
    <PageShell
      header={
        <PageChrome
          title="Tableau de bord"
          date={dateFr}
          actions={
            <>
              <TableExportButtons
                size="compact"
                onExportExcel={() => exportTableToExcel(exportHeaders, exportRows(), 'Tableau de bord', exportName)}
                onExportPdf={() =>
                  exportTableToPdf(`Tableau de bord – état au ${asOf.toLocaleDateString('fr-FR')}`, exportHeaders, exportRows(), exportName)
                }
              />
            </>
          }
          bell={<BellMenu items={data.todo} open={bellOpen} onToggle={setBellOpen} onOpenItem={openTodo} canOpen={canOpen} />}
        />
      }
    >

      {data.kpis.length > 0 && (
        <Section id="tdb-essentiel" title="L’essentiel">
          {/* TDB-D-01…D-05 / TDB-R-01…R-04 — rangée KPI à parts égales (DL § 3.2) */}
          <div
            className={`col-span-12 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch ${
              data.kpis.length >= 5 ? 'xl:grid-cols-5' : data.kpis.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
            }`}
          >
            {data.kpis.map((k) => (
              <GoalKpiCard key={k.id} kpi={k} compare={null} onOpen={() => openKpi(k)}
                action={actionsForToday.filter(item => item.metric === k.snapshotKey).map(item => <DashboardKpiAction key={item.metric} action={item} />)} />
            ))}
          </div>
        </Section>
      )}

      <Section id="tdb-stock" title="Du stock au service">
        {/* TDB-D-06 / TDB-R-05 – bandeau Urgent */}
        <div className="col-span-12">
          <UrgentBand items={data.todo} onOpenItem={openTodo} onOpenBell={() => setBellOpen(true)} />
        </div>
        <div className={showSimsParts ? 'col-span-12 xl:col-span-8' : 'col-span-12'}>
          <EquipmentPartsCard data={data} onOpenDetail={setDetail} />
        </div>
        {showSimsParts && (
          <div className="col-span-12 xl:col-span-4">
            <SimPartsCard data={data} onOpenDetail={setDetail} />
          </div>
        )}
      </Section>

      <Section id="tdb-actions" title="À faire aujourd’hui">
        <div className="col-span-12">
          <DailyActions actions={actionsForToday} totals={data.kpis.filter(kpi => canOpen(kpi.route))} />
        </div>
      </Section>

      <Section id="tdb-agir" title="Où agir">
        <div className="col-span-12">
          <ParkHealthRings key={ringsKey} data={data} storageKey={ringsKey} onOpenDetail={setDetail} />
        </div>
        {!isReseller && canOpen('sims') && (
          <div className="col-span-12">
            <TopSimOverconsumption onSelect={setDetail} canOpenSims />
          </div>
        )}
      </Section>

      <DetailModal
        detail={detail ?? (kpiDetailKpi ? kpiSpec(kpiDetailKpi) : null)}
        onClose={() => {
          setDetail(null);
          setKpiDetailId(null);
        }}
        canOpen={canOpen}
      />

    </PageShell>
  );
}
