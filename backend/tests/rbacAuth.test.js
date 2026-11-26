import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authorize } from '../middleware/authorize.js';
import authenticate from '../middleware/authenticate.js';

describe('RBAC Middleware and Authentication Guard Logic', () => {
  describe('authorize(...roles) Middleware', () => {
    function mockResponse() {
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
      return res;
    }

    it('permits access when user role exactly matches single required role', () => {
      const middleware = authorize('SUPER_ADMIN');
      const req = { user: { role: 'SUPER_ADMIN' } };
      const res = mockResponse();
      let nextCalled = false;

      middleware(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, true);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body, null);
    });

    it('permits access when user role is in multi-role allowed array', () => {
      const middleware = authorize('SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER');
      const req = { user: { role: 'CITY_OFFICER' } };
      const res = mockResponse();
      let nextCalled = false;

      middleware(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, true);
    });

    it('denies access with 403 Forbidden when user role is unauthorized', () => {
      const middleware = authorize('SUPER_ADMIN');
      const req = { user: { role: 'CITIZEN' } };
      const res = mockResponse();
      let nextCalled = false;

      middleware(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 403);
      assert.deepEqual(res.body, {
        success: false,
        message: 'You are not authorized to access this resource.'
      });
    });

    it('denies access with 403 Forbidden when request has no authenticated user', () => {
      const middleware = authorize('SUPER_ADMIN', 'CITY_OFFICER');
      const req = {}; // user is undefined
      const res = mockResponse();
      let nextCalled = false;

      middleware(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 403);
      assert.equal(res.body.success, false);
    });

    it('strictly isolates all 5 municipal roles according to system permissions', () => {
      const roles = ['SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'CITIZEN', 'DATA_ANALYST'];

      // Test citizen-only endpoint
      const citizenGuard = authorize('CITIZEN');
      for (const role of roles) {
        const req = { user: { role } };
        const res = mockResponse();
        let passed = false;
        citizenGuard(req, res, () => { passed = true; });

        if (role === 'CITIZEN') {
          assert.equal(passed, true, `Role ${role} should be permitted`);
        } else {
          assert.equal(passed, false, `Role ${role} should be denied`);
          assert.equal(res.statusCode, 403);
        }
      }

      // Test data analyst + admin endpoint
      const analystGuard = authorize('DATA_ANALYST', 'SUPER_ADMIN');
      for (const role of roles) {
        const req = { user: { role } };
        const res = mockResponse();
        let passed = false;
        analystGuard(req, res, () => { passed = true; });

        if (['DATA_ANALYST', 'SUPER_ADMIN'].includes(role)) {
          assert.equal(passed, true, `Role ${role} should be permitted`);
        } else {
          assert.equal(passed, false, `Role ${role} should be denied`);
          assert.equal(res.statusCode, 403);
        }
      }
    });
  });

  describe('authenticate Middleware Guard', () => {
    function mockResponse() {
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
      return res;
    }

    it('returns 401 when urbanpulse_session cookie is absent', async () => {
      const req = { cookies: {} };
      const res = mockResponse();
      let nextCalled = false;

      await authenticate(req, res, () => { nextCalled = true; });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, {
        success: false,
        message: 'Authentication required.'
      });
    });

    it('returns 401 when token is invalid or corrupted', async () => {
      const req = { cookies: { urbanpulse_session: 'invalid.jwt.token.string' } };
      const res = mockResponse();
      let nextCalled = false;

      await authenticate(req, res, () => { nextCalled = true; });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, {
        success: false,
        message: 'Session expired.'
      });
    });

    it('returns 401 when JWT secret is invalid or expired', async () => {
      const expiredToken = jwt.sign(
        { sub: 'user_123', sessionVersion: 1 },
        'wrong_secret_key',
        { expiresIn: '-1s' }
      );
      const req = { cookies: { urbanpulse_session: expiredToken } };
      const res = mockResponse();
      let nextCalled = false;

      await authenticate(req, res, () => { nextCalled = true; });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.equal(res.body.success, false);
    });
  });
});

