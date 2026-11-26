import { Zone, AHMEDABAD_ZONES_SEED } from '../models/zoneModel.js';

/**
 * GET /api/zones
 * Retrieves all zones. Auto-seeds the 7 Ahmedabad municipal zones if collection is empty.
 */
export const getZones = async (req, res, next) => {
  try {
    const count = await Zone.countDocuments();
    if (count === 0) {
      await Zone.insertMany(AHMEDABAD_ZONES_SEED);
    }

    const zones = await Zone.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: zones.length,
      data: zones
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/zones/:id
 * Retrieves a single zone by zone_id or MongoDB ObjectId.
 */
export const getZoneById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let zone = await Zone.findOne({ zone_id: id });
    if (!zone && id.match(/^[0-9a-fA-F]{24}$/)) {
      zone = await Zone.findById(id);
    }

    if (!zone) {
      return res.status(404).json({
        success: false,
        message: `Zone with identifier '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: zone
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/zones/:id/risk
 * Updates the current risk level of a zone.
 */
export const updateZoneRisk = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { current_risk } = req.body;

    const validRisks = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    if (!validRisks.includes(current_risk)) {
      return res.status(400).json({
        success: false,
        message: `Invalid risk level. Allowed values: ${validRisks.join(', ')}`
      });
    }

    let zone = await Zone.findOneAndUpdate(
      { zone_id: id },
      { current_risk },
      { new: true }
    );

    if (!zone && id.match(/^[0-9a-fA-F]{24}$/)) {
      zone = await Zone.findByIdAndUpdate(id, { current_risk }, { new: true });
    }

    if (!zone) {
      return res.status(404).json({
        success: false,
        message: `Zone with identifier '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Zone risk level updated successfully.',
      data: zone
    });
  } catch (error) {
    next(error);
  }
};
