import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Payload formatting and contract validation helpers matching frontend
 * service contracts for prediction operations.
 */
export function formatWaterloggingPayload(input = {}) {
  const zoneName = String(input.zone_name || input.zoneName || input.zone || '').trim();
  const rainfall = Number(input.rainfall_mm ?? input.rainfall ?? 0);
  const forecast = Number(input.forecast_rainfall_mm ?? input.forecast_rainfall ?? 0);
  const elevation = Number(input.elevation_m ?? input.elevation ?? 50.0);
  const drainage = Number(input.drainage_capacity ?? input.drainage_index ?? input.drainage ?? 0.6);
  const soil = Number(input.soil_saturation ?? input.soil ?? 0.5);

  return {
    zone_name: zoneName || 'General Urban Area',
    rainfall_mm: Number.isFinite(rainfall) ? Math.max(0, rainfall) : 0,
    forecast_rainfall_mm: Number.isFinite(forecast) ? Math.max(0, forecast) : 0,
    elevation_m: Number.isFinite(elevation) ? Math.max(30, Math.min(80, elevation)) : 50.0,
    drainage_capacity: Number.isFinite(drainage) ? Math.max(0.05, Math.min(1.0, drainage)) : 0.6,
    soil_saturation: Number.isFinite(soil) ? Math.max(0.0, Math.min(1.0, soil)) : 0.5
  };
}

export function formatComplaintNlpPayload(input = {}) {
  const title = String(input.title || input.text || '').trim();
  const description = String(input.description || input.issue_description || input.details || '').trim();

  return {
    title,
    description,
    hasContent: Boolean(title.length > 0 || description.length > 0)
  };
}

export function formatHistoryQueryParams(params = {}) {
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(params.limit, 10) || 20));

  const query = { page, limit };
  if (params.zone && String(params.zone).trim()) query.zone = String(params.zone).trim();
  if (params.risk_level && String(params.risk_level).trim()) query.risk_level = String(params.risk_level).trim().toUpperCase();
  if (params.type && String(params.type).trim()) query.type = String(params.type).trim().toUpperCase();
  if (params.source && String(params.source).trim()) query.source = String(params.source).trim();

  return query;
}

export function validateWaterloggingContract(data) {
  assert.ok(data, 'Response data must be present');
  assert.ok(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(data.risk_level), `Invalid risk_level: ${data.risk_level}`);
  assert.ok(typeof data.risk_score === 'number' && data.risk_score >= 0 && data.risk_score <= 1, `Invalid risk_score: ${data.risk_score}`);
  assert.ok(typeof (data.recommendation || data.action_required) === 'string', 'Recommendation must be a string');
  if (data.factors) {
    assert.ok(Array.isArray(data.factors), 'Factors must be an array');
    for (const factor of data.factors) {
      assert.ok(typeof factor.name === 'string');
      assert.ok(typeof factor.impact === 'string');
    }
  }
  return true;
}

export function validateNlpContract(data) {
  assert.ok(data, 'NLP response data must be present');
  assert.ok(typeof data.suggested_category === 'string' && data.suggested_category.length > 0);
  assert.ok(typeof data.suggested_department === 'string' && data.suggested_department.length > 0);
  assert.ok(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(data.suggested_priority));
  assert.ok(typeof data.confidence === 'number' && data.confidence >= 0 && data.confidence <= 1);
  return true;
}

