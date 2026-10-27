import { Alert } from '../models/alertModel.js';

export const getPublicAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.find({ is_public: true }).sort({ published_at: -1 });
    res.status(200).json({ success: true, alerts });
  } catch (error) {
    next(error);
  }
};
