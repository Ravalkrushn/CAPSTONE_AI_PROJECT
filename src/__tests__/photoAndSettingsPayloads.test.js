import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Pure frontend helpers for Base64 photo payloads, CSV audit generation,
 * and system settings state normalization.
 */

export function isValidBase64Image(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return false;
  const pattern = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/;
  return pattern.test(dataUrl.trim());
}

export function estimateBase64SizeBytes(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return 0;
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) return 0;
  const base64Data = dataUrl.slice(commaIndex + 1);
  return Math.floor((base64Data.length * 3) / 4);
}

export function formatBase64PhotoPayload(rawInput, maxSizeBytes = 5 * 1024 * 1024) {
  if (!rawInput) return { valid: true, photo_url: null };
  const trimmed = String(rawInput).trim();
  if (!trimmed) return { valid: true, photo_url: null };

  if (!isValidBase64Image(trimmed)) {
    return { valid: false, error: 'Invalid photo format. Please provide a PNG, JPEG, or WEBP image.' };
  }

  const size = estimateBase64SizeBytes(trimmed);
  if (size > maxSizeBytes) {
    return { valid: false, error: 'Image exceeds maximum allowable file size (5MB).' };
  }

  return { valid: true, photo_url: trimmed, size_bytes: size };
}

export function generateCsvAuditExport(columns = [], rows = []) {
  if (!Array.isArray(columns) || columns.length === 0) return '';

  function escapeCell(val) {
    if (val === null || val === undefined) return '""';
    const str = String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return `"${str}"`;
  }

  const headerRow = columns.map(c => escapeCell(c.label || c.key || c)).join(',');
  if (!Array.isArray(rows) || rows.length === 0) {
    return headerRow;
  }

  const dataRows = rows.map(row => {
    return columns.map(col => {
      const key = typeof col === 'object' ? col.key : col;
      return escapeCell(row[key]);
    }).join(',');
  });

  return [headerRow, ...dataRows].join('\n');
}

export function normalizeSystemSettings(input = {}) {
  const critSla = Number(input.sla_hours_critical ?? 4);
  const highSla = Number(input.sla_hours_high ?? 12);

  return {
    platform_name: String(input.platform_name || 'UrbanPulse AI').trim(),
    city: String(input.city || 'Ahmedabad').trim(),
    maintenance_mode: Boolean(input.maintenance_mode),
    auto_triage_enabled: input.auto_triage_enabled !== undefined ? Boolean(input.auto_triage_enabled) : true,
    sla_hours_critical: Number.isFinite(critSla) ? Math.max(1, Math.min(72, Math.round(critSla))) : 4,
    sla_hours_high: Number.isFinite(highSla) ? Math.max(1, Math.min(168, Math.round(highSla))) : 12,
    email_alerts_enabled: Boolean(input.email_alerts_enabled)
  };
}

