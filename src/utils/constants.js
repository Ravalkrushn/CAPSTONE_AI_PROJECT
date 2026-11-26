/**
 * UrbanPulse AI — Global System Constants
 */

export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  CITY_OFFICER: 'CITY_OFFICER',
  DEPT_OFFICER: 'DEPT_OFFICER',
  CITIZEN: 'CITIZEN',
  DATA_ANALYST: 'DATA_ANALYST'
});

export const ROLE_LIST = Object.freeze([
  'SUPER_ADMIN',
  'CITY_OFFICER',
  'DEPT_OFFICER',
  'CITIZEN',
  'DATA_ANALYST'
]);

export const AHMEDABAD_ZONES = Object.freeze([
  'Central',
  'East',
  'West',
  'North',
  'South',
  'New West',
  'North West'
]);

export const COMPLAINT_CATEGORIES = Object.freeze([
  'Water Drainage',
  'Roads & Pavement',
  'Garbage & Sanitation',
  'Street Lighting',
  'Traffic & Encroachment'
]);

export const COMPLAINT_STATUSES = Object.freeze([
  'Pending',
  'In Progress',
  'Resolved',
  'Closed'
]);

export const PRIORITY_LEVELS = Object.freeze([
  'Low',
  'Medium',
  'High',
  'Critical'
]);

export const RISK_LEVELS = Object.freeze([
  'LOW',
  'MEDIUM',
  'HIGH',
  'CRITICAL'
]);

export default {
  ROLES,
  ROLE_LIST,
  AHMEDABAD_ZONES,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  PRIORITY_LEVELS,
  RISK_LEVELS
};

