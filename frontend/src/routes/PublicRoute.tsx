import { Navigate, Outlet } from 'react-router-dom';
import { authClient } from '@/lib/auth-client';

export const PublicRoute = () => {
  // isPending is ignored on purpose: hiding the page while the session loads would clear a half-filled form
  const { data: session } = authClient.useSession();

  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