describe('Frontend Prediction Service Payload Formatting & Contracts', () => {
  describe('Waterlogging Payload Formatter', () => {
    it('coerces string representations into clean numbers', () => {
      const payload = formatWaterloggingPayload({
        zone_name: ' Maninagar South ',
        rainfall_mm: '68.5',
        forecast_rainfall_mm: '25.0',
        elevation_m: '48.2',
        drainage_capacity: '0.65',
        soil_saturation: '0.8'
      });

      assert.equal(payload.zone_name, 'Maninagar South');
      assert.equal(payload.rainfall_mm, 68.5);
      assert.equal(payload.forecast_rainfall_mm, 25.0);
      assert.equal(payload.elevation_m, 48.2);
      assert.equal(payload.drainage_capacity, 0.65);
      assert.equal(payload.soil_saturation, 0.8);
    });

    it('supplies resilient fallback defaults when fields are omitted', () => {
      const payload = formatWaterloggingPayload({});

      assert.equal(payload.zone_name, 'General Urban Area');
      assert.equal(payload.rainfall_mm, 0);
      assert.equal(payload.forecast_rainfall_mm, 0);
      assert.equal(payload.elevation_m, 50.0);
      assert.equal(payload.drainage_capacity, 0.6);
      assert.equal(payload.soil_saturation, 0.5);
    });

    it('clamps out-of-range physical values', () => {
      const payload = formatWaterloggingPayload({
        rainfall_mm: -10,
        elevation_m: 500, // exceeds max bound
        drainage_capacity: -1,
        soil_saturation: 5.5
      });

      assert.equal(payload.rainfall_mm, 0);
      assert.equal(payload.elevation_m, 80);
      assert.equal(payload.drainage_capacity, 0.05);
      assert.equal(payload.soil_saturation, 1.0);
    });

    it('correctly maps parameter aliases', () => {
      const payload = formatWaterloggingPayload({
        rainfall: 45,
        forecast_rainfall: 15,
        elevation: 55,
        drainage_index: 0.7,
        soil: 0.3
      });

      assert.equal(payload.rainfall_mm, 45);
      assert.equal(payload.forecast_rainfall_mm, 15);
      assert.equal(payload.elevation_m, 55);
      assert.equal(payload.drainage_capacity, 0.7);
      assert.equal(payload.soil_saturation, 0.3);
    });
  });

  describe('Complaint NLP Payload Formatter', () => {
    it('trims whitespace and aggregates text inputs', () => {
      const payload = formatComplaintNlpPayload({
        title: '   Water pipeline leakage on main road   ',
        description: '   Clean drinking water is being wasted continuously.   '
      });

      assert.equal(payload.title, 'Water pipeline leakage on main road');
      assert.equal(payload.description, 'Clean drinking water is being wasted continuously.');
      assert.equal(payload.hasContent, true);
    });

    it('detects empty complaints and sets hasContent to false', () => {
      const payload = formatComplaintNlpPayload({ title: '   ', description: '' });
      assert.equal(payload.title, '');
      assert.equal(payload.description, '');
      assert.equal(payload.hasContent, false);
    });
  });

  describe('History Query Parameter Formatter', () => {
    it('formats pagination and filter parameters cleanly', () => {
      const query = formatHistoryQueryParams({
        page: '3',
        limit: '25',
        zone: '  East Zone  ',
        risk_level: 'critical',
        type: 'waterlogging'
      });

      assert.deepEqual(query, {
        page: 3,
        limit: 25,
        zone: 'East Zone',
        risk_level: 'CRITICAL',
        type: 'WATERLOGGING'
      });
    });

    it('clamps pagination bounds to prevent invalid database queries', () => {
      const query = formatHistoryQueryParams({
        page: -5,
        limit: 500
      });

      assert.equal(query.page, 1);
      assert.equal(query.limit, 100);
    });
  });

  describe('API Response Contract Validation', () => {
    it('validates compliant waterlogging response payload', () => {
      const sampleResponse = {
        risk_level: 'HIGH',
        risk_score: 0.68,
        recommendation: 'Deploy mobile dewatering pumps to low-lying junctions.',
        action_required: 'Deploy mobile dewatering pumps to low-lying junctions.',
        factors: [
          { name: 'Rainfall Intensity', impact: 'High', score: 0.75 },
          { name: 'Elevation Vulnerability', impact: 'Moderate', score: 0.60 }
        ],
        source: 'heuristic_fallback'
      };

      assert.equal(validateWaterloggingContract(sampleResponse), true);
    });

    it('validates compliant NLP triage response payload', () => {
      const sampleResponse = {
        suggested_category: 'Water Drainage',
        suggested_department: 'WATER_SEWAGE',
        suggested_priority: 'HIGH',
        confidence: 0.88,
        source: 'heuristic_fallback'
      };

      assert.equal(validateNlpContract(sampleResponse), true);
    });

    it('throws assertion error when waterlogging response contains illegal risk level', () => {
      assert.throws(() => {
        validateWaterloggingContract({
          risk_level: 'UNRECOGNIZED_TIER',
          risk_score: 0.5,
          recommendation: 'Check system.'
        });
      }, /Invalid risk_level/);
    });
  });
});

