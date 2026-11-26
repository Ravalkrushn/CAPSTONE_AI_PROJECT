import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateRegistration,
  validatePassword,
  emailPattern,
  mobilePattern
} from '../../backend/utils/validators.js';

/**
 * Pure frontend UI presentation helpers for status badges, risk coloring, and dates.
 */
export function formatDisplayDate(dateInput) {
  if (!dateInput) return 'N/A';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 'Invalid Date';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function getStatusBadgeDetails(status) {
  const normalized = String(status || '').toUpperCase();
  switch (normalized) {
    case 'PENDING':
      return { label: 'Pending Review', colorClass: 'badge-warning', variant: 'warning' };
    case 'IN_PROGRESS':
      return { label: 'In Progress', colorClass: 'badge-info', variant: 'info' };
    case 'RESOLVED':
      return { label: 'Resolved', colorClass: 'badge-success', variant: 'success' };
    case 'REJECTED':
      return { label: 'Rejected', colorClass: 'badge-danger', variant: 'danger' };
    default:
      return { label: 'Unknown', colorClass: 'badge-secondary', variant: 'neutral' };
  }
}

export function getRiskTierDetails(riskLevel) {
  const normalized = String(riskLevel || '').toUpperCase();
  switch (normalized) {
    case 'CRITICAL':
      return { level: 'CRITICAL', color: '#dc2626', bgClass: 'bg-red-500', alertRequired: true };
    case 'HIGH':
      return { level: 'HIGH', color: '#ea580c', bgClass: 'bg-orange-500', alertRequired: true };
    case 'MEDIUM':
      return { level: 'MEDIUM', color: '#eab308', bgClass: 'bg-yellow-500', alertRequired: false };
    case 'LOW':
      return { level: 'LOW', color: '#16a34a', bgClass: 'bg-green-500', alertRequired: false };
    default:
      return { level: 'UNKNOWN', color: '#6b7280', bgClass: 'bg-gray-500', alertRequired: false };
  }
}

describe('Frontend Utility Helpers & Form Validation Tests', () => {
  describe('Form Validation: validateRegistration', () => {
    const validBody = {
      fullName: 'Aarav Patel',
      email: 'aarav.patel@example.com',
      mobile: '9876543210',
      password: 'StrongPassword1',
      confirmPassword: 'StrongPassword1',
      acceptTerms: true
    };

    it('returns 0 errors for completely valid registration payload', () => {
      const errors = validateRegistration(validBody);
      assert.deepEqual(errors, {});
    });

    it('rejects invalid names (symbols, numbers, or empty)', () => {
      const errEmpty = validateRegistration({ ...validBody, fullName: '' });
      assert.ok(errEmpty.fullName);

      const errNumbers = validateRegistration({ ...validBody, fullName: 'User123' });
      assert.ok(errNumbers.fullName);
    });

    it('rejects invalid email formats', () => {
      const invalidEmails = ['plainaddress', '@missingusername.com', 'user@', 'user@domain', 'user@.com'];
      for (const email of invalidEmails) {
        const errors = validateRegistration({ ...validBody, email });
        assert.ok(errors.email, `Expected validation error for email: ${email}`);
      }
    });

    it('enforces 10-digit Indian mobile numbers starting with 6-9', () => {
      // Valid Indian numbers
      assert.ok(mobilePattern.test('9876543210'));
      assert.ok(mobilePattern.test('8123456789'));
      assert.ok(mobilePattern.test('7000000000'));
      assert.ok(mobilePattern.test('6999999999'));

      // Invalid numbers
      assert.ok(!mobilePattern.test('5123456789'), 'Should reject numbers starting with 5');
      assert.ok(!mobilePattern.test('987654321'), 'Should reject 9 digits');
      assert.ok(!mobilePattern.test('98765432100'), 'Should reject 11 digits');
      assert.ok(!mobilePattern.test('98765abcde'), 'Should reject alpha characters');

      const errors = validateRegistration({ ...validBody, mobile: '5555555555' });
      assert.ok(errors.mobile);
    });

    it('enforces password policy (min 8 chars, upper, lower, number)', () => {
      assert.equal(validatePassword('StrongPassword1'), true);
      assert.equal(validatePassword('short1A'), false); // 7 chars
      assert.equal(validatePassword('alllowercasewith1'), false); // no upper
      assert.equal(validatePassword('ALLUPPERCASEWITH1'), false); // no lower
      assert.equal(validatePassword('NoNumbersIncluded'), false); // no number
      assert.equal(validatePassword(null), false);
    });

    it('rejects password confirmation mismatch', () => {
      const errors = validateRegistration({
        ...validBody,
        confirmPassword: 'DifferentPassword1'
      });
      assert.ok(errors.confirmPassword);
    });

    it('requires terms acceptance', () => {
      const errors = validateRegistration({
        ...validBody,
        acceptTerms: false
      });
      assert.ok(errors.acceptTerms);
    });
  });

  describe('UI Presentation Helpers: Date & Badge Mappings', () => {
    it('formats valid ISO dates into localized Indian format', () => {
      const formatted = formatDisplayDate('2026-10-28T10:00:00Z');
      assert.match(formatted, /28.*2026/);
    });

    it('handles empty and invalid date strings gracefully', () => {
      assert.equal(formatDisplayDate(null), 'N/A');
      assert.equal(formatDisplayDate(''), 'N/A');
      assert.equal(formatDisplayDate('not-a-date'), 'Invalid Date');
    });

    it('correctly maps complaint status badges', () => {
      assert.equal(getStatusBadgeDetails('PENDING').variant, 'warning');
      assert.equal(getStatusBadgeDetails('IN_PROGRESS').variant, 'info');
      assert.equal(getStatusBadgeDetails('RESOLVED').variant, 'success');
      assert.equal(getStatusBadgeDetails('REJECTED').variant, 'danger');
      assert.equal(getStatusBadgeDetails('UNKNOWN_STATUS').variant, 'neutral');
    });

    it('correctly maps risk tiers and emergency alerts', () => {
      const critical = getRiskTierDetails('CRITICAL');
      assert.equal(critical.alertRequired, true);
      assert.equal(critical.level, 'CRITICAL');

      const high = getRiskTierDetails('HIGH');
      assert.equal(high.alertRequired, true);

      const medium = getRiskTierDetails('MEDIUM');
      assert.equal(medium.alertRequired, false);

      const low = getRiskTierDetails('LOW');
      assert.equal(low.alertRequired, false);

      const unknown = getRiskTierDetails(null);
      assert.equal(unknown.level, 'UNKNOWN');
    });
  });
});
