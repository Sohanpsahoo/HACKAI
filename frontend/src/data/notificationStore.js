// Shared TPC → Student notification store via localStorage
// When TPC sends a nudge/email, a notification is created for the target student.

const NOTIF_KEY = 'hackai_tpc_notifications';

/**
 * Get all notifications
 */
export function getAllNotifications() {
  try {
    const stored = localStorage.getItem(NOTIF_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return [];
}

/**
 * Get notifications for a specific student (by phone)
 */
export function getStudentNotifications(phone) {
  if (!phone) return [];
  const all = getAllNotifications();
  return all.filter(n => n.targetPhone === phone).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Send a notification from TPC to a student
 * @param {Object} params
 * @param {string} params.targetPhone - student phone
 * @param {string} params.targetName - student name
 * @param {string} params.type - 'nudge' | 'email' | 'alert' | 'bulk_nudge'
 * @param {string} params.title - notification title
 * @param {string} params.message - notification body
 * @param {string} params.severity - 'info' | 'warning' | 'critical'
 * @param {string} params.senderName - TPC admin name
 * @param {string} params.collegeName - college
 */
export function sendNotification({ targetPhone, targetName, type, title, message, severity = 'info', senderName = 'TPC Admin', collegeName = '' }) {
  const all = getAllNotifications();
  all.push({
    id: Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    targetPhone,
    targetName,
    type,
    title,
    message,
    severity,
    senderName,
    collegeName,
    timestamp: new Date().toISOString(),
    read: false,
  });
  localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
}

/**
 * Send bulk notifications to multiple students
 */
export function sendBulkNotifications(students, { type, title, message, severity, senderName, collegeName }) {
  const all = getAllNotifications();
  const now = new Date().toISOString();
  students.forEach(s => {
    all.push({
      id: Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      targetPhone: s.phone,
      targetName: s.name,
      type,
      title,
      message: message.replace('{name}', s.name),
      severity,
      senderName,
      collegeName,
      timestamp: now,
      read: false,
    });
  });
  localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
}

/**
 * Mark a notification as read
 */
export function markNotificationRead(notifId) {
  const all = getAllNotifications();
  const idx = all.findIndex(n => n.id === notifId);
  if (idx >= 0) {
    all[idx].read = true;
    localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
  }
}

/**
 * Mark all notifications for a student as read
 */
export function markAllRead(phone) {
  const all = getAllNotifications();
  let changed = false;
  all.forEach(n => {
    if (n.targetPhone === phone && !n.read) {
      n.read = true;
      changed = true;
    }
  });
  if (changed) localStorage.setItem(NOTIF_KEY, JSON.stringify(all));
}

/**
 * Get unread count for a student
 */
export function getUnreadCount(phone) {
  if (!phone) return 0;
  return getAllNotifications().filter(n => n.targetPhone === phone && !n.read).length;
}
