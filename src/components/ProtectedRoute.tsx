import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { canAccessRoute, determineUserRole } from '@/lib/rbac';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string[];
}

/**
 * Wrapper component to protect routes based on user role
 */
export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = determineUserRole(user);

  if (requiredRole && !requiredRole.includes(userRole || '')) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

/**
 * Component to conditionally render content based on role
 */
interface RoleBasedProps {
  children: ReactNode;
  roles: string[];
  fallback?: ReactNode;
}

export function RoleBasedContent({ children, roles, fallback = null }: RoleBasedProps) {
  const { user, loading } = useAuth();

  if (loading) return null;

  const userRole = determineUserRole(user);
  
  if (roles.includes(userRole || '')) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
