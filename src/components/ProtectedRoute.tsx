import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types/api';

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { isAuthenticated, isBootstrapping, hasRole } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <div className="screen-center">Проверяем сессию…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles?.length && !hasRole(...roles)) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