describe('Frontend Photo Payloads, CSV Generation, and Settings Tests', () => {
  describe('Base64 Image Data URL Formatting & Validation', () => {
    it('validates supported image formats (PNG, JPEG, WEBP)', () => {
      assert.equal(isValidBase64Image('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='), true);
      assert.equal(isValidBase64Image('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAYEBQYFBAYEBQUFBgYGBwgHBwYICAoKCwoIDAoNCwwNDBIQEBIREBEUExUVFBIXGBgaHSUiHh4jHScn'), true);
      assert.equal(isValidBase64Image('data:image/webp;base64,UklGRkAAAABXRUJQVlA4IDQAAADwAQCdASoBAAEAAQAcJaACdLoAAP7/2QAA'), true);
    });

    it('rejects corrupt, missing, or non-image MIME types', () => {
      assert.equal(isValidBase64Image(''), false);
      assert.equal(isValidBase64Image(null), false);
      assert.equal(isValidBase64Image('data:text/plain;base64,SGVsbG8='), false);
      assert.equal(isValidBase64Image('data:application/pdf;base64,JVBERi0xLjc='), false);
      assert.equal(isValidBase64Image('https://cdn.example.com/photo.jpg'), false);
    });

    it('accurately calculates estimated payload size in bytes', () => {
      const sample = 'data:image/png;base64,AAAA'; // 4 base64 chars = 3 bytes
      const bytes = estimateBase64SizeBytes(sample);
      assert.equal(bytes, 3);
    });

    it('formats photo payload and flags oversized files', () => {
      const validImg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      const formatted = formatBase64PhotoPayload(validImg);
      assert.equal(formatted.valid, true);
      assert.equal(formatted.photo_url, validImg);
      assert.ok(formatted.size_bytes > 0);

      // Oversized test with small threshold (10 bytes)
      const oversized = formatBase64PhotoPayload(validImg, 10);
      assert.equal(oversized.valid, false);
      assert.match(oversized.error, /exceeds maximum allowable/);
    });

    it('handles empty and null inputs safely', () => {
      assert.deepEqual(formatBase64PhotoPayload(null), { valid: true, photo_url: null });
      assert.deepEqual(formatBase64PhotoPayload('   '), { valid: true, photo_url: null });
    });
  });

  describe('CSV Audit Export Generation', () => {
    it('generates compliant CSV headers and rows', () => {
      const columns = [
        { key: 'id', label: 'Complaint ID' },
        { key: 'category', label: 'Category' },
        { key: 'priority', label: 'Priority' }
      ];

      const rows = [
        { id: 'CMP-101', category: 'Water Drainage', priority: 'High' },
        { id: 'CMP-102', category: 'Roads & Pavement', priority: 'Medium' }
      ];

      const csv = generateCsvAuditExport(columns, rows);
      const lines = csv.split('\n');

      assert.equal(lines.length, 3);
      assert.equal(lines[0], '"Complaint ID","Category","Priority"');
      assert.equal(lines[1], '"CMP-101","Water Drainage","High"');
      assert.equal(lines[2], '"CMP-102","Roads & Pavement","Medium"');
    });

    it('escapes cells containing commas, double quotes, and line breaks', () => {
      const columns = [{ key: 'title', label: 'Title' }, { key: 'notes', label: 'Notes' }];
      const rows = [
        { title: 'Waterlogging, Maninagar', notes: 'Officer said "Urgent".\nRepaired.' }
      ];

      const csv = generateCsvAuditExport(columns, rows);
      assert.match(csv, /"Waterlogging, Maninagar"/);
      assert.match(csv, /"Officer said ""Urgent""\.\nRepaired\."/);
    });

    it('returns empty string or header-only when rows are empty', () => {
      assert.equal(generateCsvAuditExport([], []), '');

      const columns = [{ key: 'id', label: 'ID' }];
      const headerOnly = generateCsvAuditExport(columns, []);
      assert.equal(headerOnly, '"ID"');
    });
  });

  describe('System Settings State Normalization', () => {
    it('normalizes system settings with default and clamped values', () => {
      const normalized = normalizeSystemSettings({
        platform_name: '   UrbanPulse AI Smart City   ',
        city: ' Ahmedabad ',
        maintenance_mode: 1,
        auto_triage_enabled: 'yes',
        sla_hours_critical: 2.4,
        sla_hours_high: 16.8,
        email_alerts_enabled: true
      });

      assert.equal(normalized.platform_name, 'UrbanPulse AI Smart City');
      assert.equal(normalized.city, 'Ahmedabad');
      assert.equal(normalized.maintenance_mode, true);
      assert.equal(normalized.auto_triage_enabled, true);
      assert.equal(normalized.sla_hours_critical, 2);
      assert.equal(normalized.sla_hours_high, 17);
      assert.equal(normalized.email_alerts_enabled, true);
    });

    it('clamps out-of-bound SLA parameters within reasonable boundaries', () => {
      const clamped = normalizeSystemSettings({
        sla_hours_critical: -10, // Below min 1
        sla_hours_high: 1000 // Above max 168
      });

      assert.equal(clamped.sla_hours_critical, 1);
      assert.equal(clamped.sla_hours_high, 168);
    });

    it('provides resilient defaults when fields are omitted', () => {
      const defaults = normalizeSystemSettings({});
      assert.equal(defaults.platform_name, 'UrbanPulse AI');
      assert.equal(defaults.city, 'Ahmedabad');
      assert.equal(defaults.sla_hours_critical, 4);
      assert.equal(defaults.sla_hours_high, 12);
      assert.equal(defaults.maintenance_mode, false);
      assert.equal(defaults.auto_triage_enabled, true);
    });
  });
});

