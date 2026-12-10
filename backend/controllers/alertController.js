import { Alert } from '../models/alertModel.js';
import { User } from '../models/userModel.js';
import { buildUrbanPulseEmail, sendEmail } from '../services/emailService.js';

export const AHMEDABAD_ALERTS_SEED = [
  {
    title: 'Severe Waterlogging at Maninagar Underpass',
    description: 'Heavy rainfall has caused water accumulation up to 3.5 feet. Underpass is temporarily closed to vehicular traffic.',
    category: 'Water Drainage',
    priority: 'Critical',
    city: 'Ahmedabad',
    zone: 'South',
    status: 'Active',
    instructions: 'Avoid Dakshini Overbridge underpass. Divert via Kankaria Lake South Road.',
    is_public: true
  },
  {
    title: 'Storm Drain Pipeline Maintenance on Ashram Road',
    description: 'Emergency trunk line desilting underway between Income Tax and Usmanpura junctions.',
    category: 'Water Drainage',
    priority: 'High',
    city: 'Ahmedabad',
    zone: 'West',
    status: 'Active',
    instructions: 'Slow moving traffic. Commuters advised to use 132 Feet Ring Road.',
    is_public: true
  },
  {
    title: 'Special Sanitation & Cleanliness Drive in Nikol Ward',
    description: 'AMC Solid Waste Management deploying 12 compactors for secondary waste collection and vector control.',
    category: 'Garbage & Sanitation',
    priority: 'Medium',
    city: 'Ahmedabad',
    zone: 'East',
    status: 'Active',
    instructions: 'Residents requested to hand over segregated wet and dry waste to AMC tippers.',
    is_public: true
  },
  {
    title: 'Street Light Cable Replacement near Bodakdev',
    description: 'Underground feeder cable failure reported along SG Highway service road. AMC electrical crew on site.',
    category: 'Street Lighting',
    priority: 'Low',
    city: 'Ahmedabad',
    zone: 'New West',
    status: 'Active',
    instructions: 'Caution near Pakwan cross roads service lane due to open utility trenching.',
    is_public: true
  }
];

/**
 * GET /api/alerts/public
 * Returns public alerts (keeps existing contract).
 */
export const getPublicAlerts = async (req, res, next) => {
  try {
    const count = await Alert.countDocuments();
    if (count === 0) {
      await Alert.insertMany(AHMEDABAD_ALERTS_SEED);
    }
    const alerts = await Alert.find({ is_public: true }).sort({ published_at: -1, created_at: -1 });
    res.status(200).json({ success: true, count: alerts.length, alerts, data: alerts });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/alerts
 * Authenticated endpoint: Returns all municipal alerts with optional ?priority=, ?zone=, and ?status= filters.
 * Auto-seeds 4 realistic Ahmedabad civic alerts if collection is empty.
 */
export const getAllAlerts = async (req, res, next) => {
  try {
    const count = await Alert.countDocuments();
    if (count === 0) {
      await Alert.insertMany(AHMEDABAD_ALERTS_SEED);
    }

    const { priority, zone, status } = req.query;
    const filter = {};

    if (priority) {
      const p = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
      filter.priority = p;
    }

    if (zone) {
      filter.zone = new RegExp(String(zone).trim(), 'i');
    }

    if (status) {
      const rawS = status.toLowerCase();
      if (rawS === 'active' || rawS === 'acknowledged') filter.status = 'Active';
      else if (rawS === 'resolved') filter.status = 'Resolved';
      else if (rawS === 'closed') filter.status = 'Closed';
      else filter.status = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    }

    const alerts = await Alert.find(filter).sort({ published_at: -1, created_at: -1 });

    return res.status(200).json({
      success: true,
      count: alerts.length,
      alerts,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alerts
 * Protected: SUPER_ADMIN, CITY_OFFICER
 * Creates a new municipal alert in MongoDB.
 */
export const createAlert = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      city,
      zone,
      status,
      instructions,
      expires_at,
      is_public
    } = req.body || {};

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Alert title and description are required.'
      });
    }

    let normalizedPriority = 'Medium';
    if (priority) {
      const pMap = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
      normalizedPriority = pMap[priority.toLowerCase()] || 'Medium';
    }

    let normalizedStatus = 'Active';
    if (status) {
      const sMap = { active: 'Active', acknowledged: 'Active', resolved: 'Resolved', closed: 'Closed' };
      normalizedStatus = sMap[status.toLowerCase()] || 'Active';
    }

    const newAlert = await Alert.create({
      title: title.trim(),
      description: description.trim(),
      category: category ? category.trim() : 'Public Advisory',
      priority: normalizedPriority,
      city: city ? city.trim() : 'Ahmedabad',
      zone: zone ? zone.trim() : 'All Zones',
      status: normalizedStatus,
      instructions: instructions ? instructions.trim() : '',
      expires_at: expires_at ? new Date(expires_at) : undefined,
      is_public: is_public !== undefined ? Boolean(is_public) : true,
      published_at: new Date()
    });

    if (newAlert.is_public) {
      User.find({ role: 'CITIZEN', is_active: true }).select('email').lean()
        .then(citizens => {
          const emails = citizens.map(c => c.email).filter(Boolean);
          if (emails.length > 0) {
            return sendEmail({
              to: emails,
              subject: `[UrbanPulse AI] ${normalizedPriority} Alert: ${newAlert.title}`,
              html: buildUrbanPulseEmail({
                title: newAlert.title,
                status: normalizedPriority,
                greeting: 'Dear Citizen,',
                message: newAlert.description,
                details: [
                  { label: 'Category', value: newAlert.category },
                  { label: 'Zone', value: newAlert.zone || 'Ahmedabad' },
                  { label: 'Instructions', value: newAlert.instructions || 'Follow municipal safety advisories.' }
                ],
                ctaText: 'View Public Alerts',
                ctaUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/citizen/alerts`
              })
            });
          }
        })
        .catch(() => {});
    }

    return res.status(201).json({
      success: true,
      message: 'Alert created successfully.',
      alert: newAlert,
      data: newAlert
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/alerts/:id/status
 * Protected: SUPER_ADMIN, CITY_OFFICER, DEPT_OFFICER
 * Updates alert status (ACTIVE, ACKNOWLEDGED, RESOLVED).
 */
export const updateAlertStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rawStatus = (req.body.status || req.body.new_status || '').toLowerCase().trim();

    const statusMap = {
      active: 'Active',
      acknowledged: 'Active',
      resolved: 'Resolved',
      closed: 'Closed'
    };

    const targetStatus = statusMap[rawStatus] || (rawStatus ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1) : 'Active');

    const alert = await Alert.findById(id);
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found.'
      });
    }

    alert.status = targetStatus;
    if (rawStatus === 'acknowledged' && !alert.instructions?.includes('[Acknowledged]')) {
      alert.instructions = alert.instructions ? `[Acknowledged by Officer] ${alert.instructions}` : '[Acknowledged by Officer]';
    }
    await alert.save();

    return res.status(200).json({
      success: true,
      message: 'Alert status updated successfully.',
      alert,
      data: alert
    });
  } catch (error) {
    next(error);
  }
};
