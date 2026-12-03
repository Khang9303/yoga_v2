import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { VaiTroCode } from "../types/auth";

interface ProtectedRouteProps {
  roles?: VaiTroCode[];
  children: ReactNode;
}

export default function ProtectedRoute({
  roles,
  children,
}: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    const redirectPath = encodeURIComponent(
      location.pathname + location.search,
    );
    return <Navigate to={`/dang-nhap?redirect=${redirectPath}`} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.vaiTro)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
