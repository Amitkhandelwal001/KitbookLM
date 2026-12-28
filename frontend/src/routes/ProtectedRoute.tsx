import { useEffect, useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { authClient } from '@/lib/auth-client';

export const ProtectedRoute = () => {
  const { data: session, isPending } = authClient.useSession();
  const wasLoggedIn = useRef(false);

  useEffect(() => {
    if (session) wasLoggedIn.current = true;
  }, [session]);

  if (isPending) {
    return null;
  }

  if (!session) {
    // After logging out, go to the home page. Someone who opened a page without being logged in needs the login page
    return <Navigate to={wasLoggedIn.current ? '/' : '/login'} replace />;
  }

  return <Outlet />;
};
