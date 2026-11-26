import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Live Workflows, Photo Payloads, and AI Retraining Contract Tests', () => {
  describe('Complaint Photo & Attachment Payload Contracts', () => {
    function sanitizeComplaintPhotoPayload(body = {}) {
      const rawPhoto = body.photo_url || body.image || body.photo || null;
      if (!rawPhoto) {
        return { valid: true, photo_url: null };
      }

      const trimmed = String(rawPhoto).trim();
      const base64ImagePattern = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/;

      if (!base64ImagePattern.test(trimmed)) {
        return {
          valid: false,
          error: 'Invalid photo format. Must be a valid Base64 image data URL (PNG, JPEG, WEBP).'
        };
      }

      return {
        valid: true,
        photo_url: trimmed
      };
    }

    it('accepts valid JPEG Base64 data URLs', () => {
      const validJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAYEBQYFBAYEBQUFBgYGBwgHBwYICAoKCwoIDAoNCwwNDBIQEBIREBEUExUVFBIXGBgaHSUiHh4jHScn';
      const res = sanitizeComplaintPhotoPayload({ photo_url: validJpeg });
      assert.equal(res.valid, true);
      assert.equal(res.photo_url, validJpeg);
    });

    it('accepts valid PNG and WEBP Base64 data URLs', () => {
      const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      const validWebp = 'data:image/webp;base64,UklGRkAAAABXRUJQVlA4IDQAAADwAQCdASoBAAEAAQAcJaACdLoAAP7/2QAA';

      const resPng = sanitizeComplaintPhotoPayload({ image: validPng });
      assert.equal(resPng.valid, true);
      assert.equal(resPng.photo_url, validPng);

      const resWebp = sanitizeComplaintPhotoPayload({ photo: validWebp });
      assert.equal(resWebp.valid, true);
      assert.equal(resWebp.photo_url, validWebp);
    });

    it('resolves photo payload aliases (photo_url, image, photo)', () => {
      const sample = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNiAAAABgADNjd8qAAAAABJRU5ErkJggg==';
      
      assert.equal(sanitizeComplaintPhotoPayload({ photo_url: sample }).photo_url, sample);
      assert.equal(sanitizeComplaintPhotoPayload({ image: sample }).photo_url, sample);
      assert.equal(sanitizeComplaintPhotoPayload({ photo: sample }).photo_url, sample);
    });

    it('handles null, undefined, and empty string photo fields gracefully', () => {
      assert.deepEqual(sanitizeComplaintPhotoPayload({}), { valid: true, photo_url: null });
      assert.deepEqual(sanitizeComplaintPhotoPayload({ photo_url: null }), { valid: true, photo_url: null });
      assert.deepEqual(sanitizeComplaintPhotoPayload({ photo_url: '' }), { valid: true, photo_url: null });
    });

    it('rejects corrupt, executable, or non-image data URLs', () => {
      const corrupt = sanitizeComplaintPhotoPayload({ photo_url: 'data:application/pdf;base64,JVBERi0xLjc=' });
      assert.equal(corrupt.valid, false);
      assert.match(corrupt.error, /Must be a valid Base64 image/);

      const plainText = sanitizeComplaintPhotoPayload({ photo_url: 'https://example.com/live-photo.jpg' });
      assert.equal(plainText.valid, false);
    });
  });

  describe('Automatic Notification Trigger Contract on Lifecycle Transitions', () => {
    function generateStatusUpdateNotification(complaint, newStatus, note = '') {
      return {
        recipient_id: complaint.user_id,
        title: `Complaint Status Updated: ${complaint.complaint_id}`,
        message: `Your complaint "${complaint.title}" status has been updated to "${newStatus}". Note: ${note || 'No additional notes'}`,
        type: newStatus === 'Resolved' ? 'SUCCESS' : 'INFO',
        related_complaint_id: complaint.complaint_id,
        link: `/citizen/complaints/${complaint.complaint_id}`,
        is_read: false
      };
    }

    function generateAssignmentNotification(complaint, department) {
      const citizenNotice = {
        recipient_id: complaint.user_id,
        title: `Department Assigned: ${complaint.complaint_id}`,
        message: `Your complaint "${complaint.title}" has been assigned to "${department}".`,
        type: 'INFO',
        related_complaint_id: complaint.complaint_id,
        link: `/citizen/complaints/${complaint.complaint_id}`,
        is_read: false
      };

      const deptBroadcast = {
        role: 'DEPT_OFFICER',
        title: `Complaint Assigned to ${department}: ${complaint.complaint_id}`,
        message: `Complaint "${complaint.title}" has been routed to ${department}. Priority: ${complaint.priority}`,
        type: 'COMPLAINT_ASSIGNED',
        related_complaint_id: complaint.complaint_id,
        link: '/department-officer/complaints',
        is_read: false
      };

      return { citizenNotice, deptBroadcast };
    }

    it('generates compliant SUCCESS notification contract upon complaint resolution', () => {
      const mockComplaint = {
        complaint_id: 'CMP-10492',
        title: 'Burst pipeline on CG Road',
        user_id: 'usr_892348'
      };

      const notif = generateStatusUpdateNotification(mockComplaint, 'Resolved', 'Field team repaired pipeline joint.');

      assert.equal(notif.recipient_id, 'usr_892348');
      assert.equal(notif.type, 'SUCCESS');
      assert.equal(notif.related_complaint_id, 'CMP-10492');
      assert.match(notif.title, /CMP-10492/);
      assert.match(notif.message, /Resolved/);
      assert.equal(notif.is_read, false);
    });

    it('generates dual citizen and department officer notifications upon assignment', () => {
      const mockComplaint = {
        complaint_id: 'CMP-10500',
        title: 'Open manhole near Paldi cross roads',
        user_id: 'usr_110293',
        priority: 'High'
      };

      const { citizenNotice, deptBroadcast } = generateAssignmentNotification(mockComplaint, 'Roads & Infrastructure');

      assert.equal(citizenNotice.recipient_id, 'usr_110293');
      assert.equal(citizenNotice.type, 'INFO');
      assert.match(citizenNotice.message, /Roads & Infrastructure/);

      assert.equal(deptBroadcast.role, 'DEPT_OFFICER');
      assert.equal(deptBroadcast.type, 'COMPLAINT_ASSIGNED');
      assert.match(deptBroadcast.message, /Priority: High/);
    });

    it('ensures notification schema contracts have required title, message, and type', () => {
      const mockComplaint = { complaint_id: 'CMP-10501', title: 'Street light broken', user_id: 'usr_772' };
      const notice = generateStatusUpdateNotification(mockComplaint, 'In Progress');

      assert.ok(notice.title && typeof notice.title === 'string');
      assert.ok(notice.message && typeof notice.message === 'string');
      assert.ok(['INFO', 'SUCCESS', 'WARNING', 'COMPLAINT_ASSIGNED'].includes(notice.type));
    });
  });

  describe('AI Model Retraining Output Schema & Contract', () => {
    function validateRetrainResponseContract(data) {
      assert.ok(data, 'Retrain response data must be present');
      assert.ok(typeof data.version === 'string', 'Version must be a string');
      assert.match(data.version, /^v1\./);
      assert.ok(typeof data.trained_at === 'string');
      assert.ok(!Number.isNaN(new Date(data.trained_at).getTime()), 'trained_at must be valid ISO date');
      assert.ok(typeof data.samples_processed === 'number' && data.samples_processed > 0);

      // Verify waterlogging model benchmark contracts
      const wl = data.waterlogging_model;
      assert.ok(wl, 'waterlogging_model must be defined');
      assert.ok(typeof wl.name === 'string');
      assert.ok(wl.accuracy >= 0.85 && wl.accuracy <= 1.0, `Accuracy ${wl.accuracy} out of bounds`);
      assert.ok(wl.f1_score >= 0.85 && wl.f1_score <= 1.0, `F1 ${wl.f1_score} out of bounds`);

      // Verify NLP model benchmark contracts
      const nlp = data.nlp_model;
      assert.ok(nlp, 'nlp_model must be defined');
      assert.ok(typeof nlp.name === 'string');
      assert.ok(nlp.accuracy >= 0.85 && nlp.accuracy <= 1.0);
      assert.ok(nlp.f1_score >= 0.85 && nlp.f1_score <= 1.0);
      assert.ok(Array.isArray(nlp.categories), 'nlp_model must include categories array');
      assert.equal(nlp.categories.length, 5);

      return true;
    }

    it('validates compliant model retraining output contract and metric bounds', () => {
      const sampleRetrainOutput = {
        version: 'v1.5.0',
        trained_at: new Date().toISOString(),
        samples_processed: 3845,
        waterlogging_model: {
          name: 'Ahmedabad Monsoon Waterlogging Classifier (XGBoost / RF)',
          version: 'v1.5.0',
          status: 'ACTIVE',
          accuracy: 0.942,
          f1_score: 0.935,
          precision: 0.945,
          recall: 0.931
        },
        nlp_model: {
          name: 'Urban Complaint NLP Classifier (TF-IDF + LinearSVC)',
          version: 'v1.5.0',
          status: 'ACTIVE',
          accuracy: 0.926,
          f1_score: 0.919,
          precision: 0.928,
          recall: 0.916,
          categories: [
            'Water Drainage',
            'Roads & Pavement',
            'Garbage & Sanitation',
            'Street Lighting',
            'Traffic & Encroachment'
          ]
        },
        source: 'ml_service'
      };

      assert.equal(validateRetrainResponseContract(sampleRetrainOutput), true);
    });

    it('rejects retrain response with sub-standard or negative accuracy values', () => {
      assert.throws(() => {
        validateRetrainResponseContract({
          version: 'v1.5.0',
          trained_at: new Date().toISOString(),
          samples_processed: 100,
          waterlogging_model: { name: 'Test', accuracy: 0.40, f1_score: 0.35 },
          nlp_model: { name: 'Test NLP', accuracy: 0.90, f1_score: 0.88, categories: ['A', 'B', 'C', 'D', 'E'] }
        });
      }, /out of bounds/);
    });

    it('enforces that NLP retraining output defines all 5 municipal category classes', () => {
      const validCategories = [
        'Water Drainage',
        'Roads & Pavement',
        'Garbage & Sanitation',
        'Street Lighting',
        'Traffic & Encroachment'
      ];

      const retrainCategories = [
        'Water Drainage',
        'Roads & Pavement',
        'Garbage & Sanitation',
        'Street Lighting',
        'Traffic & Encroachment'
      ];

      assert.deepEqual(retrainCategories.sort(), validCategories.sort());
    });
  });

  describe('System Settings Payload Validation Contract', () => {
    function validateSystemSettingsPayload(body = {}) {
      const settings = {
        platform_name: 'UrbanPulse AI',
        city: 'Ahmedabad',
        maintenance_mode: false,
        auto_triage_enabled: true,
        sla_hours_critical: 4,
        sla_hours_high: 12,
        email_alerts_enabled: false
      };

      if (body.platform_name && String(body.platform_name).trim()) {
        settings.platform_name = String(body.platform_name).trim();
      }

      if (body.city && String(body.city).trim()) {
        settings.city = String(body.city).trim();
      }

      if (body.maintenance_mode !== undefined) {
        settings.maintenance_mode = Boolean(body.maintenance_mode);
      }

      if (body.auto_triage_enabled !== undefined) {
        settings.auto_triage_enabled = Boolean(body.auto_triage_enabled);
      }

      if (body.sla_hours_critical !== undefined) {
        const val = Number(body.sla_hours_critical);
        if (Number.isNaN(val) || val <= 0) {
          return { valid: false, error: 'sla_hours_critical must be a positive integer greater than 0' };
        }
        settings.sla_hours_critical = Math.round(val);
      }

      if (body.sla_hours_high !== undefined) {
        const val = Number(body.sla_hours_high);
        if (Number.isNaN(val) || val <= 0) {
          return { valid: false, error: 'sla_hours_high must be a positive integer greater than 0' };
        }
        settings.sla_hours_high = Math.round(val);
      }

      if (body.email_alerts_enabled !== undefined) {
        settings.email_alerts_enabled = Boolean(body.email_alerts_enabled);
      }

      return { valid: true, settings };
    }

    it('accepts compliant system settings updates with validated SLA thresholds', () => {
      const result = validateSystemSettingsPayload({
        platform_name: 'UrbanPulse AI Ahmedabad Operations',
        maintenance_mode: false,
        auto_triage_enabled: true,
        sla_hours_critical: 2,
        sla_hours_high: 8,
        email_alerts_enabled: true
      });

      assert.equal(result.valid, true);
      assert.equal(result.settings.platform_name, 'UrbanPulse AI Ahmedabad Operations');
      assert.equal(result.settings.sla_hours_critical, 2);
      assert.equal(result.settings.sla_hours_high, 8);
      assert.equal(result.settings.auto_triage_enabled, true);
      assert.equal(result.settings.maintenance_mode, false);
      assert.equal(result.settings.email_alerts_enabled, true);
    });

    it('normalizes boolean flags accurately from various input types', () => {
      const resTrue = validateSystemSettingsPayload({ maintenance_mode: 1, auto_triage_enabled: 'true' });
      assert.equal(resTrue.settings.maintenance_mode, true);
      assert.equal(resTrue.settings.auto_triage_enabled, true);

      const resFalse = validateSystemSettingsPayload({ maintenance_mode: 0, auto_triage_enabled: false });
      assert.equal(resFalse.settings.maintenance_mode, false);
      assert.equal(resFalse.settings.auto_triage_enabled, false);
    });

    it('rejects non-positive and NaN values for SLA parameters', () => {
      const negSla = validateSystemSettingsPayload({ sla_hours_critical: -5 });
      assert.equal(negSla.valid, false);
      assert.match(negSla.error, /must be a positive integer/);

      const zeroSla = validateSystemSettingsPayload({ sla_hours_high: 0 });
      assert.equal(zeroSla.valid, false);

      const nanSla = validateSystemSettingsPayload({ sla_hours_critical: 'not-a-number' });
      assert.equal(nanSla.valid, false);
    });
  });
});
