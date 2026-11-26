import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { authorize } from '../middleware/authorize.js';

describe('Admin User CRUD & Alert Transitions Contract Test Suite', () => {
  function createMockContext(user = null, body = {}, params = {}) {
    const req = {
      user,
      body,
      params,
      query: {},
      cookies: user ? { urbanpulse_session: 'mock_valid_token' } : {}
    };

    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      }
    };

    return { req, res };
  }

  describe('User Management CRUD Authorization Contracts', () => {
    const userListGuard = authorize('SUPER_ADMIN', 'CITY_OFFICER');
    const userMutateGuard = authorize('SUPER_ADMIN');

    it('allows SUPER_ADMIN and CITY_OFFICER to view users list', () => {
      for (const role of ['SUPER_ADMIN', 'CITY_OFFICER']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        userListGuard(req, res, () => { nextCalled = true; });

        assert.equal(nextCalled, true, `Role ${role} must be authorized to view users`);
        assert.equal(res.statusCode, 200);
      }
    });

    it('denies CITIZEN, DEPT_OFFICER, and DATA_ANALYST from viewing users list with 403', () => {
      for (const role of ['CITIZEN', 'DEPT_OFFICER', 'DATA_ANALYST']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        userListGuard(req, res, () => { nextCalled = true; });

        assert.equal(nextCalled, false, `Role ${role} must NOT be allowed to view users`);
        assert.equal(res.statusCode, 403);
        assert.equal(res.body.success, false);
      }
    });

    it('restricts user creation, role modification, and deletion strictly to SUPER_ADMIN', () => {
      const { req: adminReq, res: adminRes } = createMockContext({ role: 'SUPER_ADMIN' });
      let adminPassed = false;
      userMutateGuard(adminReq, adminRes, () => { adminPassed = true; });
      assert.equal(adminPassed, true, 'SUPER_ADMIN must pass mutation guard');

      const nonAdminRoles = ['CITY_OFFICER', 'DEPT_OFFICER', 'CITIZEN', 'DATA_ANALYST'];
      for (const role of nonAdminRoles) {
        const { req, res } = createMockContext({ role });
        let passed = false;
        userMutateGuard(req, res, () => { passed = true; });

        assert.equal(passed, false, `Role ${role} must be blocked from user mutation`);
        assert.equal(res.statusCode, 403);
      }
    });
  });

  describe('User Creation & Role Update Payload Contract Validation', () => {
    function validateUserCreationPayload(body = {}) {
      const fullName = (body.full_name || body.fullName || '').trim();
      const email = (body.email || '').trim();

      if (!fullName || !email) {
        return { valid: false, statusCode: 400, message: 'Full name and email are required.' };
      }

      const validRoles = ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'DATA_ANALYST', 'CITIZEN'];
      const rawRole = (body.role || 'CITIZEN').trim().toUpperCase().replace(/[\s-]/g, '_');
      const normalizedRole = validRoles.includes(rawRole) ? rawRole : 'CITIZEN';

      return {
        valid: true,
        user: {
          full_name: fullName,
          email: email.toLowerCase(),
          role: normalizedRole,
          city: (body.city || 'Ahmedabad').trim(),
          area: (body.area || 'Central Zone').trim(),
          is_active: body.is_active !== undefined ? Boolean(body.is_active) : true
        }
      };
    }

    it('rejects user creation when required fields (name, email) are missing', () => {
      const missingName = validateUserCreationPayload({ email: 'test@example.com' });
      assert.equal(missingName.valid, false);
      assert.equal(missingName.statusCode, 400);

      const missingEmail = validateUserCreationPayload({ fullName: 'Ramesh Patel' });
      assert.equal(missingEmail.valid, false);
      assert.equal(missingEmail.statusCode, 400);

      const emptyBody = validateUserCreationPayload({});
      assert.equal(emptyBody.valid, false);
    });

    it('normalizes valid roles and defaults invalid roles to CITIZEN', () => {
      const validAdmin = validateUserCreationPayload({
        fullName: 'Admin User',
        email: 'admin@urbanpulse.gov.in',
        role: 'super-admin'
      });
      assert.equal(validAdmin.valid, true);
      assert.equal(validAdmin.user.role, 'SUPER_ADMIN');

      const validAnalyst = validateUserCreationPayload({
        fullName: 'Analyst User',
        email: 'analyst@urbanpulse.gov.in',
        role: 'data analyst'
      });
      assert.equal(validAnalyst.valid, true);
      assert.equal(validAnalyst.user.role, 'DATA_ANALYST');

      const unknownRole = validateUserCreationPayload({
        fullName: 'Unknown Role User',
        email: 'user@urbanpulse.gov.in',
        role: 'HACKER_ROLE'
      });
      assert.equal(unknownRole.valid, true);
      assert.equal(unknownRole.user.role, 'CITIZEN');
    });
  });

  describe('Municipal Alerts Authorization Contracts', () => {
    const alertCreateGuard = authorize('SUPER_ADMIN', 'CITY_OFFICER');
    const alertStatusGuard = authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER');

    it('authorizes SUPER_ADMIN and CITY_OFFICER for alert broadcasting', () => {
      for (const role of ['SUPER_ADMIN', 'CITY_OFFICER']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        alertCreateGuard(req, res, () => { nextCalled = true; });
        assert.equal(nextCalled, true);
      }
    });

    it('denies CITIZEN, DEPT_OFFICER, and DATA_ANALYST from creating alerts', () => {
      for (const role of ['CITIZEN', 'DEPT_OFFICER', 'DATA_ANALYST']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        alertCreateGuard(req, res, () => { nextCalled = true; });
        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 403);
      }
    });

    it('authorizes DEPT_OFFICER along with SUPER_ADMIN and CITY_OFFICER to update alert status', () => {
      for (const role of ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        alertStatusGuard(req, res, () => { nextCalled = true; });
        assert.equal(nextCalled, true, `Role ${role} must be authorized to update alert status`);
      }

      for (const role of ['CITIZEN', 'DATA_ANALYST']) {
        const { req, res } = createMockContext({ role });
        let nextCalled = false;
        alertStatusGuard(req, res, () => { nextCalled = true; });
        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 403);
      }
    });
  });

  describe('Alert Status Transitions & Payload Validation', () => {
    function validateAlertPayload(body = {}) {
      const title = (body.title || '').trim();
      const description = (body.description || '').trim();

      if (!title || !description) {
        return { valid: false, statusCode: 400, message: 'Alert title and description are required.' };
      }

      const pMap = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
      const rawPriority = (body.priority || 'medium').toLowerCase();
      const normalizedPriority = pMap[rawPriority] || 'Medium';

      const sMap = { active: 'Active', acknowledged: 'Active', resolved: 'Resolved', closed: 'Closed' };
      const rawStatus = (body.status || 'active').toLowerCase();
      const normalizedStatus = sMap[rawStatus] || 'Active';

      return {
        valid: true,
        data: {
          title,
          description,
          category: (body.category || 'Public Advisory').trim(),
          priority: normalizedPriority,
          status: normalizedStatus,
          zone: (body.zone || 'All Zones').trim(),
          is_public: body.is_public !== undefined ? Boolean(body.is_public) : true
        }
      };
    }

    function resolveAlertStatusTransition(rawInputStatus) {
      const clean = String(rawInputStatus || '').toLowerCase().trim();
      const statusMap = {
        active: 'Active',
        acknowledged: 'Active',
        resolved: 'Resolved',
        closed: 'Closed'
      };
      return statusMap[clean] || (clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Active');
    }

    it('rejects alert creation when title or description is missing', () => {
      const noTitle = validateAlertPayload({ description: 'Flooding in underpass' });
      assert.equal(noTitle.valid, false);
      assert.equal(noTitle.statusCode, 400);

      const noDesc = validateAlertPayload({ title: 'Flooding Alert' });
      assert.equal(noDesc.valid, false);
      assert.equal(noDesc.statusCode, 400);
    });

    it('correctly maps and normalizes alert priority levels', () => {
      const criticalAlert = validateAlertPayload({
        title: 'Flash Flood Alert',
        description: 'Underpass closed.',
        priority: 'critical'
      });
      assert.equal(criticalAlert.valid, true);
      assert.equal(criticalAlert.data.priority, 'Critical');

      const defaultAlert = validateAlertPayload({
        title: 'Road Work Alert',
        description: 'Single lane traffic.'
      });
      assert.equal(defaultAlert.valid, true);
      assert.equal(defaultAlert.data.priority, 'Medium');
    });

    it('normalizes status transitions (active, acknowledged, resolved, closed)', () => {
      assert.equal(resolveAlertStatusTransition('active'), 'Active');
      assert.equal(resolveAlertStatusTransition('acknowledged'), 'Active');
      assert.equal(resolveAlertStatusTransition('resolved'), 'Resolved');
      assert.equal(resolveAlertStatusTransition('closed'), 'Closed');
      assert.equal(resolveAlertStatusTransition(''), 'Active');
      assert.equal(resolveAlertStatusTransition(null), 'Active');
    });
  });
});

