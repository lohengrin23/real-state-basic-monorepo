import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../state/auth";

export function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return <div className="p-6">Cargando...</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
