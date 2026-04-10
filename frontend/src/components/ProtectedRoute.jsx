import React from 'react';
import { Navigate } from 'react-router-dom';

// Map roles to their sign-in route paths
const roleSignInPaths = {
  student: '/student/signin',
  tpc: '/tpc-admin/signin',
  company: '/company/signin',
};

/**
 * ProtectedRoute — checks if user is authenticated with the required role.
 * If not authenticated, redirects to the role-specific sign-in page.
 * 
 * On page refresh, localStorage persists so the user stays logged in.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const redirectPath = roleSignInPaths[requiredRole] || '/';
  const token = localStorage.getItem('hackai_token');
  const userData = localStorage.getItem('hackai_user');

  // No token and no user data — not logged in at all
  if (!token && !userData) {
    return <Navigate to={redirectPath} replace />;
  }

  // Has token or user data — try to validate role
  if (userData) {
    try {
      const user = JSON.parse(userData);
      // Allow if role matches OR if role isn't set (backward compat)
      if (user.role && user.role !== requiredRole) {
        return <Navigate to={redirectPath} replace />;
      }
      // Valid — render children
      return children;
    } catch {
      // Corrupted data — clear and redirect
      localStorage.removeItem('hackai_user');
      localStorage.removeItem('hackai_token');
      return <Navigate to={redirectPath} replace />;
    }
  }

  // Has token but no user data — allow through (edge case during refresh)
  // The layout components will read user from localStorage themselves
  return children;
}
