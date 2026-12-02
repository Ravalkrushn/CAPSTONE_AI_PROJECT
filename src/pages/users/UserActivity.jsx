import React from 'react';
import { Activity, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UserActivity() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>User Activity</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Activity</h1>
          <p className="page-subtitle">Track user actions and operational activity across panels.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-content py-12 text-center text-muted text-sm">
          <Activity size={28} className="mx-auto mb-2 text-warning" />
          <p><AlertTriangle size={14} className="inline mr-1" />User Activity API (`/api/users/activity`) is not yet implemented on the backend.</p>
        </div>
      </div>
    </div>
  );
}
