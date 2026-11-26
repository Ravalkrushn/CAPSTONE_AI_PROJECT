import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWaterloggingFallback,
  computeNlpTriageFallback,
  getModelMetrics
} from '../services/predictionService.js';

describe('Prediction Heuristic Calculations & API Contract Validation', () => {
  describe('Waterlogging Risk Mathematical Heuristic', () => {
    it('calculates LOW risk level when rainfall is minimal and elevation is elevated', () => {
      const result = computeWaterloggingFallback({
        rainfall_mm: 5,
        forecast_rainfall_mm: 0,
        elevation_m: 63,
        drainage_capacity: 0.9,
        soil_saturation: 0.1
      });

      assert.equal(result.risk_level, 'LOW');
      assert.ok(result.risk_score < 0.25, `Expected score < 0.25, got ${result.risk_score}`);
      assert.equal(result.source, 'heuristic_fallback');
      assert.ok(typeof result.recommendation === 'string' && result.recommendation.length > 0);
      assert.equal(result.recommendation, result.action_required);
    });

    it('calculates MEDIUM risk level under moderate conditions', () => {
      const result = computeWaterloggingFallback({
        rainfall_mm: 35,
        forecast_rainfall_mm: 20,
        elevation_m: 52,
        drainage_capacity: 0.6,
        soil_saturation: 0.5
      });

      assert.equal(result.risk_level, 'MEDIUM');
      assert.ok(result.risk_score >= 0.25 && result.risk_score < 0.50, `Expected medium score, got ${result.risk_score}`);
      assert.match(result.recommendation, /monitor/i);
    });

    it('calculates HIGH risk level under heavy rainfall in low-lying area', () => {
      const result = computeWaterloggingFallback({
        rainfall_mm: 55,
        forecast_rainfall_mm: 15,
        elevation_m: 48,
        drainage_capacity: 0.5,
        soil_saturation: 0.5
      });

      assert.equal(result.risk_level, 'HIGH');
      assert.ok(result.risk_score >= 0.50 && result.risk_score < 0.75, `Expected high score, got ${result.risk_score}`);
      assert.match(result.recommendation, /deploy/i);
    });

    it('calculates CRITICAL risk level during torrential downpour with saturated soil and poor drainage', () => {
      const result = computeWaterloggingFallback({
        rainfall_mm: 150,
        forecast_rainfall_mm: 80,
        elevation_m: 40,
        drainage_capacity: 0.1,
        soil_saturation: 0.95
      });

      assert.equal(result.risk_level, 'CRITICAL');
      assert.ok(result.risk_score >= 0.75, `Expected critical score >= 0.75, got ${result.risk_score}`);
      assert.match(result.recommendation, /emergency|suction pumps|alert/i);
    });

    it('handles alternative parameter aliases seamlessly', () => {
      const withStandard = computeWaterloggingFallback({
        rainfall_mm: 40,
        forecast_rainfall_mm: 10,
        elevation_m: 50,
        drainage_index: 0.5,
        soil_saturation: 0.4
      });

      const withAliases = computeWaterloggingFallback({
        rainfall: 40,
        forecast_rainfall: 10,
        elevation: 50,
        drainage_capacity: 0.5,
        soil_saturation: 0.4
      });

      assert.equal(withStandard.risk_score, withAliases.risk_score);
      assert.equal(withStandard.risk_level, withAliases.risk_level);
    });

    it('clamps boundary parameters safely (extremes and negatives)', () => {
      const extremeResult = computeWaterloggingFallback({
        rainfall_mm: 9999,
        forecast_rainfall_mm: 5000,
        elevation_m: -100, // below Ahmedabad base
        drainage_capacity: -5,
        soil_saturation: 10
      });

      assert.ok(extremeResult.risk_score <= 1.0, 'Risk score must be clamped <= 1.0');
      assert.ok(extremeResult.risk_score >= 0.0, 'Risk score must be >= 0.0');
      assert.equal(extremeResult.risk_level, 'CRITICAL');

      const negativeResult = computeWaterloggingFallback({
        rainfall_mm: -50,
        forecast_rainfall_mm: -20,
        elevation_m: 200, // above Ahmedabad plateau
        drainage_capacity: 2.0,
        soil_saturation: -1
      });

      assert.ok(negativeResult.risk_score >= 0.0, 'Risk score must not be negative');
      assert.equal(negativeResult.risk_level, 'LOW');
    });

    it('satisfies factors schema contract with 4 named metrics', () => {
      const result = computeWaterloggingFallback({ rainfall_mm: 50 });
      assert.ok(Array.isArray(result.factors));
      assert.equal(result.factors.length, 4);

      const factorNames = result.factors.map(f => f.name).sort();
      assert.deepEqual(factorNames, [
        'Drainage Capacity',
        'Elevation Vulnerability',
        'Rainfall Intensity',
        'Soil Saturation'
      ]);

      for (const factor of result.factors) {
        assert.ok(typeof factor.name === 'string');
        assert.ok(typeof factor.impact === 'string');
        assert.ok(typeof factor.score === 'number');
        assert.ok(!Number.isNaN(factor.score));
      }
    });
  });

  describe('Citizen Complaint NLP Triage Heuristic', () => {
    it('accurately categorizes Water Drainage issues with high urgency', () => {
      const result = computeNlpTriageFallback({
        title: 'Severe waterlogging near underground metro station',
        description: 'Heavy rainfall has caused stormwater drains and gutters to overflow completely. Paani bharaav everywhere.'
      });

      assert.equal(result.suggested_category, 'Water Drainage');
      assert.equal(result.suggested_department, 'WATER_SEWAGE');
      assert.ok(['HIGH', 'CRITICAL'].includes(result.suggested_priority));
      assert.ok(result.confidence >= 0.72 && result.confidence <= 0.96);
      assert.equal(result.source, 'heuristic_fallback');
    });

    it('accurately categorizes Roads & Pavement issues', () => {
      const result = computeNlpTriageFallback({
        title: 'Pothole on SG Highway',
        description: 'A large khada and damaged asphalt pavement has formed causing repair delays.'
      });

      assert.equal(result.suggested_category, 'Roads & Pavement');
      assert.equal(result.suggested_department, 'ROADS_INFRASTRUCTURE');
      assert.ok(['MEDIUM', 'HIGH'].includes(result.suggested_priority));
    });

    it('accurately categorizes Garbage & Sanitation issues', () => {
      const result = computeNlpTriageFallback({
        title: 'Overflowing garbage bin and open trash dump',
        description: 'Municipal kachra has not been collected for 4 days. Unbearable stench and debris on street.'
      });

      assert.equal(result.suggested_category, 'Garbage & Sanitation');
      assert.equal(result.suggested_department, 'SOLID_WASTE');
      assert.ok(result.confidence >= 0.72);
    });

    it('accurately categorizes Street Lighting issues', () => {
      const result = computeNlpTriageFallback({
        title: 'Defective streetlight pole near society gate',
        description: 'Complete darkness at night because the electric lamp wiring is damaged.'
      });

      assert.equal(result.suggested_category, 'Street Lighting');
      assert.equal(result.suggested_department, 'ELECTRICAL');
    });

    it('accurately categorizes Traffic & Encroachment issues', () => {
      const result = computeNlpTriageFallback({
        title: 'Illegal vendor parking encroachment',
        description: 'Hawkers have blocked the lane causing massive traffic jam and vehicle congestion.'
      });

      assert.equal(result.suggested_category, 'Traffic & Encroachment');
      assert.equal(result.suggested_department, 'TRAFFIC_OPS');
    });

    it('triggers CRITICAL priority on life-safety or hazard terms', () => {
      const result = computeNlpTriageFallback({
        title: 'Emergency: electric wire burst and sparked near flooded footpath',
        description: 'High risk of electrocution danger for pedestrians.'
      });

      assert.equal(result.suggested_priority, 'CRITICAL');
    });

    it('falls back to General / Municipal Services when no domain keywords match', () => {
      const result = computeNlpTriageFallback({
        title: 'Inquiry regarding ward office schedule',
        description: 'Please let me know the official working hours.'
      });

      assert.equal(result.suggested_category, 'General / Municipal Services');
      assert.equal(result.suggested_department, 'GENERAL_MAINTENANCE');
      assert.equal(result.suggested_priority, 'LOW');
      assert.equal(result.confidence, 0.72);
    });

    it('handles empty or missing inputs gracefully', () => {
      const result = computeNlpTriageFallback({});
      assert.equal(result.suggested_category, 'General / Municipal Services');
      assert.equal(result.suggested_priority, 'LOW');
      assert.ok(result.confidence >= 0.70);
    });
  });

  describe('Model Benchmark Metrics API Contract', () => {
    it('returns compliant model schema and performance statistics', async () => {
      const metrics = await getModelMetrics();

      assert.ok(metrics, 'Metrics object must be returned');
      assert.ok(metrics.models, 'Models object must exist');
      assert.ok(metrics.models.waterlogging_risk, 'Waterlogging model must be defined');
      assert.ok(metrics.models.nlp_triage, 'NLP triage model must be defined');

      // Verify waterlogging metrics
      const wl = metrics.models.waterlogging_risk;
      assert.ok(typeof wl.accuracy === 'number' && wl.accuracy > 0.85);
      assert.ok(typeof wl.f1_score === 'number' && wl.f1_score > 0.85);
      assert.ok(typeof wl.precision === 'number' && wl.precision > 0.85);
      assert.ok(typeof wl.recall === 'number' && wl.recall > 0.85);
      assert.ok(Array.isArray(wl.features) && wl.features.length >= 5);

      // Verify NLP triage metrics
      const nlp = metrics.models.nlp_triage;
      assert.ok(typeof nlp.accuracy === 'number' && nlp.accuracy > 0.85);
      assert.ok(typeof nlp.f1_score === 'number' && nlp.f1_score > 0.85);
      assert.ok(Array.isArray(nlp.categories) && nlp.categories.length === 5);
    });
  });
});
