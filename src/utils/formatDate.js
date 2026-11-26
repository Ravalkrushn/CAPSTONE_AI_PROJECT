/**
 * UrbanPulse AI — Date & Time Formatting Utilities
 */

/**
 * Format a date into readable Indian localized format (e.g. "03 Nov 2026")
 * @param {string|number|Date|null|undefined} dateInput 
 * @param {string} fallback 
 * @returns {string}
 */
export function formatDate(dateInput, fallback = 'N/A') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return fallback;

  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Format date and time into readable format (e.g. "03 Nov 2026, 11:42 AM")
 * @param {string|number|Date|null|undefined} dateInput 
 * @param {string} fallback 
 * @returns {string}
 */
export function formatDateTime(dateInput, fallback = 'N/A') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return fallback;

  const dateStr = d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const timeStr = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return `${dateStr}, ${timeStr}`;
}

/**
 * Format a date into relative human-readable time (e.g. "just now", "15 minutes ago", "2 days ago")
 * @param {string|number|Date|null|undefined} dateInput 
 * @param {string} fallback 
 * @returns {string}
 */
export function formatRelativeTime(dateInput, fallback = 'N/A') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return fallback;

  const now = Date.now();
  const diffMs = now - d.getTime();
  const isFuture = diffMs < 0;
  const absDiffSeconds = Math.floor(Math.abs(diffMs) / 1000);

  if (absDiffSeconds < 45) {
    return 'just now';
  }

  const minutes = Math.floor(absDiffSeconds / 60);
  if (minutes < 60) {
    return isFuture ? `in ${minutes}m` : `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return isFuture ? `in ${hours}h` : `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days === 1) {
    return isFuture ? 'tomorrow' : 'yesterday';
  }
  if (days < 30) {
    return isFuture ? `in ${days} days` : `${days} days ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return isFuture ? `in ${months} month${months === 1 ? '' : 's'}` : `${months} month${months === 1 ? '' : 's'} ago`;
  }

  const years = Math.floor(days / 365);
  return isFuture ? `in ${years} year${years === 1 ? '' : 's'}` : `${years} year${years === 1 ? '' : 's'} ago`;
}

export default {
  formatDate,
  formatDateTime,
  formatRelativeTime
};

