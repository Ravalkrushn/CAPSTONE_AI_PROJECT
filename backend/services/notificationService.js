import { Notification } from '../models/notificationModel.js';
import { User } from '../models/userModel.js';

/**
 * Creates a notification targeted at a specific individual user.
 * 
 * @param {string|mongoose.Types.ObjectId} userId - Target user ID
 * @param {Object} options - Notification content
 * @param {string} options.title - Short summary
 * @param {string} options.message - Notification description
 * @param {string} [options.type='SYSTEM'] - Notification category (e.g. COMPLAINT_UPDATE, ALERT, SYSTEM)
 * @param {string} [options.link] - Actionable URL or reference ID
 * @param {string} [options.related_complaint_id] - Associated municipal complaint ID
 * @returns {Promise<Object>} Created notification document
 */
export async function createUserNotification(userId, { title, message, type = 'SYSTEM', link = '', related_complaint_id = '' }) {
  if (!userId) {
    throw new Error('userId is required to create a user notification.');
  }
  if (!title || !message) {
    throw new Error('Title and message are required for notification.');
  }

  const notification = await Notification.create({
    user: userId,
    title: String(title).trim(),
    message: String(message).trim(),
    type: String(type).trim().toUpperCase(),
    related_complaint_id: related_complaint_id || link || '',
    is_read: false
  });

  return notification;
}

/**
 * Broadcasts a notification to all active users matching a given municipal role.
 * 
 * @param {string} role - Target role (e.g. 'SUPER_ADMIN', 'CITY_OFFICER', 'DEPT_OFFICER', 'CITIZEN', 'ALL')
 * @param {Object} payload - Notification content
 * @param {string} payload.title - Short summary
 * @param {string} payload.message - Notification description
 * @param {string} [payload.type='BROADCAST'] - Notification category
 * @param {string} [payload.link] - Reference URL or ID
 * @param {string} [payload.related_complaint_id] - Associated complaint ID
 * @returns {Promise<Array<Object>>} List of created notification documents
 */
export async function broadcastRoleNotification(role, payload) {
  if (!payload || !payload.title || !payload.message) {
    throw new Error('Payload with title and message is required to broadcast notifications.');
  }

  const filter = { is_active: true };
  if (role && role.toUpperCase() !== 'ALL') {
    filter.role = role.toUpperCase();
  }

  const users = await User.find(filter).select('_id');
  if (!users || users.length === 0) {
    return [];
  }

  const notificationDocs = users.map(user => ({
    user: user._id,
    title: String(payload.title).trim(),
    message: String(payload.message).trim(),
    type: String(payload.type || 'BROADCAST').trim().toUpperCase(),
    related_complaint_id: payload.related_complaint_id || payload.link || '',
    is_read: false
  }));

  const inserted = await Notification.insertMany(notificationDocs);
  return inserted;
}

export default {
  createUserNotification,
  broadcastRoleNotification
};

