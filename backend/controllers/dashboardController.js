import { Complaint } from '../models/complaintModel.js';
import { Alert } from '../models/alertModel.js';
import { Prediction } from '../models/predictionModel.js';
import { Zone } from '../models/zoneModel.js';
import { SystemSetting } from '../models/systemSettingModel.js';

/**
 * GET /api/dashboard/stats
 * Aggregates statistics across Complaint, Alert, Prediction, and Zone collections
 * utilizing MongoDB $facet aggregation pipelines.
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [complaintFacetRes, alertFacetRes, predictionFacetRes, zones] = await Promise.all([
      Complaint.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            byCategory: [
              { $group: { _id: '$category', count: { $sum: 1 } } },
              { $sort: { count: -1 } }
            ],
            byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
            byZone: [
              { $group: { _id: { $ifNull: ['$zone', 'Unassigned'] }, count: { $sum: 1 } } },
              { $sort: { count: -1 } }
            ],
            recent: [
              { $sort: { created_at: -1 } },
              { $limit: 6 },
              {
                $project: {
                  _id: 1,
                  complaint_id: 1,
                  title: 1,
                  category: 1,
                  priority: 1,
                  status: 1,
                  zone: 1,
                  created_at: 1
                }
              }
            ]
          }
        }
      ]),
      Alert.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            active: [
              { $match: { status: 'Active' } },
              { $count: 'count' }
            ],
            byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
            byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            recent: [
              { $sort: { published_at: -1 } },
              { $limit: 6 },
              {
                $project: {
                  _id: 1,
                  title: 1,
                  priority: 1,
                  status: 1,
                  zone: 1,
                  published_at: 1,
                  created_at: 1
                }
              }
            ]
          }
        }
      ]),
      Prediction.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            highRisk: [
              { $match: { risk_level: { $in: ['HIGH', 'CRITICAL'] } } },
              { $count: 'count' }
            ],
            byRiskLevel: [{ $group: { _id: '$risk_level', count: { $sum: 1 } } }],
            byType: [{ $group: { _id: '$prediction_type', count: { $sum: 1 } } }],
            recent: [
              { $sort: { created_at: -1 } },
              { $limit: 6 },
              {
                $project: {
                  _id: 1,
                  prediction_id: 1,
                  prediction_type: 1,
                  zone_name: 1,
                  risk_level: 1,
                  risk_score: 1,
                  source: 1,
                  created_at: 1
                }
              }
            ]
          }
        }
      ]),
      Zone.find().select('zone_id name current_risk elevation_m drainage_index coordinates').lean()
    ]);

    const complaintData = complaintFacetRes[0] || {};
    const alertData = alertFacetRes[0] || {};
    const predictionData = predictionFacetRes[0] || {};

    const totalComplaints = complaintData.total?.[0]?.count || 0;
    const complaintStatusMap = {
      Pending: 0,
      'In Progress': 0,
      Resolved: 0,
      Closed: 0
    };
    (complaintData.byStatus || []).forEach(item => {
      if (item._id && complaintStatusMap[item._id] !== undefined) {
        complaintStatusMap[item._id] = item.count;
      }
    });

    const totalAlerts = alertData.total?.[0]?.count || 0;
    const activeAlerts = alertData.active?.[0]?.count || 0;

    const totalPredictions = predictionData.total?.[0]?.count || 0;
    const highRiskPredictions = predictionData.highRisk?.[0]?.count || 0;

    const totalZones = zones.length;
    const highRiskZones = zones.filter(z => z.current_risk === 'HIGH' || z.current_risk === 'CRITICAL').length;

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalComplaints,
          pendingComplaints: complaintStatusMap.Pending,
          inProgressComplaints: complaintStatusMap['In Progress'],
          resolvedComplaints: complaintStatusMap.Resolved,
          closedComplaints: complaintStatusMap.Closed,
          totalAlerts,
          activeAlerts,
          totalPredictions,
          highRiskPredictions,
          totalZones,
          highRiskZones
        },
        complaints: {
          total: totalComplaints,
          byStatus: complaintStatusMap,
          byStatusList: complaintData.byStatus || [],
          byCategory: complaintData.byCategory || [],
          byPriority: complaintData.byPriority || [],
          byZone: complaintData.byZone || [],
          recent: complaintData.recent || []
        },
        alerts: {
          total: totalAlerts,
          active: activeAlerts,
          byPriority: alertData.byPriority || [],
          byStatus: alertData.byStatus || [],
          recent: alertData.recent || []
        },
        predictions: {
          total: totalPredictions,
          highRiskCount: highRiskPredictions,
          byRiskLevel: predictionData.byRiskLevel || [],
          byType: predictionData.byType || [],
          recent: predictionData.recent || []
        },
        zones: zones.map(z => ({
          zone_id: z.zone_id,
          name: z.name,
          current_risk: z.current_risk,
          elevation_m: z.elevation_m,
          drainage_index: z.drainage_index,
          coordinates: z.coordinates
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/settings
 * Retrieves platform system settings from MongoDB; auto-seeds defaults if not initialized.
 */
export const getSystemSettings = async (req, res, next) => {
  try {
    let settings = await SystemSetting.findOne().populate('updated_by', 'full_name email role');
    if (!settings) {
      settings = await SystemSetting.create({
        platform_name: 'UrbanPulse AI',
        city: 'Ahmedabad',
        maintenance_mode: false,
        auto_triage_enabled: true,
        sla_hours_critical: 4,
        sla_hours_high: 12,
        email_alerts_enabled: true
      });
    }

    return res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/dashboard/settings
 * Updates platform configuration (maintenance mode, SLAs, platform name, city, alerts).
 */
export const updateSystemSettings = async (req, res, next) => {
  try {
    const body = req.body || {};
    let settings = await SystemSetting.findOne();
    if (!settings) {
      settings = new SystemSetting({});
    }

    if (body.platform_name !== undefined || body.appName !== undefined) {
      const name = body.platform_name || body.appName || '';
      if (name.trim()) settings.platform_name = name.trim();
    }

    if (body.city !== undefined || body.defaultCity !== undefined) {
      const cityName = body.city || body.defaultCity || '';
      if (cityName.trim()) settings.city = cityName.trim();
    }

    if (body.maintenance_mode !== undefined || body.maintenanceBanner !== undefined) {
      settings.maintenance_mode = Boolean(body.maintenance_mode !== undefined ? body.maintenance_mode : body.maintenanceBanner);
    }

    if (body.auto_triage_enabled !== undefined) {
      settings.auto_triage_enabled = Boolean(body.auto_triage_enabled);
    }

    if (body.sla_hours_critical !== undefined) {
      const val = Number(body.sla_hours_critical);
      if (!isNaN(val) && val > 0) settings.sla_hours_critical = val;
    }

    if (body.sla_hours_high !== undefined) {
      const val = Number(body.sla_hours_high);
      if (!isNaN(val) && val > 0) settings.sla_hours_high = val;
    }

    if (body.email_alerts_enabled !== undefined) {
      settings.email_alerts_enabled = Boolean(body.email_alerts_enabled);
    }

    if (req.user?._id) {
      settings.updated_by = req.user._id;
    }

    await settings.save();

    const populatedSettings = await SystemSetting.findById(settings._id).populate('updated_by', 'full_name email role');

    return res.status(200).json({
      success: true,
      message: 'System settings updated successfully.',
      data: populatedSettings
    });
  } catch (error) {
    next(error);
  }
};
