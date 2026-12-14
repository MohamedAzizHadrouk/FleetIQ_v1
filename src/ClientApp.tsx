import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './front-office.css';
import './front-office-dark.css';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MapView } from './components/MapView';
import { MapControls } from './components/MapControls';
import { GeofenceCreateModal } from './components/GeofenceCreateModal';
import { MapOverlayManagePanel } from './components/MapOverlayManagerDialog';
import { LocationCreateModal } from './components/LocationCreateModal';
import { OverlayAssignModal } from './components/OverlayAssignModal';
import { RouteCreatePanel } from './components/RouteCreatePanel';
import { ReportsContent } from './components/ReportsContent';
import { Dashboard } from './components/Dashboard';
import { ParcContent } from './components/ParcContent';
import { Vehicle, VehicleStatus } from './types';
import { VehicleListPanel } from './components/VehicleListPanel';
import { AlertsContent } from './components/AlertsContent';
import { AIFleetDashboard } from './components/AIFleetDashboard';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { AccountsManagement } from './components/AccountsManagement';
import { DepartmentsManagement } from './components/DepartmentsManagement';
import { AlertHistoryPage } from './pages/AlertHistoryPage';
import { AlertConfigurationPage } from './pages/AlertConfigurationPage';
import { GeneralReportDetailsPage } from './pages/GeneralReportDetailsPage';
import { GestionSinistres } from './components/GestionSinistres';
import type { LatLng, ManageOverlayKind } from './types/map-overlays';
import { AlertMailSmsContent } from './components/AlertMailSmsContent';
import { NotFoundPage } from './pages/NotFoundPage';
import { useMapOverlays } from './hooks/useMapOverlays';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { ModuleSelection } from './components/onboarding/ModuleSelection';
import { TrackingTour } from './components/onboarding/TrackingTour';
import type { OnboardingModuleId } from './components/onboarding/module-registry';

import { SUIVIE_DEPARTMENTS } from './features/suivie/column-defs';
import { buildMockTrajectoryPath } from './features/suivie/vehicle-row-actions';
import { roadPlacement } from './features/fleetiq/road-position';
import type { TrajectoryFocus, TrajectoryLayer, VehicleTrajectory } from './features/fleetiq/trajectory-data';
import { TRAJECTORY_COLORS } from './features/fleetiq/trajectory-data';
import { addressNear } from './data/tunisia-places';
import { iconKey, useVehicleIconOverrides } from './features/parc/vehicle-icon-overrides';
import type { TrajectoryMapLayer } from './components/MapControls';
import { defaultGeoVisibility } from './types/map-overlays';
import { VehicleMapInfoCard, type VehicleCardActions } from './components/VehicleMapInfoCard';
import type { TripReplayRequest } from './components/TripReplay';
import { AssistantIcon } from './components/AssistantIcon';
import { MonitoringCenterCard } from './components/MonitoringCenterCard';
import { ensureAlertStore, getCriticalAlertVehicleIds } from './features/fleetiq/vehicle-card-data';
import { getUnreadCount } from './features/alert-center/api/alert-api';

type AppPhase = 'welcome' | 'module-selection' | 'login' | 'signup' | 'app';

