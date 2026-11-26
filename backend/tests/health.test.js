import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import app from '../app.js';

/**
 * Dispatch an in-memory HTTP request to the Express application
 * without requiring TCP/network sockets.
 */
function request(method, url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = Object.assign(new EventEmitter(), {
      method: method.toUpperCase(),
      url,
      headers: options.headers || {},
      cookies: options.cookies || {},
      body: options.body || {}
    });

    let statusCode = 200;
    const responseHeaders = {};

    const res = Object.assign(new EventEmitter(), {
      status(code) {
        statusCode = code;
        return this;
      },
      setHeader(name, value) {
        responseHeaders[name.toLowerCase()] = value;
      },
      getHeader(name) {
        return responseHeaders[name.toLowerCase()];
      },
      json(data) {
        resolve({
          statusCode,
          headers: responseHeaders,
          body: data
        });
      },
      send(data) {
        resolve({
          statusCode,
          headers: responseHeaders,
          body: data
        });
      },
      end(data) {
        resolve({
          statusCode,
          headers: responseHeaders,
          body: data
        });
      }
    });

    try {
      app.handle(req, res);
    } catch (err) {
      reject(err);
    }
  });
}

describe('Health Check Endpoint & Global Routing Contract', () => {
  it('GET /api/health returns HTTP 200 with active service indicator', async () => {
    const res = await request('GET', '/api/health');

    assert.equal(res.statusCode, 200);
    assert.ok(res.body, 'Expected response body to be present');
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'UrbanPulse AI API');
  });

  it('GET /api/health payload contains only expected contract fields', async () => {
    const res = await request('GET', '/api/health');
    const keys = Object.keys(res.body).sort();
    assert.deepEqual(keys, ['service', 'success']);
  });

  it('GET /api/nonexistent-route returns HTTP 404 with standard contract', async () => {
    const res = await request('GET', '/api/nonexistent-endpoint-audit');

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Route not found.');
  });

  it('GET /api/auth/undefined-subpath returns HTTP 404', async () => {
    const res = await request('GET', '/api/auth/some-invalid-action-12345');

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
  });
});
