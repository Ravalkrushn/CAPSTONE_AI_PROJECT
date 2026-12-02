import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DataSync() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Sync</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Synchronization</h1>
          <p className="page-subtitle">External sensor and municipal feed sync status.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-content py-12 text-center text-muted text-sm">
          <RefreshCw size={28} className="mx-auto mb-2 text-primary" />
          <p><AlertTriangle size={12} className="inline mr-1" />Data sync pipeline API (`/api/data/sync`) is not yet implemented on the backend.</p>
        </div>
      </div>
    </div>
  );
}
