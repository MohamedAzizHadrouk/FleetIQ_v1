import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { UnifiedLoginPage } from './auth/UnifiedLoginPage';
import { homePathForSession } from './auth/types';
import { FleetStoreProvider } from './backoffice/state/FleetStore';

const ClientApp = lazy(() =>
  import('./ClientApp').then((module) => ({ default: module.ClientApp }))
);
const BackofficeApp = lazy(() =>
  import('./backoffice/BackofficeApp').then((module) => ({ default: module.BackofficeApp }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F6FF] font-medium text-[#3F3F3F]">
      Chargement de FleetIQ…
    </div>
  );
}

function RequireAuth({
  surface,
  children
}: {
  surface: 'client' | 'backoffice';
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (session.surface !== surface) {
    return <Navigate to={homePathForSession(session)} replace />;
  }
  return <>{children}</>;
}

function RootRedirect() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  return <Navigate to={homePathForSession(session)} replace />;
}

function AppRoutes() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Routes>
      <Route path="/login" element={<UnifiedLoginPage />} />

      <Route
        path="/app/*"
        element={
          <RequireAuth surface="client">
            <ClientApp onLogout={handleLogout} />
          </RequireAuth>
        }
      />

      <Route
        path="/backoffice/*"
        element={
          <RequireAuth surface="backoffice">
            {session?.backofficeRole ? (
              <MotionConfig reducedMotion="user">
                <FleetStoreProvider>
                  <BackofficeApp
                    role={session.backofficeRole}
                    userName={session.userName}
                    onLogout={handleLogout}
                  />
                </FleetStoreProvider>
              </MotionConfig>
            ) : (
              <Navigate to="/login" replace />
            )}
          </RequireAuth>
        }
      />

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<RouteLoadingFallback />}>
          <AppRoutes />
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
