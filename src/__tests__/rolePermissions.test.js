import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Pure functions mirroring the routing and guard logic in App.jsx
 * ensuring robust unit testing without mounting DOM.
 */
export const ROLES = Object.freeze([
  'SUPER_ADMIN',
  'CITY_OFFICER',
  'DEPT_OFFICER',
  'CITIZEN',
  'DATA_ANALYST'
]);

export function resolveRoleRedirect(user) {
  if (!user) return '/login';
  if (user.role === 'CITIZEN') return '/citizen/dashboard';
  if (user.role === 'DEPT_OFFICER') return '/department-officer/dashboard';
  if (user.role === 'CITY_OFFICER') return '/city-ops/dashboard';
  if (user.role === 'DATA_ANALYST') return '/analyst/dashboard';
  return '/admin/dashboard';
}

export function checkRoleAccess(user, allowedRoles) {
  if (!user) return { canAccess: false, redirectTo: '/login' };
  if (!allowedRoles.includes(user.role)) return { canAccess: false, redirectTo: '/unauthorized' };
  return { canAccess: true, redirectTo: null };
}

describe('Frontend Role Permissions & Route Navigation Tests', () => {
  describe('Canonical Roles Set', () => {
    it('defines exactly the 5 official UrbanPulse AI roles', () => {
      assert.equal(ROLES.length, 5);
      assert.ok(ROLES.includes('SUPER_ADMIN'));
      assert.ok(ROLES.includes('CITY_OFFICER'));
      assert.ok(ROLES.includes('DEPT_OFFICER'));
      assert.ok(ROLES.includes('CITIZEN'));
      assert.ok(ROLES.includes('DATA_ANALYST'));
    });
  });

  describe('resolveRoleRedirect (RoleBasedRedirect)', () => {
    it('redirects unauthenticated user (null/undefined) to /login', () => {
      assert.equal(resolveRoleRedirect(null), '/login');
      assert.equal(resolveRoleRedirect(undefined), '/login');
    });

    it('redirects CITIZEN to /citizen/dashboard', () => {
      assert.equal(resolveRoleRedirect({ role: 'CITIZEN' }), '/citizen/dashboard');
    });

    it('redirects DEPT_OFFICER to /department-officer/dashboard', () => {
      assert.equal(resolveRoleRedirect({ role: 'DEPT_OFFICER' }), '/department-officer/dashboard');
    });

    it('redirects CITY_OFFICER to /city-ops/dashboard', () => {
      assert.equal(resolveRoleRedirect({ role: 'CITY_OFFICER' }), '/city-ops/dashboard');
    });

    it('redirects DATA_ANALYST to /analyst/dashboard', () => {
      assert.equal(resolveRoleRedirect({ role: 'DATA_ANALYST' }), '/analyst/dashboard');
    });

    it('redirects SUPER_ADMIN and any default admin to /admin/dashboard', () => {
      assert.equal(resolveRoleRedirect({ role: 'SUPER_ADMIN' }), '/admin/dashboard');
      assert.equal(resolveRoleRedirect({ role: 'OTHER' }), '/admin/dashboard');
    });
  });

  describe('checkRoleAccess (RoleGuard Logic)', () => {
    it('redirects unauthenticated user to /login across all protected guards', () => {
      const result = checkRoleAccess(null, ['SUPER_ADMIN', 'CITY_OFFICER']);
      assert.equal(result.canAccess, false);
      assert.equal(result.redirectTo, '/login');
    });

    it('authorizes SUPER_ADMIN on Super Admin portal only', () => {
      const adminGuard = ['SUPER_ADMIN'];
      assert.deepEqual(checkRoleAccess({ role: 'SUPER_ADMIN' }, adminGuard), {
        canAccess: true,
        redirectTo: null
      });

      assert.deepEqual(checkRoleAccess({ role: 'CITY_OFFICER' }, adminGuard), {
        canAccess: false,
        redirectTo: '/unauthorized'
      });
      assert.deepEqual(checkRoleAccess({ role: 'CITIZEN' }, adminGuard), {
        canAccess: false,
        redirectTo: '/unauthorized'
      });
      assert.deepEqual(checkRoleAccess({ role: 'DATA_ANALYST' }, adminGuard), {
        canAccess: false,
        redirectTo: '/unauthorized'
      });
    });

    it('authorizes CITY_OFFICER and SUPER_ADMIN on City Operations portal', () => {
      const cityOpsGuard = ['CITY_OFFICER', 'SUPER_ADMIN'];
      assert.equal(checkRoleAccess({ role: 'CITY_OFFICER' }, cityOpsGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'SUPER_ADMIN' }, cityOpsGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'DEPT_OFFICER' }, cityOpsGuard).canAccess, false);
      assert.equal(checkRoleAccess({ role: 'CITIZEN' }, cityOpsGuard).canAccess, false);
    });

    it('authorizes DEPT_OFFICER and SUPER_ADMIN on Department Officer portal', () => {
      const deptGuard = ['DEPT_OFFICER', 'SUPER_ADMIN'];
      assert.equal(checkRoleAccess({ role: 'DEPT_OFFICER' }, deptGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'SUPER_ADMIN' }, deptGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'CITY_OFFICER' }, deptGuard).canAccess, false);
    });

    it('authorizes DATA_ANALYST and SUPER_ADMIN on Data Analyst portal', () => {
      const analystGuard = ['DATA_ANALYST', 'SUPER_ADMIN'];
      assert.equal(checkRoleAccess({ role: 'DATA_ANALYST' }, analystGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'SUPER_ADMIN' }, analystGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'CITIZEN' }, analystGuard).canAccess, false);
      assert.equal(checkRoleAccess({ role: 'DEPT_OFFICER' }, analystGuard).canAccess, false);
    });

    it('authorizes CITIZEN exclusively on Citizen portal', () => {
      const citizenGuard = ['CITIZEN'];
      assert.equal(checkRoleAccess({ role: 'CITIZEN' }, citizenGuard).canAccess, true);
      assert.equal(checkRoleAccess({ role: 'SUPER_ADMIN' }, citizenGuard).canAccess, false);
      assert.equal(checkRoleAccess({ role: 'CITY_OFFICER' }, citizenGuard).canAccess, false);
    });
  });
});

