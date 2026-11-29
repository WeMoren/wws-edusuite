
import React from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { usePlatformAuth } from "./PlatformAuthContext";

const PlatformProtectedRoute = () => {
  const { developer, loading } = usePlatformAuth();
  const location = useLocation();

  if (loading) {
    return <div>Checking platform session...</div>;
  }

  if (!developer) {
    return <Navigate to="/platform/login" replace />;
  }

  const isPasswordChangePage =
    location.pathname === "/platform/change-password";

  if (developer.mustChangePassword && !isPasswordChangePage) {
    return <Navigate to="/platform/change-password" replace />;
  }

  if (!developer.mustChangePassword && isPasswordChangePage) {
    return <Navigate to="/platform" replace />;
  }

  return <Outlet />;
};

export default PlatformProtectedRoute;
