import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLES,
  ROLE_LIST,
  AHMEDABAD_ZONES,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  PRIORITY_LEVELS,
  RISK_LEVELS
} from '../utils/constants.js';
import {
  formatDate,
  formatDateTime,
  formatRelativeTime
} from '../utils/formatDate.js';

describe('Shared Utilities & Constants Integrity Test Suite', () => {
  describe('Constants Integrity', () => {
    it('exports all 5 official system roles as frozen enum and array', () => {
      assert.ok(Object.isFrozen(ROLES));
      assert.ok(Object.isFrozen(ROLE_LIST));

      assert.equal(ROLE_LIST.length, 5);
      assert.deepEqual(ROLE_LIST, [
        'SUPER_ADMIN',
        'CITY_OFFICER',
        'DEPT_OFFICER',
        'CITIZEN',
        'DATA_ANALYST'
      ]);

      assert.equal(ROLES.SUPER_ADMIN, 'SUPER_ADMIN');
      assert.equal(ROLES.CITY_OFFICER, 'CITY_OFFICER');
      assert.equal(ROLES.DEPT_OFFICER, 'DEPT_OFFICER');
      assert.equal(ROLES.CITIZEN, 'CITIZEN');
      assert.equal(ROLES.DATA_ANALYST, 'DATA_ANALYST');
    });

    it('exports all 7 Ahmedabad municipal zones', () => {
      assert.ok(Object.isFrozen(AHMEDABAD_ZONES));
      assert.equal(AHMEDABAD_ZONES.length, 7);

      const expectedZones = ['Central', 'East', 'West', 'North', 'South', 'New West', 'North West'];
      for (const zone of expectedZones) {
        assert.ok(AHMEDABAD_ZONES.includes(zone), `Zone ${zone} must be defined`);
      }
    });

    it('exports standard civic complaint categories', () => {
      assert.ok(Object.isFrozen(COMPLAINT_CATEGORIES));
      assert.equal(COMPLAINT_CATEGORIES.length, 5);
      assert.ok(COMPLAINT_CATEGORIES.includes('Water Drainage'));
      assert.ok(COMPLAINT_CATEGORIES.includes('Roads & Pavement'));
      assert.ok(COMPLAINT_CATEGORIES.includes('Garbage & Sanitation'));
      assert.ok(COMPLAINT_CATEGORIES.includes('Street Lighting'));
      assert.ok(COMPLAINT_CATEGORIES.includes('Traffic & Encroachment'));
    });

    it('exports standardized complaint lifecycle statuses', () => {
      assert.ok(Object.isFrozen(COMPLAINT_STATUSES));
      assert.deepEqual(COMPLAINT_STATUSES, ['Pending', 'In Progress', 'Resolved', 'Closed']);
    });

    it('exports priority and risk level hierarchies', () => {
      assert.ok(Object.isFrozen(PRIORITY_LEVELS));
      assert.deepEqual(PRIORITY_LEVELS, ['Low', 'Medium', 'High', 'Critical']);

      assert.ok(Object.isFrozen(RISK_LEVELS));
      assert.deepEqual(RISK_LEVELS, ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
    });
  });

  describe('formatDate Helper', () => {
    it('formats ISO date strings into Indian localized format', () => {
      const result = formatDate('2026-11-03T10:00:00Z');
      assert.match(result, /03.*Nov.*2026/);
    });

    it('formats numeric timestamps and Date instances', () => {
      const timestamp = new Date('2026-08-15T00:00:00Z').getTime();
      const resNum = formatDate(timestamp);
      assert.match(resNum, /15.*Aug.*2026/);

      const resDate = formatDate(new Date('2026-01-26T00:00:00Z'));
      assert.match(resDate, /26.*Jan.*2026/);
    });

    it('returns fallback string for null, undefined, and empty inputs', () => {
      assert.equal(formatDate(null), 'N/A');
      assert.equal(formatDate(undefined), 'N/A');
      assert.equal(formatDate(''), 'N/A');
      assert.equal(formatDate('invalid-string-date'), 'N/A');
      assert.equal(formatDate(null, 'No Date Provided'), 'No Date Provided');
    });
  });

  describe('formatDateTime Helper', () => {
    it('formats date and time accurately', () => {
      const result = formatDateTime('2026-11-03T09:30:00Z');
      assert.match(result, /03.*Nov.*2026/);
      assert.match(result, /:/); // contains time separator
    });

    it('safely handles invalid date input', () => {
      assert.equal(formatDateTime(null), 'N/A');
      assert.equal(formatDateTime(undefined, '—'), '—');
      assert.equal(formatDateTime('corrupt-date'), 'N/A');
    });
  });

  describe('formatRelativeTime Helper', () => {
    it('returns "just now" for dates within 45 seconds', () => {
      const now = Date.now();
      assert.equal(formatRelativeTime(now - 10000), 'just now');
      assert.equal(formatRelativeTime(now), 'just now');
    });

    it('returns relative minutes for events within the hour', () => {
      const now = Date.now();
      const fiveMinutesAgo = now - (5 * 60 * 1000);
      assert.equal(formatRelativeTime(fiveMinutesAgo), '5 minutes ago');

      const oneMinuteAgo = now - (65 * 1000);
      assert.equal(formatRelativeTime(oneMinuteAgo), '1 minute ago');
    });

    it('returns relative hours for events within 24 hours', () => {
      const now = Date.now();
      const threeHoursAgo = now - (3 * 3600 * 1000);
      assert.equal(formatRelativeTime(threeHoursAgo), '3 hours ago');

      const oneHourAgo = now - (3700 * 1000);
      assert.equal(formatRelativeTime(oneHourAgo), '1 hour ago');
    });

    it('returns "yesterday" or relative days for events past 24 hours', () => {
      const now = Date.now();
      const yesterday = now - (26 * 3600 * 1000);
      assert.equal(formatRelativeTime(yesterday), 'yesterday');

      const fourDaysAgo = now - (4 * 24 * 3600 * 1000);
      assert.equal(formatRelativeTime(fourDaysAgo), '4 days ago');
    });

    it('handles future timestamps gracefully', () => {
      const now = Date.now();
      const inTenMinutes = now + (10 * 60 * 1000);
      assert.equal(formatRelativeTime(inTenMinutes), 'in 10m');
    });

    it('returns fallback for invalid relative time inputs', () => {
      assert.equal(formatRelativeTime(null), 'N/A');
      assert.equal(formatRelativeTime('not-a-valid-date', 'Unknown'), 'Unknown');
    });
  });
});