/** Deterministic PRNG for stable demo fleets */
function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickSeeded<T>(rand: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

// Generate mock vehicles around Tunisia (map center = Tunis)
const generateMockVehicles = (): Vehicle[] => {
  const statuses: VehicleStatus[] = ['active', 'idle', 'stopped', 'offline'];
  const drivers = [
    'Mohamed Ben Ali',
    'Fatma Trabelsi',
    'Karim Gharbi',
    'Sonia Mejri',
    'Youssef Hammami',
    'Amira Bouazizi',
    'Hichem Jebali',
    'Nour Chérif',
    'Sami Khelifi',
    'Inès Mansouri',
    'Anis Belhadj',
    'Rania Sassi',
    'Walid Messaoudi',
    'Leila Ben Amor',
    'Tarek Dridi',
    'Salma Ayari',
    'Driver0002 Tunisia0002',
  ];

  const locations: { address: string; coords: [number, number] }[] = [
    { address: 'Avenue Habib Bourguiba, Tunis', coords: [36.7992, 10.1805] },
    { address: 'La Marsa', coords: [36.8781, 10.3247] },
    { address: 'Lac 1, Tunis', coords: [36.835, 10.238] },
    { address: 'Ariana Centre', coords: [36.8601, 10.1934] },
    { address: 'Ben Arous', coords: [36.7531, 10.2189] },
    { address: 'Bizerte Port', coords: [37.2744, 9.8739] },
    { address: 'Sousse Médina', coords: [35.8256, 10.6411] },
    { address: 'Sfax Centre', coords: [34.7406, 10.7603] },
    { address: 'Nabeul', coords: [36.4561, 10.7376] },
    { address: 'Hammamet', coords: [36.4, 10.6167] },
    { address: 'Monastir', coords: [35.777, 10.826] },
    { address: 'Kairouan', coords: [35.6711, 10.1008] },
    { address: 'Ras Jebel', coords: [37.2145, 10.1238] },
    { address: 'BEN HAMED DECO Ras Jebel', coords: [37.2145, 10.1238] },
    { address: 'Aéroport Tunis-Carthage', coords: [36.851, 10.227] },
    { address: 'La Goulette', coords: [36.818, 10.305] },
    { address: 'Le Kram', coords: [36.84, 10.315] },
    { address: 'Carthage', coords: [36.852, 10.323] },
    { address: 'Route GP1, Sousse', coords: [35.84, 10.59] },
    { address: 'Zone industrielle Charguia', coords: [36.84, 10.2] },
  ];

  const iconTypes = [
    'voiture',
    'moto',
    'fourgon',
    'pickup',
    'camion',
    'bus',
    'taxi',
    'tracteur',
    'ambulance',
    'police',
    'camion_pompier',
    'livraison',
  ] as const;

  const RAS_JEBEL: [number, number] = [37.2145, 10.1238];

  const makeImei = (n: number) =>
    `35693803${String(Math.abs(n)).padStart(7, '0').slice(-7)}`;

  const makeMatricule = (rand: () => number, n: number) => {
    const serial = String(1000 + ((n * 17) % 9000)).padStart(4, '0');
    const series = String(100 + Math.floor(rand() * 90)).padStart(3, '0');
    return `${serial} TU ${series}`;
  };

  const statusMetrics = (
    status: VehicleStatus,
    rand: () => number
  ): Pick<Vehicle, 'speed' | 'batteryLevel' | 'lastUpdate'> => {
    if (status === 'active') {
      return {
        speed: 20 + Math.floor(rand() * 90),
        batteryLevel: 35 + Math.floor(rand() * 65),
        lastUpdate:
          rand() > 0.35
            ? "À l'instant"
            : `Il y a ${1 + Math.floor(rand() * 4)} min`,
      };
    }
    if (status === 'idle' || status === 'stopped') {
      return {
        speed: 0,
        batteryLevel: 20 + Math.floor(rand() * 80),
        lastUpdate: `Il y a ${5 + Math.floor(rand() * 45)} min`,
      };
    }
    return {
      speed: 0,
      batteryLevel: 0,
      lastUpdate: `Il y a ${2 + Math.floor(rand() * 10)}h`,
    };
  };

  const showcase: Vehicle[] = [
    {
      id: 'v-1000',
      name: 'Fleet-SEED-1000',
      status: 'active',
      speed: 62,
      batteryLevel: 88,
      lastUpdate: "À l'instant",
      location: 'Avenue Habib Bourguiba, Tunis',
      coordinates: [36.7992, 10.1805],
      driver: 'Driver0002 Tunisia0002',
      departmentId: 'TUNAV',
      matricule: '1000 TU 100',
      imei: makeImei(1000),
      iconType: 'camion',
      heading: 45,
    },
    {
      id: 'v-1001',
      name: 'Fleet-8125',
      status: 'idle',
      speed: 0,
      batteryLevel: 64,
      lastUpdate: 'Il y a 12 min',
      location: 'BEN HAMED DECO Ras Jebel',
      coordinates: [37.2145, 10.1238],
      driver: 'Mohamed Ben Ali',
      departmentId: 'LATRACE',
      matricule: '8125 TU 226',
      imei: makeImei(1001),
      iconType: 'voiture',
      heading: 315,
    },
    {
      id: 'v-1002',
      name: 'Fleet-2148',
      status: 'active',
      speed: 48,
      batteryLevel: 72,
      lastUpdate: "À l'instant",
      location: 'La Marsa',
      coordinates: [36.8781, 10.3247],
      driver: 'Fatma Trabelsi',
      departmentId: 'DEmo2025',
      matricule: '2148 TU 157',
      imei: makeImei(1002),
      iconType: 'fourgon',
      heading: 90,
    },
    {
      id: 'v-1003',
      name: 'Fleet-3091',
      status: 'offline',
      speed: 0,
      batteryLevel: 0,
      lastUpdate: 'Il y a 3h',
      location: 'Sousse Médina',
      coordinates: [35.8256, 10.6411],
      driver: 'Sonia Mejri',
      departmentId: 'test',
      matricule: '3091 TU 042',
      imei: makeImei(1003),
      iconType: 'bus',
      heading: 180,
    },
    {
      id: 'v-1004',
      name: 'Fleet-AMB-01',
      status: 'active',
      speed: 75,
      batteryLevel: 91,
      lastUpdate: "À l'instant",
      location: 'Aéroport Tunis-Carthage',
      coordinates: [36.851, 10.227],
      driver: 'Youssef Hammami',
      departmentId: 'TUNAV',
      matricule: '3341 TU 118',
      imei: makeImei(1004),
      iconType: 'ambulance',
      heading: 120,
    },
    {
      id: 'v-1005',
      name: 'Fleet-TAXI-07',
      status: 'idle',
      speed: 0,
      batteryLevel: 55,
      lastUpdate: 'Il y a 5 min',
      location: 'Lac 1, Tunis',
      coordinates: [36.835, 10.238],
      driver: 'Amira Bouazizi',
      departmentId: 'LATRACE',
      matricule: '5560 TU 204',
      imei: makeImei(1005),
      iconType: 'taxi',
      heading: 270,
    },
    {
      id: 'v-1006',
      name: 'Fleet-POL-02',
      status: 'active',
      speed: 55,
      batteryLevel: 80,
      lastUpdate: "À l'instant",
      location: 'Bizerte Port',
      coordinates: [37.2744, 9.8739],
      driver: 'Hichem Jebali',
      departmentId: 'TUNAV',
      matricule: '2210 TU 155',
      imei: makeImei(1006),
      iconType: 'police',
      heading: 30,
    },
    {
      id: 'v-1007',
      name: 'Fleet-FIRE-01',
      status: 'active',
      speed: 40,
      batteryLevel: 70,
      lastUpdate: "À l'instant",
      location: 'Sfax Centre',
      coordinates: [34.7406, 10.7603],
      driver: 'Nour Chérif',
      departmentId: 'DEmo2025',
      matricule: '9901 TU 088',
      imei: makeImei(1007),
      iconType: 'camion_pompier',
      heading: 200,
    },
    {
      id: 'v-rj-01',
      name: 'Fleet-RJ-01',
      status: 'active',
      speed: 38,
      batteryLevel: 77,
      lastUpdate: "À l'instant",
      location: 'Ras Jebel',
      coordinates: [RAS_JEBEL[0] + 0.0012, RAS_JEBEL[1] - 0.0015],
      driver: 'Sami Khelifi',
      departmentId: 'LATRACE',
      matricule: '4102 TU 301',
      imei: makeImei(2001),
      iconType: 'voiture',
      heading: 300,
    },
    {
      id: 'v-rj-02',
      name: 'Fleet-RJ-02',
      status: 'active',
      speed: 52,
      batteryLevel: 85,
      lastUpdate: "À l'instant",
      location: 'Ras Jebel',
      coordinates: [RAS_JEBEL[0] - 0.0008, RAS_JEBEL[1] + 0.0018],
      driver: 'Inès Mansouri',
      departmentId: 'TUNAV',
      matricule: '4103 TU 302',
      imei: makeImei(2002),
      iconType: 'pickup',
      heading: 45,
    },
    {
      id: 'v-rj-03',
      name: 'Fleet-RJ-03',
      status: 'active',
      speed: 28,
      batteryLevel: 69,
      lastUpdate: "À l'instant",
      location: 'Ras Jebel Centre',
      coordinates: [RAS_JEBEL[0] + 0.002, RAS_JEBEL[1] + 0.0006],
      driver: 'Anis Belhadj',
      departmentId: 'DEmo2025',
      matricule: '4104 TU 303',
      imei: makeImei(2003),
      iconType: 'fourgon',
      heading: 160,
    },
    {
      id: 'v-rj-04',
      name: 'Fleet-RJ-04',
      status: 'stopped',
      speed: 0,
      batteryLevel: 42,
      lastUpdate: 'Il y a 8 min',
      location: 'Ras Jebel Port',
      coordinates: [RAS_JEBEL[0] - 0.0015, RAS_JEBEL[1] - 0.0009],
      driver: 'Rania Sassi',
      departmentId: 'LATRACE',
      matricule: '4105 TU 304',
      imei: makeImei(2004),
      iconType: 'taxi',
      heading: 220,
    },
    {
      id: 'v-rj-05',
      name: 'Fleet-RJ-05',
      status: 'active',
      speed: 61,
      batteryLevel: 93,
      lastUpdate: "À l'instant",
      location: 'Route Ras Jebel',
      coordinates: [RAS_JEBEL[0] + 0.0004, RAS_JEBEL[1] + 0.0024],
      driver: 'Walid Messaoudi',
      departmentId: 'TUNAV',
      matricule: '4106 TU 305',
      imei: makeImei(2005),
      iconType: 'moto',
      heading: 10,
    },
  ];

  const vehicles: Vehicle[] = [...showcase];
  for (let i = showcase.length + 1; i <= 55; i++) {
    const rand = seededRandom(`fleetiq-vehicle-${i}`);
    const status = pickSeeded(rand, statuses);
    const metrics = statusMetrics(status, rand);
    const place = pickSeeded(rand, locations);
    const jitterLat = (rand() - 0.5) * 0.04;
    const jitterLng = (rand() - 0.5) * 0.04;
    vehicles.push({
      id: `${i}`,
      name: `Fleet-${String(i).padStart(3, '0')}`,
      status,
      ...metrics,
      location: place.address,
      coordinates: [place.coords[0] + jitterLat, place.coords[1] + jitterLng],
      driver: pickSeeded(rand, drivers),
      departmentId: SUIVIE_DEPARTMENTS[(i - 1) % SUIVIE_DEPARTMENTS.length],
      matricule: makeMatricule(rand, i),
      imei: makeImei(3000 + i),
      iconType: iconTypes[(i - 1) % iconTypes.length],
      heading: Math.floor(rand() * 360),
    });
  }
  return vehicles.map((v) => {
    const rand = seededRandom(`caps-${v.id}`);
    const keepImei = Boolean(v.imei) && rand() >= 0.08;
    const imei = keepImei ? v.imei : undefined;
    // Real road position (OSRM route) — never in the sea or off-road
    const road = roadPlacement(v);
    const isShowcase = showcase.some((s) => s.id === v.id);
    return {
      ...v,
      ...(road && {
        coordinates: road.coordinates,
        heading: road.heading,
        // Current position, not the trip's start → destination
        location: isShowcase ? v.location : addressNear(road.coordinates),
      }),
      imei,
      supportsCurrentPosition: Boolean(imei) && rand() < 0.7,
      supportsAad: Boolean(imei) && rand() < 0.45,
      supportsAadForced: Boolean(imei) && rand() < 0.28,
    };
  });
};

const MOCK_VEHICLES = generateMockVehicles();

interface ClientAppProps {
  onLogout?: () => void;
}

/**
 * Current FleetIQ front-office mounted under /app/*.
 * Authentication and surface routing are handled by the unified application shell.
 */
export function ClientApp({ onLogout }: ClientAppProps) {
  return <AppShell onLogout={onLogout} />;
}

const themeKey = 'fleetiq.frontoffice.theme';

function initialDarkMode() {
  try {
    const saved = localStorage.getItem(themeKey);
    if (saved === 'light' || saved === 'dark') return saved === 'dark';
  } catch {
    // Storage may be disabled in a private browser session.
  }
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function AppShell({ onLogout }: ClientAppProps) {
  const [darkMode, setDarkMode] = useState(initialDarkMode);
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    try {
      localStorage.setItem(themeKey, darkMode ? 'light' : 'dark');
    } catch {
      // The switch still works for the current session.
    }
  };
  const [phase, setPhase] = useState<AppPhase>('app');
  // The unified application shell has already authenticated the client profile.
  const [, setIsAuthenticated] = useState(true);
  const [activeSection, setActiveSection] = useState('suivie');
  const [alertUnreadCount, setAlertUnreadCount] = useState(() => {
    ensureAlertStore(MOCK_VEHICLES);
    return getUnreadCount();
  });
  const [historyVehicleIds, setHistoryVehicleIds] = useState<string[]>([]);
  const [reportVehicleId, setReportVehicleId] = useState<string | null>(null);
  const [alertConfigVehicleId, setAlertConfigVehicleId] = useState<
    string | null
  >(null);
  const [mapCenterZoom, setMapCenterZoom] = useState<number | null>(16);
  const [trackingPath, setTrackingPath] = useState<LatLng[] | null>(null);
  const [tripReplay, setTripReplay] = useState<TripReplayRequest | null>(null);
  /** Stop / segment / chart point highlighted from the trajectory table */
  const [trajectoryFocus, setTrajectoryFocus] = useState<TrajectoryFocus | null>(null);
  /** All trajectories shown on the map in the trajectory view */
  const [trajectoryLayers, setTrajectoryLayers] = useState<TrajectoryLayer[]>([]);
  /** Trajectoire view: every applied vehicle stays on the map as a layer until it is removed */
  const [trajMapLayers, setTrajMapLayers] = useState<TrajectoryMapLayer[]>([]);
  const lastTrajEmitRef = useRef('');
  /** Newly applied trajectory: the map is fitted on it once the overlays are ready */
  const [pendingTrajFit, setPendingTrajFit] = useState<[number, number][] | null>(null);
  const handleTrajectoryLayersChange = useCallback(
    (layers: TrajectoryLayer[], mode: 'trajectoire' | 'stop_circulation' | null) => {
      if (mode !== 'trajectoire') {
        lastTrajEmitRef.current = '';
        setTrajectoryLayers(layers);
        return;
      }
      setTrajectoryLayers([]);
      const key = layers.map((l) => l.vehicleId).join(',');
      const isNewApply = key !== lastTrajEmitRef.current;
      lastTrajEmitRef.current = key;
      if (isNewApply && layers.length) setPendingTrajFit(layers.flatMap((l) => l.path));
      setTrajMapLayers((prev) => {
        let next = prev;
        for (const layer of layers) {
          const existing = next.find((x) => x.layer.vehicleId === layer.vehicleId);
          if (existing) {
            // Same vehicle applied again: refresh its path and show it again
            next = next.map((x) =>
              x === existing ? { ...x, layer: { ...layer, color: x.layer.color }, visible: isNewApply ? true : x.visible } : x
            );
          } else if (isNewApply) {
            const used = new Set(next.map((x) => x.layer.color));
            const color = TRAJECTORY_COLORS.find((c) => !used.has(c)) ?? TRAJECTORY_COLORS[next.length % TRAJECTORY_COLORS.length];
            next = [...next, { layer: { ...layer, color }, visible: true }];
          }
        }
        return next;
      });
    },
    []
  );
  const trajectoryColors = useMemo(
    () => Object.fromEntries(trajMapLayers.map((x) => [x.layer.vehicleId, x.layer.color])),
    [trajMapLayers]
  );
  const shownTrajectoryLayers = useMemo(
    () => [...trajMapLayers.filter((x) => x.visible).map((x) => x.layer), ...trajectoryLayers],
    [trajMapLayers, trajectoryLayers]
  );
  const [activeTab, setActiveTab] = useState('suivie');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null
  );
  const [isVehicleListCollapsed, setIsVehicleListCollapsed] = useState(false);
  const [suivieFilteredVehicleIds, setSuivieFilteredVehicleIds] = useState<
    string[] | null
  >(null);
  const [statusFilter, setStatusFilter] = useState<Set<VehicleStatus>>(
    () => new Set()
  );
  /** Fleet with the icon each vehicle was given in the Parc module */
  const iconOverrides = useVehicleIconOverrides();
  const trackedVehicles = useMemo(
    () =>
      MOCK_VEHICLES.map((v) => {
        const icon = iconOverrides[iconKey(v.matricule)];
        return icon && icon !== v.iconType ? { ...v, iconType: icon } : v;
      }),
    [iconOverrides]
  );
  const statusCounts = useMemo(() => {
    const counts: Record<VehicleStatus, number> = {
      active: 0,
      idle: 0,
      stopped: 0,
      offline: 0,
    };
    for (const v of MOCK_VEHICLES) {
      counts[v.status] += 1;
    }
    return counts;
  }, []);
  const toggleStatusFilter = useCallback((status: VehicleStatus) => {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }, []);
  const mapVehicles = useMemo(() => {
    let list = trackedVehicles;
    if (suivieFilteredVehicleIds) {
      const idSet = new Set(suivieFilteredVehicleIds);
      list = list.filter((v) => idSet.has(v.id));
    }
    if (statusFilter.size > 0) {
      list = list.filter((v) => statusFilter.has(v.status));
    }
    return list;
  }, [trackedVehicles, suivieFilteredVehicleIds, statusFilter]);

  /**
   * Trip focus: while a trip is shown or replayed, only the selected vehicle
   * stays on the map so the vehicle and its route are clearly visible.
   */
  const [showOthersInTrip, setShowOthersInTrip] = useState(false);
  const tripFocus = !!selectedVehicleId && !!tripReplay;
  useEffect(() => {
    if (!tripFocus) setShowOthersInTrip(false);
  }, [tripFocus]);
  const displayedVehicles = useMemo(
    () =>
      tripFocus && !showOthersInTrip
        ? trackedVehicles.filter((v) => v.id === selectedVehicleId)
        : mapVehicles,
    [tripFocus, showOthersInTrip, selectedVehicleId, mapVehicles, trackedVehicles]
  );
  // Monitoring Center starts collapsed so the map stays clear
  const [isMonitoringCollapsed, setIsMonitoringCollapsed] = useState(true);
  const criticalVehicleCount = useMemo(() => {
    // Same rule as the map markers: offline vehicles are never drawn in the alert colour
    const ids = getCriticalAlertVehicleIds();
    return MOCK_VEHICLES.filter((v) => ids.has(v.id) && v.status !== 'offline').length;
  }, []);
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [hideBadges, setHideBadges] = useState(false);
  const mapOverlays = useMapOverlays();
  const { setFitBoundsPoints: fitMapTo } = mapOverlays;
  useEffect(() => {
    if (!pendingTrajFit) return;
    if (pendingTrajFit.length > 1) fitMapTo(pendingTrajFit);
    setPendingTrajFit(null);
  }, [pendingTrajFit, fitMapTo]);

  /** Guided tour running (react-joyride), started from the module selection */
  const [activeTour, setActiveTour] = useState<OnboardingModuleId | null>(null);
  const handleModuleSelect = useCallback((moduleId: OnboardingModuleId) => {
    setPhase('app');
    setActiveSection('suivie');
    setIsMonitoringCollapsed(true);
    if (moduleId === 'tracking') {
      // The tour walks through the tracking table: keep it open
      setIsVehicleListCollapsed(false);
      setActiveTour('tracking');
    } else {
      setIsVehicleListCollapsed(true);
    }
  }, []);

  const hasOverlayPanel =
    mapOverlays.overlayForm &&
    (mapOverlays.overlayFormKind === 'polygon' ||
      mapOverlays.overlayFormKind === 'route' ||
      mapOverlays.editTarget?.kind === 'defaultZone');

  /** Place-only draw: map free, no vehicle list until creation form opens */
  const placingGeoOnly =
    (mapOverlays.drawMode === 'geofence' ||
      mapOverlays.drawMode === 'location' ||
      mapOverlays.drawMode === 'polygon') &&
    !mapOverlays.geofenceModalOpen &&
    !mapOverlays.locationFormOpen &&
    !hasOverlayPanel;

  const leftPanelOpen =
    mapOverlays.geofenceModalOpen ||
    mapOverlays.locationFormOpen ||
    !!hasOverlayPanel ||
    mapOverlays.routeCreateOpen ||
    !!mapOverlays.manageDialog ||
    (!isVehicleListCollapsed && !placingGeoOnly);

  const handleCloseLeftPanel = useCallback(() => {
    if (mapOverlays.geofenceModalOpen) {
      mapOverlays.closeEditForms();
      mapOverlays.cancelDrawing();
      return;
    }
    if (mapOverlays.locationFormOpen) {
      mapOverlays.closeEditForms();
      return;
    }
    if (hasOverlayPanel) {
      mapOverlays.closeEditForms();
      return;
    }
    if (mapOverlays.routeCreateOpen) {
      mapOverlays.closeRouteCreate();
      return;
    }
    if (mapOverlays.manageDialog) {
      mapOverlays.setManageDialog(null);
      mapOverlays.setHighlightedZoneId(null);
      return;
    }
    setIsVehicleListCollapsed(true);
  }, [hasOverlayPanel, mapOverlays]);

  const openGeoManage = useCallback(
    (kind: ManageOverlayKind) => {
      mapOverlays.closeRouteCreate();
      mapOverlays.closeEditForms();
      mapOverlays.cancelDrawing();
      mapOverlays.setManageDialog(kind);
    },
    [mapOverlays]
  );

  /** The docked detail panel shares the selection with the list and map. */
  const [vehicleCardOpen, setVehicleCardOpen] = useState(false);
  const detailTrigger = useRef<HTMLElement | null>(null);
  const detailVehicle = vehicleCardOpen
    ? displayedVehicles.find((vehicle) => vehicle.id === selectedVehicleId)
    : undefined;
  /** Small essentials card above the marker (first step after a click on the map) */
  const [quickCardOpen, setQuickCardOpen] = useState(false);

  /** Selection from the left table: highlight + centre, never open the card */
  const handleVehicleSelect = useCallback(
    (vehicle: Vehicle) => {
      if (vehicle.id !== selectedVehicleId) {
        setTripReplay(null);
        setTrackingPath(null);
      }
      setVehicleCardOpen(false);
      setQuickCardOpen(false);
      setSelectedVehicleId(vehicle.id);
    },
    [selectedVehicleId]
  );

  /** Row click in Suivi général: zoom on the vehicle and show its small card above it */
  const handleVehiclePreview = useCallback(
    (vehicle: Vehicle) => {
      if (vehicle.id !== selectedVehicleId) {
        setTripReplay(null);
        setTrackingPath(null);
      }
      setVehicleCardOpen(false);
      setSelectedVehicleId(vehicle.id);
      setQuickCardOpen(true);
      setMapCenterZoom(16);
      setMapCenter(vehicle.coordinates);
    },
    [selectedVehicleId]
  );

  /** Remember when a trip or a wide table was hidden to make room for the card. */
  const [listHiddenByCard, setListHiddenByCard] = useState(false);

  /** Marker click on the map: show the small essentials card above the vehicle */
  const handleMapVehicleSelect = useCallback(
    (vehicle: Vehicle) => {
      if (vehicle.id !== selectedVehicleId) {
        setTripReplay(null);
        setTrackingPath(null);
      }
      setVehicleCardOpen(false);
      setSelectedVehicleId(vehicle.id);
      setQuickCardOpen(true);
    },
    [selectedVehicleId]
  );

  const openVehicleDetails = useCallback((vehicle?: Vehicle) => {
    const selected = vehicle ?? displayedVehicles.find((v) => v.id === selectedVehicleId);
    if (!selected) return;
    detailTrigger.current = vehicle && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setMapCenterZoom(16);
    setMapCenter(selected.coordinates);
    if (vehicle) {
      setSelectedVehicleId(vehicle.id);
      setTripReplay(null);
      setTrackingPath(null);
      setTrajectoryFocus(null);
    }
    setQuickCardOpen(false);
    setVehicleCardOpen(true);
    if (!isVehicleListCollapsed && !document.querySelector('[data-compact-fleet]')) {
      setIsVehicleListCollapsed(true);
      setListHiddenByCard(true);
    }
  }, [displayedVehicles, selectedVehicleId, isVehicleListCollapsed]);

  const handleTrajectoryFocus = useCallback((focus: TrajectoryFocus | null) => {
    setTrajectoryFocus(focus);
    if (focus) {
      setTripReplay(null);
      setMapCenterZoom(15);
      setMapCenter(focus.position);
    }
  }, []);

  /** Left table hidden while a trajectory animation plays (restored when its popup is closed) */
  const [listHiddenByReplay, setListHiddenByReplay] = useState(false);
  const closeTripReplay = useCallback(() => {
    setTripReplay(null);
    if (listHiddenByReplay) {
      setIsVehicleListCollapsed(false);
      setListHiddenByReplay(false);
    }
  }, [listHiddenByReplay]);

  /** ▶ in the trajectory table: animate the vehicle along its real road trajectory */
  const handleReplayTrajectory = useCallback((vehicle: Vehicle, traj: VehicleTrajectory) => {
    // The animation gets the whole map: hide the left table until the popup is closed
    if (!isVehicleListCollapsed) {
      setIsVehicleListCollapsed(true);
      setListHiddenByReplay(true);
    }
    const firstRun = traj.segments.find((g) => g.kind === 'Circulation');
    const startAt = firstRun?.start ?? traj.start;
    setTrajectoryFocus(null);
    setTrackingPath(null);
    setTripReplay({
      key: Date.now(),
      vehicle,
      from: traj.from,
      to: traj.to,
      start: startAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      day: startAt.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
      durationMin: Math.max(1, Math.round(traj.summary.runMin)),
      path: traj.path,
    });
  }, [isVehicleListCollapsed]);

  const handleCloseVehicleCard = useCallback(() => {
    const trigger = detailTrigger.current;
    if (trigger && document.activeElement?.closest('.vehicle-dock')) {
      requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
    detailTrigger.current = null;
    setTrajectoryFocus(null);
    setSelectedVehicleId(null);
    setVehicleCardOpen(false);
    setQuickCardOpen(false);
    setTripReplay(null);
    setTrackingPath(null);
    if (listHiddenByCard || listHiddenByReplay) {
      setIsVehicleListCollapsed(false);
      setListHiddenByCard(false);
      setListHiddenByReplay(false);
    }
  }, [listHiddenByCard, listHiddenByReplay]);

  const handleFocusVehicleOnMap = useCallback(
    (vehicle: Vehicle, zoom = 16) => {
      setActiveSection('suivie');
      setSelectedVehicleId(vehicle.id);
      setMapCenterZoom(zoom);
      setMapCenter(vehicle.coordinates);
    },
    []
  );

  const handleShowTrajectoryTrack = useCallback((path: [number, number][]) => {
    setTrackingPath(path);
    if (path.length >= 2) {
      setMapCenterZoom(14);
      setMapCenter(path[Math.floor(path.length / 2)]);
    }
  }, []);

  const handleClearTrajectoryTrack = useCallback(() => {
    setTrackingPath(null);
  }, []);

  const handleOpenDetailedReport = useCallback((vehicleId: string) => {
    setReportVehicleId(vehicleId);
    setActiveSection('rapport_detail');
  }, []);

  const handleOpenAlertConfiguration = useCallback((vehicleId: string) => {
    setAlertConfigVehicleId(vehicleId);
    setActiveSection('alert_configuration');
  }, []);

  const [parcMenu, setParcMenu] = useState<string | null>(null);
  const openParc = useCallback((menu: string) => {
    setParcMenu(menu);
    setActiveSection('parc');
  }, []);

  /** Cross-module links offered by the vehicle card on the tracking map */
  const { setFitBoundsPoints } = mapOverlays;
  /** Trip view needs the whole map: hide the vehicle list (restored when the card closes) */
  const hideListForTrip = useCallback(() => {
    if (!isVehicleListCollapsed) {
      setIsVehicleListCollapsed(true);
      setListHiddenByCard(true);
    }
  }, [isVehicleListCollapsed]);
  const revealMapOnMobile = useCallback(() => {
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    setIsVehicleListCollapsed(true);
    setVehicleCardOpen(false);
    setListHiddenByCard(false);
  }, []);
  const vehicleCardActions = useMemo<VehicleCardActions>(
    () => ({
      // Trajets tab: draw the chosen trip and frame it beside the card
      onShowTrip: (_vehicle, trip) => {
        hideListForTrip();
        setTripReplay(null);
        setTrackingPath(trip.path);
        setFitBoundsPoints(trip.path);
      },
      // "Rejouer sur la carte": animate the vehicle along the trip
      onReplayTrip: (vehicle, trip) => {
        hideListForTrip();
        setTrackingPath(null);
        setTripReplay({
          key: Date.now(),
          vehicle,
          from: trip.from,
          to: trip.to,
          start: trip.start,
          day: trip.day,
          durationMin: trip.durationMin,
          path: trip.path,
        });
      },
      onFollowLive: (vehicle) => {
        revealMapOnMobile();
        handleFocusVehicleOnMap(vehicle, 17);
      },
      onShowTrack: (vehicle, trip) => {
        revealMapOnMobile();
        handleShowTrajectoryTrack(
          buildMockTrajectoryPath(vehicle, trip ? 8 + (trip.km % 8) : 12)
        );
      },
      onOpenReport: (vehicle) => handleOpenDetailedReport(vehicle.id),
      onOpenMaintenance: () => openParc('maintenance'),
      onOpenDocuments: () => openParc('documents'),
      onEditVehicle: () => openParc('vehicles'),
      onOpenDriver: () => openParc('drivers'),
      onOpenAlerts: () => setActiveSection('alertes'),
      onOpenAlertHistory: (vehicle) => {
        setHistoryVehicleIds([vehicle.id]);
        setActiveSection('alert_history');
      },
    }),
    [handleFocusVehicleOnMap, handleShowTrajectoryTrack, handleOpenDetailedReport, openParc, setFitBoundsPoints, hideListForTrip, revealMapOnMobile]
  );

  if (phase === 'welcome') {
    return (
      <WelcomeScreen
        onExplore={() => setPhase('app')}
        onStartTutorial={() => setPhase('module-selection')}
        onLogin={() => setPhase('login')}
      />
    );
  }

  if (phase === 'module-selection') {
    return (
      <ModuleSelection
        onBack={() => setPhase('welcome')}
        onSelectModule={handleModuleSelect}
      />
    );
  }

  if (phase === 'login') {
    return (
      <LoginPage
        onLogin={() => {
          setIsAuthenticated(true);
          setPhase('welcome');
        }}
        onNavigateToSignUp={() => setPhase('signup')}
      />
    );
  }

  if (phase === 'signup') {
    return (
      <SignUpPage
        onSignUp={() => {
          setIsAuthenticated(true);
          setPhase('welcome');
        }}
        onNavigateToLogin={() => setPhase('login')}
      />
    );
  }

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    if (section === 'parc') {
      setParcMenu(null);
    }
    if (section === 'alert_history') {
      setHistoryVehicleIds([]);
    }
    if (section !== 'alert_configuration') {
      setAlertConfigVehicleId(null);
    }
    // Reset activeTab when switching to rapports section
    if (section === 'rapports') {
      setActiveTab('rapports');
    }
  };
  const handleToggleVehicleList = () => {
    if (isVehicleListCollapsed) {
      if (listHiddenByCard || !window.matchMedia('(min-width: 1024px)').matches) {
        setVehicleCardOpen(false);
        setListHiddenByCard(false);
      }
      setQuickCardOpen(false);
    }
    setIsVehicleListCollapsed(!isVehicleListCollapsed);
  };
  const handleToggleMonitoring = () => {
    setIsMonitoringCollapsed(!isMonitoringCollapsed);
  };
  // Handler for navigating from Dashboard to vehicle on map
  const handleNavigateToVehicle = (
  vehicleId: string,
  coordinates: [number, number]) =>
  {
    // Switch to suivie section
    setActiveSection('suivie');
    revealMapOnMobile();
    setActiveTab('suivie');
    // Select the vehicle
    setSelectedVehicleId(vehicleId);
    // Center map on vehicle coordinates
    setMapCenter(coordinates);
  };
  // Determine sidebar mode based on active section
  const sidebarMode = activeSection === 'rapports' ? 'rapports' : 'monitoring';

  // 404 Page - rendered without any navbar or sidebar
  if (activeSection === '404') {
    return (
      <NotFoundPage
        onNavigateToDashboard={() => setActiveSection('dashboard')}
        onNavigateToLogin={() => setIsAuthenticated(false)} />);


  }
  return (
    <div className={`front-office ${darkMode ? 'dark' : 'light'} flex flex-col h-dvh w-full bg-[#F2F6FF] text-slate-900 overflow-hidden`}>
      {/* Top Navigation */}
      <TopBar
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        unreadAlertsCount={alertUnreadCount}
        hideBadges={hideBadges}
        onToggleHideBadges={() => setHideBadges(!hideBadges)}
        onLogout={onLogout} />
      

      <div className="flex-1 relative min-h-0 overflow-hidden lg:ml-16">
        {activeSection === 'dashboard' ?
        // Dashboard View
        <Dashboard
          vehicles={MOCK_VEHICLES}
          onNavigateToVehicle={handleNavigateToVehicle} /> :

        activeSection === 'parc' ?
        // Parc View
        <ParcContent key={parcMenu ?? 'parc'} initialMenu={parcMenu} /> :
        activeSection === 'gestion_sinistres' ?
        // Gestion Sinistres View
        <GestionSinistres /> :
        activeSection === 'alertes' ?
        // Alertes View
        <AlertsContent
          vehicles={MOCK_VEHICLES}
          onNavigateToVehicle={handleNavigateToVehicle}
          hideBadges={hideBadges}
          onOpenHistory={(vehicleIds) => {
            setHistoryVehicleIds(vehicleIds ?? []);
            setActiveSection('alert_history');
          }}
          onUnreadCountChange={setAlertUnreadCount} /> :

        activeSection === 'administration' ?
        // Administration View
        <AccountsManagement /> :
        activeSection === 'departments' ?
        // Departments Management View
        <DepartmentsManagement /> :
        activeSection === 'alert_history' ?
        <AlertHistoryPage
          vehicles={MOCK_VEHICLES}
          initialVehicleIds={historyVehicleIds}
          onBack={() => setActiveSection('alertes')}
          onNavigateToVehicle={handleNavigateToVehicle} /> :
        activeSection === 'alert_configuration' ?
        <AlertConfigurationPage
          vehicles={MOCK_VEHICLES}
          initialVehicleId={alertConfigVehicleId}
          onBack={() => setActiveSection('suivie')} /> :
        activeSection === 'rapport_detail' ?
        <GeneralReportDetailsPage
          vehicle={
            MOCK_VEHICLES.find((v) => v.id === reportVehicleId) ?? null
          }
          onBack={() => setActiveSection('suivie')} /> :
        activeSection === 'notifications' ?
        // Alert Mail/SMS Notifications View
        <AlertMailSmsContent /> :
        activeSection === '404' ?
        // 404 Not Found Page Preview
        <NotFoundPage
          onNavigateToDashboard={() => setActiveSection('dashboard')}
          onNavigateToLogin={() => setIsAuthenticated(false)} /> :

        activeSection === 'rapports' ?
        // Reports View - Original Layout
        <div className="flex h-full">
            <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            mode={sidebarMode} />
          
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
              <ReportsContent activeTab={activeTab} />
            </div>
          </div> :

        // Suivie View - Original Layout WITHOUT Filter Bar at top
        <>
            {/* Trip focus banner: other vehicles hidden while a trip is shown */}
            {tripFocus && (
              <div className="trip-replay-panel fiq-font absolute top-4 left-1/2 -translate-x-1/2 lg:left-[calc(50%+220px)] z-40 flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-white/95 backdrop-blur border border-[#E3E9F4] shadow-[0_8px_20px_rgba(15,27,61,0.14)] text-[13px] text-[#0F1B3D]">
                <span className="w-2 h-2 rounded-full bg-[#2F6BFF]" />
                <span className="font-semibold whitespace-nowrap">
                  {showOthersInTrip ? 'Tous les véhicules affichés' : 'Mode trajet · autres véhicules masqués'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowOthersInTrip((v) => !v)}
                  className="h-7 px-3 rounded-full bg-[#EAF1FF] text-[#2F6BFF] font-bold whitespace-nowrap hover:bg-[#DCE8FF]"
                >
                  {showOthersInTrip ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            )}

            {/* Full Screen Map Background */}
            <div className="absolute inset-0 z-0">
              <MapView
              vehicles={displayedVehicles}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={handleMapVehicleSelect}
              onDeselectVehicle={handleCloseVehicleCard}
              showVehicleCard={!!detailVehicle}
              showVehicleQuickCard={quickCardOpen}
              onOpenVehicleDetails={openVehicleDetails}
              mapCenter={mapCenter}
              mapCenterZoom={mapCenterZoom}
              trackingPath={trackingPath}
              fleetVehicles={trackedVehicles}
              tripReplay={tripReplay}
              trajectoryFocus={trajectoryFocus}
              trajectoryLayers={shownTrajectoryLayers}
              onCloseTripReplay={closeTripReplay}
              onMapCenterChange={() => setMapCenter(null)}
              basemap={mapOverlays.basemap}
              drawMode={mapOverlays.drawMode}
              onMapClick={mapOverlays.handleMapClick}
              mapClickEnabled={
                mapOverlays.locationFormOpen ||
                !!mapOverlays.geometryEditKind ||
                (mapOverlays.routeCreateOpen &&
                  mapOverlays.routeCreateMode === 'locations')
              }
              activeGeometryMode={mapOverlays.activeGeometryMode}
              editingOverlayId={mapOverlays.editingOverlayId}
              draftLocationPosition={mapOverlays.locationForm?.position ?? null}
              geofences={mapOverlays.geofences}
              locations={mapOverlays.locations}
              routes={mapOverlays.routes}
              polygons={mapOverlays.polygons}
              defaultZones={mapOverlays.defaultZones}
              highlightedZoneId={mapOverlays.highlightedZoneId}
              geofenceDraft={mapOverlays.geofenceDraft}
              onGeofenceRadiusChange={(km) => {
                mapOverlays.setGeofenceDraft((prev) =>
                  prev ? { ...prev, radiusKm: km } : prev
                );
              }}
              onGeofenceCenterChange={(center) => {
                mapOverlays.setGeofenceDraft((prev) =>
                  prev ? { ...prev, center } : prev
                );
              }}
              onGeofencePlaceStart={(center, radiusKm) => {
                mapOverlays.recordGeofenceGeometryHistory();
                mapOverlays.beginGeofenceAt(center, radiusKm);
              }}
              onGeofencePlaceProgress={mapOverlays.beginGeofenceAt}
              onGeofencePlaceEnd={mapOverlays.finishGeofencePlace}
              onGeofenceGeometryInteractionStart={
                mapOverlays.recordGeofenceGeometryHistory
              }
              pendingPoints={mapOverlays.pendingPoints}
              onPendingPointsChange={mapOverlays.setPendingPoints}
              onFinishPolygon={() => {
                void mapOverlays.finishMultiPointDraw();
              }}
              routePreview={mapOverlays.routePreview}
              overlayFormDraft={
                mapOverlays.overlayForm &&
                !mapOverlays.drawMode &&
                !mapOverlays.geometryEditKind &&
                (mapOverlays.overlayFormKind === 'polygon' ||
                  mapOverlays.overlayFormKind === 'route')
                  ? {
                      kind: mapOverlays.overlayFormKind,
                      points: mapOverlays.overlayForm.points,
                    }
                  : null
              }
              clusterVehicles={mapOverlays.clusterVehicles}
              clusterLocations={mapOverlays.clusterLocations}
              flyToTarget={mapOverlays.flyToTarget}
              flyToZoom={mapOverlays.flyToZoom}
              onFlyToDone={() => mapOverlays.setFlyToTarget(null)}
              fitBoundsPoints={mapOverlays.fitBoundsPoints}
              onFitBoundsDone={() => mapOverlays.setFitBoundsPoints(null)}
              onOverlaySelect={mapOverlays.openOverlayView}
              selectedOverlayId={mapOverlays.editTarget?.id ?? null}
              geofenceDraftInteractive={
                mapOverlays.overlayPanelMode === 'edit' ||
                mapOverlays.editTarget?.kind !== 'geofence'
              }
            />
            
            </div>

            <MapControls
              basemap={mapOverlays.basemap}
              onBasemapChange={mapOverlays.setBasemap}
              clusterVehicles={mapOverlays.clusterVehicles}
              onClusterVehiclesChange={mapOverlays.setClusterVehicles}
              clusterLocations={mapOverlays.clusterLocations}
              onClusterLocationsChange={mapOverlays.setClusterLocations}
              drawMode={mapOverlays.drawMode}
              geometryEditKind={mapOverlays.geometryEditKind}
              onOpenManage={openGeoManage}
              overlays={mapOverlays.allOverlays}
              onSetOverlayVisible={mapOverlays.setOverlayVisible}
              pendingPointsCount={mapOverlays.pendingPoints.length}
              onFinishDraw={mapOverlays.finishMultiPointDraw}
              onCancelDraw={mapOverlays.cancelMapDrawing}
              onUndoPoint={mapOverlays.undoMapEdit}
              onRedoPoint={mapOverlays.redoMapEdit}
              routeCreateOpen={mapOverlays.routeCreateOpen}
              routeCreateMode={mapOverlays.routeCreateMode}
              geofenceModalOpen={mapOverlays.geofenceModalOpen}
              geofenceGeometryActive={mapOverlays.geofenceGeometryActive}
              canUndoMapEdit={mapOverlays.canUndoMapEdit}
              canRedoMapEdit={mapOverlays.canRedoMapEdit}
              hasOverlayDraft={
                !!mapOverlays.overlayForm &&
                !mapOverlays.editTarget &&
                (mapOverlays.overlayFormKind === 'polygon' ||
                  mapOverlays.overlayFormKind === 'route')
              }
              polygonDrawError={mapOverlays.polygonDrawError}
              trajectoryMapLayers={trajMapLayers}
              onTrajectoryLayerVisible={(vehicleId, visible) =>
                setTrajMapLayers((prev) => prev.map((x) => (x.layer.vehicleId === vehicleId ? { ...x, visible } : x)))
              }
              onAllTrajectoryLayersVisible={(visible) => setTrajMapLayers((prev) => prev.map((x) => ({ ...x, visible })))}
              onRemoveTrajectoryLayer={(vehicleId) =>
                setTrajMapLayers((prev) => prev.filter((x) => x.layer.vehicleId !== vehicleId))
              }
              onClearTrajectoryLayers={() => setTrajMapLayers([])}
              onFocusTrajectoryLayer={(vehicleId) => {
                const l = trajMapLayers.find((x) => x.layer.vehicleId === vehicleId);
                if (!l) return;
                if (!l.visible)
                  setTrajMapLayers((prev) => prev.map((x) => (x.layer.vehicleId === vehicleId ? { ...x, visible: true } : x)));
                mapOverlays.setFitBoundsPoints(l.layer.path);
              }}
            />

            {leftPanelOpen && (
              <button
                type="button"
                aria-label="Fermer le panneau"
                className="absolute inset-0 bg-black/40 z-30 lg:hidden"
                onClick={handleCloseLeftPanel}
              />
            )}

            {/* Left: Forms | Route via | Gestion | Vehicle List */}
            <div
              data-left-panel
              onKeyDown={(event) => {
                if (event.key === 'Escape' && detailVehicle && !event.defaultPrevented &&
                  !(event.target instanceof HTMLInputElement)) handleCloseVehicleCard();
              }}
              className={`absolute inset-y-0 left-0 z-[55] lg:z-30 flex max-w-full lg:w-auto ${leftPanelOpen || detailVehicle ? 'w-full' : 'w-0 pointer-events-none'}`}
            >
              {mapOverlays.routeCreateOpen ? (
                <RouteCreatePanel
                  open={mapOverlays.routeCreateOpen}
                  mode={mapOverlays.routeCreateMode}
                  locations={mapOverlays.locations}
                  pendingPoints={mapOverlays.pendingPoints}
                  onModeChange={mapOverlays.setRouteCreateMode}
                  onClose={() => {
                    mapOverlays.closeRouteCreate();
                  }}
                  onFinishMapRoute={mapOverlays.finishMultiPointDraw}
                  onUndoPoint={mapOverlays.undoPendingPoint}
                  onPreviewChange={(geometry, metrics, waypoints) => {
                    const stops = waypoints ?? [];
                    mapOverlays.setRoutePreview(
                      geometry.length > 0 || stops.length > 0
                        ? {
                            geometry,
                            waypoints: stops,
                            distanceMeters: metrics?.distanceMeters,
                            durationSeconds: metrics?.durationSeconds,
                          }
                        : null
                    );
                  }}
                  onRequestAddLocation={() => {
                    mapOverlays.closeRouteCreate();
                    mapOverlays.startDraw('location');
                  }}
                  mapPointToAdd={mapOverlays.routeViaMapPoint}
                  onMapPointConsumed={mapOverlays.consumeRouteViaMapPoint}
                  onSave={(draft) => {
                    mapOverlays.addRouteFromDraft(draft);
                    mapOverlays.setManageDialog('route');
                  }}
                />
              ) : mapOverlays.geofenceModalOpen ? (
                <GeofenceCreateModal
                  open={mapOverlays.geofenceModalOpen}
                  draft={mapOverlays.geofenceDraft}
                  readOnly={mapOverlays.overlayPanelMode === 'view'}
                  onStartEdit={mapOverlays.startOverlayEdit}
                  title={
                    mapOverlays.editTarget?.kind === 'geofence'
                      ? 'Modifier le géopérage'
                      : 'Ajouter un géopérage'
                  }
                  onDraftChange={mapOverlays.setGeofenceDraft}
                  onBeforeGeometryChange={
                    mapOverlays.recordGeofenceGeometryHistory
                  }
                  onSave={() => {
                    if (!mapOverlays.geofenceDraft) return;
                    const isEdit =
                      mapOverlays.editTarget?.kind === 'geofence';
                    if (isEdit && mapOverlays.editTarget) {
                      mapOverlays.updateGeofence(
                        mapOverlays.editTarget.id,
                        mapOverlays.geofenceDraft
                      );
                    } else {
                      mapOverlays.addGeofence(mapOverlays.geofenceDraft);
                    }
                  }}
                  onCancel={() => {
                    mapOverlays.closeEditForms();
                    mapOverlays.cancelDrawing();
                  }}
                  onFlyTo={(center, zoom) =>
                    mapOverlays.setFlyToTarget(center, zoom ?? 9)
                  }
                />
              ) : mapOverlays.locationFormOpen ? (
                <LocationCreateModal
                  open={mapOverlays.locationFormOpen}
                  initial={mapOverlays.locationForm}
                  title={
                    mapOverlays.editTarget?.kind === 'location'
                      ? "Modifier l'emplacement"
                      : 'Ajouter un emplacement'
                  }
                  onChange={(next) => mapOverlays.setLocationForm(next)}
                  onSave={() => {
                    if (!mapOverlays.locationForm) return;
                    if (mapOverlays.editTarget?.kind === 'location') {
                      mapOverlays.updateLocation(
                        mapOverlays.editTarget.id,
                        mapOverlays.locationForm
                      );
                    } else {
                      mapOverlays.addLocation(mapOverlays.locationForm);
                    }
                  }}
                  onCancel={() => {
                    mapOverlays.closeEditForms();
                  }}
                />
              ) : mapOverlays.overlayForm &&
                (mapOverlays.overlayFormKind === 'polygon' ||
                  mapOverlays.overlayFormKind === 'route' ||
                  mapOverlays.editTarget?.kind === 'defaultZone') ? (
                <OverlayAssignModal
                  open
                  readOnly={mapOverlays.overlayPanelMode === 'view'}
                  onStartEdit={mapOverlays.startOverlayEdit}
                  kind={
                    mapOverlays.editTarget?.kind === 'defaultZone'
                      ? 'defaultZone'
                      : mapOverlays.overlayFormKind
                  }
                  title={
                    mapOverlays.editTarget?.kind === 'defaultZone'
                      ? 'Modifier la zone province'
                      : mapOverlays.editTarget?.kind === 'polygon'
                        ? 'Modifier le polygone'
                        : mapOverlays.editTarget?.kind === 'route'
                          ? 'Modifier la route'
                          : mapOverlays.overlayFormKind === 'polygon'
                            ? 'Enregistrer le polygone'
                            : 'Enregistrer la route'
                  }
                  draft={mapOverlays.overlayForm}
                  nameEditable={mapOverlays.editTarget?.kind !== 'defaultZone'}
                  geometryEditable={
                    mapOverlays.geometryEditKind === 'polygon' ||
                    mapOverlays.geometryEditKind === 'route'
                  }
                  onChange={(next) => mapOverlays.setOverlayForm(next)}
                  onSave={() => {
                    void (async () => {
                      const draft = mapOverlays.overlayForm;
                      if (!draft) return;

                      if (mapOverlays.editTarget?.kind === 'defaultZone') {
                        mapOverlays.updateDefaultZone(
                          mapOverlays.editTarget.id,
                          {
                            assignment: draft.assignment,
                            alertType: draft.alertType,
                          }
                        );
                        return;
                      }

                      if (
                        mapOverlays.geometryEditKind &&
                        (mapOverlays.editTarget?.kind === 'polygon' ||
                          mapOverlays.editTarget?.kind === 'route')
                      ) {
                        await mapOverlays.saveGeometryEdit();
                        return;
                      }

                      if (mapOverlays.editTarget?.kind === 'polygon') {
                        mapOverlays.updatePolygon(
                          mapOverlays.editTarget.id,
                          draft
                        );
                        return;
                      }
                      if (mapOverlays.editTarget?.kind === 'route') {
                        mapOverlays.updateRoute(
                          mapOverlays.editTarget.id,
                          draft
                        );
                        return;
                      }
                      if (mapOverlays.overlayFormKind === 'polygon') {
                        mapOverlays.addPolygonFromDraft(draft);
                      } else if (mapOverlays.overlayFormKind === 'route') {
                        mapOverlays.addRouteFromDraft(draft);
                      }
                    })();
                  }}
                  onCancel={() => {
                    mapOverlays.closeEditForms();
                  }}
                />
              ) : mapOverlays.manageDialog ? (
                <MapOverlayManagePanel
                  kind={mapOverlays.manageDialog}
                  locations={mapOverlays.locations}
                  routes={mapOverlays.routes}
                  polygons={mapOverlays.polygons}
                  geofences={mapOverlays.geofences}
                  defaultZones={mapOverlays.defaultZones}
                  countryLabel="Tunisie"
                  onBack={() => {
                    mapOverlays.setManageDialog(null);
                    mapOverlays.setHighlightedZoneId(null);
                    mapOverlays.closeRouteCreate();
                  }}
                  onDelete={(id) => mapOverlays.removeOverlays([id])}
                  onFlyTo={(center) => {
                    const zoom =
                      mapOverlays.manageDialog === 'defaultZone' ? 9 : 15;
                    mapOverlays.setFlyToTarget(center, zoom);
                  }}
                  onToggleVisible={mapOverlays.setOverlayVisible}
                  onHighlightZone={mapOverlays.setHighlightedZoneId}
                  onCreate={() => {
                    const kind = mapOverlays.manageDialog;
                    if (kind === 'geofence') {
                      mapOverlays.startDraw('geofence');
                    } else if (kind === 'location') {
                      mapOverlays.startDraw('location');
                    } else if (kind === 'polygon') {
                      mapOverlays.startDraw('polygon');
                    } else if (kind === 'route') {
                      mapOverlays.openRouteCreate();
                    }
                  }}
                  onCreateRoute={() => {
                    mapOverlays.openRouteCreate();
                  }}
                  onEdit={(kind, id) => {
                    if (
                      kind === 'geofence' ||
                      kind === 'location' ||
                      kind === 'route' ||
                      kind === 'polygon' ||
                      kind === 'defaultZone'
                    ) {
                      mapOverlays.openEdit({ kind, id });
                    }
                  }}
                />
              ) : placingGeoOnly ? null : (
                <VehicleListPanel
                  vehicles={trackedVehicles}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={handleVehicleSelect}
                  onOpenVehicleDetails={openVehicleDetails}
                  onStatusFilterChange={setStatusFilter}
                  onTableOpen={handleCloseVehicleCard}
                  forceTable={!!activeTour}
                  isCollapsed={isVehicleListCollapsed}
                  onToggleCollapse={handleToggleVehicleList}
                  onFilteredVehicleIdsChange={setSuivieFilteredVehicleIds}
                  statusFilter={statusFilter}
                  isAdmin
                  onFocusVehicleOnMap={handleFocusVehicleOnMap}
                  onPreviewVehicle={handleVehiclePreview}
                  onShowTrajectoryTrack={handleShowTrajectoryTrack}
                  onClearTrajectoryTrack={handleClearTrajectoryTrack}
                  onOpenDetailedReport={handleOpenDetailedReport}
                  onOpenAlertConfiguration={handleOpenAlertConfiguration}
                  onTrajectoryFocus={handleTrajectoryFocus}
                  onTrajectoryLayersChange={handleTrajectoryLayersChange}
                  trajectoryColors={trajectoryColors}
                  onFitMapToPoints={(points) => mapOverlays.setFitBoundsPoints(points)}
                  onReplayTrajectory={handleReplayTrajectory}
                  onStopReplay={closeTripReplay}
                  replayVehicleId={tripReplay?.vehicle.id ?? null}
                  onSaveTrajectoryRoute={(vehicle, traj, name) => {
                    mapOverlays.addRouteFromDraft({
                      name,
                      assignment: { mode: 'vehicle', ids: [vehicle.id] },
                      alertType: 'hors_zone',
                      visibility: defaultGeoVisibility(),
                      points: traj.path,
                      distanceMeters: Math.round(traj.summary.distanceKm * 1000),
                      durationSeconds: Math.round(traj.summary.runMin * 60),
                    });
                  }}
                />
              )}
              {detailVehicle && !placingGeoOnly && !mapOverlays.routeCreateOpen &&
                !mapOverlays.geofenceModalOpen && !mapOverlays.locationFormOpen &&
                !hasOverlayPanel && !mapOverlays.manageDialog && (
                <VehicleMapInfoCard
                  vehicle={detailVehicle}
                  onClose={handleCloseVehicleCard}
                  actions={vehicleCardActions}
                />
              )}
            </div>

            {/* Right: Monitoring Center Card (Floating Overlay) */}
            <div className="absolute right-2 bottom-5 lg:right-4 z-50">
              <MonitoringCenterCard
              isCollapsed={isMonitoringCollapsed}
              onToggleCollapse={handleToggleMonitoring}
              statusCounts={statusCounts}
              statusFilter={statusFilter}
              onToggleStatusFilter={toggleStatusFilter}
              onClearStatusFilter={() => setStatusFilter(new Set())}
              shownOnMap={mapVehicles.length}
              criticalCount={criticalVehicleCount}
              onOpenAlerts={() => setActiveSection('alertes')} />
            </div>

            {!isAIChatOpen && (
              <button
                type="button"
                aria-label="Ouvrir l’assistant TUNAVI"
                onClick={() => setIsAIChatOpen(true)}
                title="Assistant TUNAVI"
                className="absolute right-2 bottom-[76px] lg:right-4 z-30 grid size-11 place-items-center rounded-lg border border-slate-200 bg-white text-primary shadow-sm hover:bg-primary-50">
                <AssistantIcon size={24} />
              </button>
            )}

            <TrackingTour
              run={activeTour === 'tracking'}
              inTracking={activeSection === 'suivie'}
              onReturnToTracking={() => setActiveSection('suivie')}
              onFinish={() => setActiveTour(null)}
            />

            {/* AI Chat Panel */}
            <AIFleetDashboard
              isOpen={isAIChatOpen}
              onClose={() => setIsAIChatOpen(false)}
            />
          
          </>
        }
      </div>
    </div>);
}
