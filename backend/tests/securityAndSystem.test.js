import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

function invokeApp(method, url) {
  return new Promise((resolve) => {
    const req = {
      method,
      url,
      headers: {},
      get(name) {
        return this.headers[name.toLowerCase()];
      }
    };
    const res = {
      statusCode: 200,
      headers: {},
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      setHeader(k, v) {
        this.headers[k.toLowerCase()] = v;
      },
      getHeader(k) {
        return this.headers[k.toLowerCase()];
      },
      json(payload) {
        this.body = payload;
        resolve({ status: this.statusCode, body: payload });
        return this;
      },
      end(payload) {
        if (payload && !this.body) {
          try { this.body = JSON.parse(payload); } catch { this.body = payload; }
        }
        resolve({ status: this.statusCode, body: this.body });
      }
    };
    app.handle(req, res, () => {
      resolve({ status: 404, body: { success: false, message: 'Route not found.' } });
    });
  });
}

describe('Security & System APIs RBAC Guard Suite', () => {
  it('blocks unauthenticated requests to GET /api/security/audit-logs with 401', async () => {
    const res = await invokeApp('GET', '/api/security/audit-logs');
    assert.equal(res.status, 401);
  });

  it('blocks unauthenticated requests to GET /api/security/login-history with 401', async () => {
    const res = await invokeApp('GET', '/api/security/login-history');
    assert.equal(res.status, 401);
  });

  it('blocks unauthenticated requests to GET /api/security/events with 401', async () => {
    const res = await invokeApp('GET', '/api/security/events');
    assert.equal(res.status, 401);
  });

  it('blocks unauthenticated requests to GET /api/system/health with 401', async () => {
    const res = await invokeApp('GET', '/api/system/health');
    assert.equal(res.status, 401);
  });

  it('blocks unauthenticated requests to GET /api/system/backups with 401', async () => {
    const res = await invokeApp('GET', '/api/system/backups');
    assert.equal(res.status, 401);
  });
});
