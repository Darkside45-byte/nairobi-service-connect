// Role-based access control utilities

export type UserRole = 'user' | 'provider' | 'admin' | null;

export interface RBACContext {
  userId: string | null;
  role: UserRole;
  permissions: string[];
}

// Define role-to-permissions mapping
export const rolePermissions: Record<Exclude<UserRole, null>, string[]> = {
  user: [
    'view:services',
    'create:booking',
    'view:my-bookings',
    'update:my-profile',
    'delete:my-account',
  ],
  provider: [
    'view:services',
    'view:my-bookings',
    'update:service',
    'view:my-services',
    'create:service',
    'delete:service',
    'update:my-profile',
    'delete:my-account',
  ],
  admin: [
    'view:all-users',
    'view:all-services',
    'view:all-bookings',
    'update:any-service',
    'delete:any-service',
    'update:any-user',
    'delete:any-user',
    'update:any-booking',
    'view:analytics',
    'manage:system-settings',
  ],
};

/**
 * Check if a user has a specific permission
 */
export function hasPermission(role: UserRole, permission: string): boolean {
  if (!role) return false;
  return rolePermissions[role]?.includes(permission) ?? false;
}

/**
 * Check if a user has any of the required permissions
 */
export function hasAnyPermission(role: UserRole, permissions: string[]): boolean {
  if (!role) return false;
  return permissions.some((perm) => hasPermission(role, perm));
}

/**
 * Check if a user has all required permissions
 */
export function hasAllPermissions(role: UserRole, permissions: string[]): boolean {
  if (!role) return false;
  return permissions.every((perm) => hasPermission(role, perm));
}

/**
 * Get all permissions for a role
 */
export function getPermissions(role: UserRole): string[] {
  if (!role) return [];
  return rolePermissions[role] ?? [];
}

/**
 * Determine user role from auth metadata
 */
export function determineUserRole(authUser: any): UserRole {
  if (!authUser) return null;

  const role = authUser.user_metadata?.role;
  if (['admin', 'provider', 'user'].includes(role)) {
    return role as UserRole;
  }

  // Default to 'user' if no role specified
  return 'user';
}

/**
 * Check if user can access a resource
 */
export function canAccessResource(
  userRole: UserRole,
  resourceOwnerId: string | null,
  userId: string | null,
  requiredPermission: string
): boolean {
  // Admin can access anything
  if (userRole === 'admin') return true;

  // User can only access their own resources
  if (resourceOwnerId === userId) {
    return hasPermission(userRole, requiredPermission);
  }

  // Default deny
  return false;
}

/**
 * Check if user can perform an action
 */
export function canPerformAction(
  userRole: UserRole,
  action: string
): boolean {
  return hasPermission(userRole, action);
}

// Protected route definitions
export const protectedRoutes: Record<string, UserRole[]> = {
  '/dashboard': ['user', 'provider', 'admin'],
  '/provider-dashboard': ['provider', 'admin'],
  '/admin-dashboard': ['admin'],
  '/book-service': ['user', 'admin'],
  '/my-bookings': ['user', 'provider', 'admin'],
};

/**
 * Check if user can access a route
 */
export function canAccessRoute(route: string, userRole: UserRole): boolean {
  const allowedRoles = protectedRoutes[route];
  if (!allowedRoles) return true; // Public route
  if (!userRole) return false; // Not authenticated
  return allowedRoles.includes(userRole);
}
