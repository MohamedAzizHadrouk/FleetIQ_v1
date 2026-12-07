import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { EquipmentsPage } from './pages/EquipmentsPage';
import { SimsPage } from './pages/SimsPage';
import { Button } from './components/ui/Button';
import { useFleetStore } from './state/FleetStore';
import {
  canAccessRoute,
  getDefaultRoute,
  type BackofficeRole,
  type BackofficeRouteKey
} from './utils/backofficePermissions';

interface BackofficeAppProps {
  role: BackofficeRole;
  userName: string;
  onLogout: () => void;
}

/**
 * Back-office shell mounted under /backoffice/* (auth handled by the unified login).
 * These <Routes> are DESCENDANT routes of `/backoffice/*`: React Router matches them against the rest of the URL
 * after `/backoffice`, so their paths must be RELATIVE ("dashboard", not "/backoffice/dashboard") – absolute paths
 * never match here and the whole back-office renders nothing. Navigation targets (`to=`) stay absolute.
 */
export function BackofficeApp({ role, userName, onLogout }: BackofficeAppProps) {
  const { setCurrentUserRole, setCurrentUserName, setBackofficeRole } = useFleetStore();

  useEffect(() => {
    const isReseller = role === 'revendeur';
    setBackofficeRole(role);
    setCurrentUserRole(isReseller ? 'Revendeur' : 'Tunav');
    setCurrentUserName(isReseller ? userName : 'Tunav');
  }, [role, userName, setBackofficeRole, setCurrentUserName, setCurrentUserRole]);

  const canAccess = (route: BackofficeRouteKey) => canAccessRoute(role, route);
  const defaultRoute = getDefaultRoute(role);

  if (role === 'technicien_sav') {
    return (
      <main className="grid min-h-screen place-items-center bg-surface-page p-6">
        <section className="space-y-3 rounded-card border border-border bg-surface p-6 shadow-card">
          <h1 className="font-semibold text-text">Profil sans accès à cette maquette</h1>
          <Button type="button" variant="primary" onClick={onLogout}>Se déconnecter</Button>
        </section>
      </main>
    );
  }

  return (
    <Routes>
      <Route index element={<Navigate to={defaultRoute} replace />} />

      <Route element={<Layout role={role} onLogout={onLogout} />}>
        {canAccess('dashboard') && <Route path="dashboard" element={<DashboardPage />} />}
        {canAccess('clients') && <Route path="clients" element={<ClientsPage />} />}
        {canAccess('subscriptions') && (
          <Route path="subscriptions" element={<SubscriptionsPage />} />
        )}
        {canAccess('equipments') && <Route path="equipments" element={<EquipmentsPage />} />}
        {canAccess('sims') && <Route path="sims" element={<SimsPage />} />}
      </Route>

      <Route path="*" element={<Navigate to={defaultRoute} replace />} />
    </Routes>
  );
}
