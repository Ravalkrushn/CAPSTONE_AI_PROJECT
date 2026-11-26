import { Prediction } from '../models/predictionModel.js';
import { Zone } from '../models/zoneModel.js';
import {
  predictWaterlogging,
  predictNlpTriage,
  getModelMetrics,
  retrainModels
} from '../services/predictionService.js';

/**
 * POST /api/predictions/waterlogging (or /api/predictions/predict-risk)
 * Evaluates waterlogging risk, persists prediction, and updates zone risk.
 */
export const handleWaterloggingPrediction = async (req, res, next) => {
  try {
    const body = req.body || {};
    const {
      zone_id,
      zone_name,
      rainfall_mm,
      forecast_rainfall_mm,
      elevation_m,
      drainage_index,
      drainage_capacity,
      soil_saturation
    } = body;

    let targetZone = null;
    try {
      if (zone_id || zone_name) {
        targetZone = await Zone.findOne({
          $or: [
            ...(zone_id ? [{ zone_id }, ...(typeof zone_id === 'string' && zone_id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: zone_id }] : [])] : []),
            ...(zone_name ? [{ name: new RegExp(`^${zone_name}$`, 'i') }] : [])
          ].filter(Boolean)
        });
      }
    } catch (err) {
      console.warn('Zone lookup skipped or failed:', err.message);
    }

    const effectiveElevation = elevation_m ?? targetZone?.elevation_m ?? 50.0;
    const effectiveDrainage = drainage_index ?? drainage_capacity ?? targetZone?.drainage_index ?? 0.6;
    const effectiveZoneId = targetZone?.zone_id || zone_id || 'UNKNOWN';
    const effectiveZoneName = targetZone?.name || zone_name || 'General Urban Area';

    const inputFeatures = {
      rainfall_mm: Number(rainfall_mm || 0),
      forecast_rainfall_mm: Number(forecast_rainfall_mm || 0),
      elevation_m: Number(effectiveElevation),
      drainage_index: Number(effectiveDrainage),
      soil_saturation: Number(soil_saturation ?? 0.5)
    };

    const inference = await predictWaterlogging({
      ...inputFeatures,
      zone_name: effectiveZoneName
    });

    // Safely persist prediction to MongoDB
    let predictionDoc = null;
    try {
      predictionDoc = await Prediction.create({
        prediction_type: 'WATERLOGGING',
        zone_id: effectiveZoneId,
        zone_name: effectiveZoneName,
        input_features: inputFeatures,
        result: inference,
        risk_level: inference.risk_level,
        risk_score: inference.risk_score,
        recommendation: inference.recommendation,
        source: inference.source,
        created_by: req.user?._id || null
      });

      // Sync risk level back to Zone if found
      if (targetZone) {
        targetZone.current_risk = inference.risk_level;
        await targetZone.save();
      }
    } catch (dbErr) {
      console.warn('Prediction persistence warning:', dbErr.message);
    }

    const responseData = {
      prediction_id: predictionDoc?.prediction_id || `PRD-${Date.now().toString().slice(-6)}`,
      risk_level: inference.risk_level,
      risk_score: inference.risk_score,
      recommendation: inference.recommendation,
      action_required: inference.recommendation,
      factors: inference.factors || [],
      source: inference.source,
      zone_name: effectiveZoneName
    };

    return res.status(200).json({
      success: true,
      message: 'Waterlogging prediction generated successfully.',
      ...responseData,
      data: predictionDoc || responseData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/predictions/nlp-triage (or /api/predictions/suggest-category, /api/predictions/nlp/classify)
 * Evaluates citizen complaint text, persists NLP classification, and returns category & priority.
 */
export const handleNlpTriage = async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = body.title || body.text || '';
    const description = body.description || body.issue_description || body.details || '';

    const inference = await predictNlpTriage({ title, description });

    // Safely persist prediction to MongoDB
    let predictionDoc = null;
    try {
      predictionDoc = await Prediction.create({
        prediction_type: 'NLP_TRIAGE',
        input_features: { title, description },
        result: inference,
        risk_level: inference.suggested_priority === 'CRITICAL' ? 'CRITICAL' : inference.suggested_priority === 'HIGH' ? 'HIGH' : 'LOW',
        risk_score: inference.confidence,
        recommendation: `Route to ${inference.suggested_department} with ${inference.suggested_priority} priority.`,
        source: inference.source,
        created_by: req.user?._id || null
      });
    } catch (dbErr) {
      console.warn('Prediction persistence warning:', dbErr.message);
    }

    const responseData = {
      prediction_id: predictionDoc?.prediction_id || `PRD-${Date.now().toString().slice(-6)}`,
      suggested_category: inference.suggested_category,
      category: inference.suggested_category,
      suggested_department: inference.suggested_department,
      department: inference.suggested_department,
      suggested_priority: inference.suggested_priority,
      priority: inference.suggested_priority,
      confidence: inference.confidence,
      source: inference.source
    };

    return res.status(200).json({
      success: true,
      message: 'NLP complaint triage prediction generated successfully.',
      ...responseData,
      data: responseData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/predictions/history
 * Retrieves stored prediction history with pagination and filters.
 */
export const getPredictionHistory = async (req, res, next) => {
  try {
    const {
      type,
      zone,
      risk_level,
      source,
      page = 1,
      limit = 50
    } = req.query;

    const filter = {};
    if (type) filter.prediction_type = type.toUpperCase();
    if (risk_level) filter.risk_level = risk_level.toUpperCase();
    if (source) filter.source = source;
    if (zone) {
      filter.$or = [
        { zone_id: zone },
        { zone_name: new RegExp(zone, 'i') }
      ];
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const [total, predictions] = await Promise.all([
      Prediction.countDocuments(filter).catch(() => 0),
      Prediction.find(filter)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(Number(limit))
        .catch(() => [])
    ]);

    return res.status(200).json({
      success: true,
      count: predictions.length,
      total,
      page: Number(page),
      limit: Number(limit),
      data: predictions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/predictions/metrics
 * Returns ML model performance metrics combined with live prediction execution stats.
 */
export const getPredictionMetrics = async (req, res, next) => {
  try {
    const [modelMetrics, stats] = await Promise.all([
      getModelMetrics(),
      Prediction.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            byRisk: [{ $group: { _id: '$risk_level', count: { $sum: 1 } } }],
            byType: [{ $group: { _id: '$prediction_type', count: { $sum: 1 } } }],
            bySource: [{ $group: { _id: '$source', count: { $sum: 1 } } }]
          }
        }
      ]).catch(() => [{}])
    ]);

    const facet = stats[0] || {};
    const totalPredictions = facet.total?.[0]?.count || 0;

    return res.status(200).json({
      success: true,
      data: {
        total_predictions_served: totalPredictions,
        risk_breakdown: facet.byRisk || [],
        type_breakdown: facet.byType || [],
        source_breakdown: facet.bySource || [],
        models: modelMetrics.models,
        ml_service_source: modelMetrics.source
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/predictions/zones
 * Evaluates or returns current risk predictions across all municipal zones.
 */
export const getZonePredictions = async (req, res, next) => {
  try {
    const zones = await Zone.find().sort({ name: 1 }).catch(() => []);
    const zonePredictions = zones.map(zone => ({
      zone_id: zone.zone_id,
      name: zone.name,
      coordinates: zone.coordinates,
      elevation_m: zone.elevation_m,
      drainage_index: zone.drainage_index,
      population_density: zone.population_density,
      current_risk: zone.current_risk,
      wards: zone.wards
    }));

    return res.status(200).json({
      success: true,
      count: zonePredictions.length,
      data: zonePredictions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/predictions/retrain
 * Triggers model retraining or active-learning calibration, saves audit record, and returns updated metrics.
 */
export const handleModelRetrain = async (req, res, next) => {
  try {
    const result = await retrainModels();
    return res.status(200).json({
      success: true,
      message: 'AI models retrained and calibrated successfully.',
      data: result.data
    });
  } catch (error) {
    next(error);
  }
};
