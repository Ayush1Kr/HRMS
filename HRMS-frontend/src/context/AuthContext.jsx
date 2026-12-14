import React, { useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/client';
import { AuthContext } from './useAuth';

const parseRoles = (decoded, fallbackRole) => {
  const claimRoles = decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  if (Array.isArray(claimRoles)) return claimRoles;
  if (typeof claimRoles === 'string' && claimRoles.trim()) return [claimRoles];
  if (fallbackRole) return [fallbackRole];
  return [];
};

const buildUserState = (token, role, rolesInput, permissionsInput = []) => {
  const decoded = jwtDecode(token);
  const roles = rolesInput && rolesInput.length > 0 ? rolesInput : parseRoles(decoded, role);
  const primaryRole = role || roles[0] || 'User';
  const normalizedRoles = roles.map((r) => r.toLowerCase());
  const isAdmin = normalizedRoles.includes('admin');
  const isHr = normalizedRoles.includes('hr');
  const userIdClaim = decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  const usernameClaim = decoded.unique_name || decoded.name || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'User';
  const permissions = (Array.isArray(permissionsInput) ? permissionsInput : [])
    .filter((permission) =>
      isAdmin || !permission.toLowerCase().endsWith('permissions')
    );

  const hasPermission = (permission) => {
    if (!permission) return true;
    if (isAdmin || permissions.includes('*')) return true;
    return permissions.some((p) => p.toLowerCase() === permission.toLowerCase());
  };

  return {
    token,
    role: primaryRole,
    roles,
    permissions,
    userId: userIdClaim ? Number(userIdClaim) : null,
    username: usernameClaim,
    isAdmin,
    isHr,
    canEdit: isAdmin || isHr,
    hasPermission,
    ...decoded,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('roles');
    localStorage.removeItem('permissions');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const storedRoles = localStorage.getItem('roles');
    const storedPermissions = localStorage.getItem('permissions');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          const parsedRoles = storedRoles ? JSON.parse(storedRoles) : [];
          const parsedPermissions = storedPermissions ? JSON.parse(storedPermissions) : [];
          setUser(buildUserState(token, role, parsedRoles, parsedPermissions));

          api.get('/auth/me')
            .then((res) => {
              const latestRoles = (res.data.roles || []).map((r) => r.name);
              const latestPerms = res.data.permissions || [];
              localStorage.setItem('roles', JSON.stringify(latestRoles));
              localStorage.setItem('permissions', JSON.stringify(latestPerms));
              setUser(buildUserState(token, res.data.roleName || role, latestRoles, latestPerms));
            })
            .catch(() => {
              // Keep token-derived state if /auth/me fails transiently
            });
        } else {
          logout();
        }
      } catch {
        logout();
      }
    }
  }, [logout]);

  const login = (token, role, roles = [], permissions = []) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('roles', JSON.stringify(roles));
    localStorage.setItem('permissions', JSON.stringify(permissions));
    setUser(buildUserState(token, role, roles, permissions));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
