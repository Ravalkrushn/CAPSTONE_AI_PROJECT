import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildUrbanPulseEmail, sendEmail } from '../services/emailService.js';

describe('UrbanPulse AI Branded Email Service Suite', () => {
  it('renders branded HTML template with logo, header, referenceId, status badge, CTA, and footer', () => {
    const html = buildUrbanPulseEmail({
      title: 'Complaint Status Updated',
      referenceId: 'CMP-10005',
      status: 'Resolved',
      greeting: 'Dear Krushn Raval,',
      message: 'Your complaint has been resolved.',
      details: [
        { label: 'Department', value: 'Water Supply and Drainage' },
        { label: 'Officer Note', value: 'Dewatering pump deployed.' }
      ],
      ctaText: 'View Complaint',
      ctaUrl: 'http://localhost:5173/citizen/complaints'
    });

    assert.match(html, /UrbanPulse AI/);
    assert.match(html, /Complaint Status Updated/);
    assert.match(html, /CMP-10005/);
    assert.match(html, /Resolved/);
    assert.match(html, /Water Supply and Drainage/);
    assert.match(html, /View Complaint/);
    assert.match(html, /Ahmedabad Municipal Corporation/);
  });

  it('safely skips sending when SMTP is not configured without throwing', async () => {
    const res = await sendEmail({
      to: 'test@urbanpulse.ai',
      subject: 'Test',
      html: '<p>Hello</p>'
    });
    assert.equal(res.skipped, true);
  });
});
