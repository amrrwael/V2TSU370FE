import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { hasAnyRole } from '../../utils/roleUtils';

export const ProtectedRoute = ({ children, requireRole = null, requireAnyRole = null }) => {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Check for specific role requirement
  if (requireRole && user?.role !== requireRole) {
    return <Navigate to="/posts" replace />;
  }

  // Check for any role from a list of roles
  if (requireAnyRole && Array.isArray(requireAnyRole)) {
    if (!hasAnyRole(user, requireAnyRole)) {
      return <Navigate to="/posts" replace />;
    }
  }

  return children;
};