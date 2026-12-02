import React from 'react';
import { Database, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DataSources() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Sources</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Sources</h1>
          <p className="page-subtitle">Connected municipal databases and ML datasets.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-content py-12 text-center text-muted text-sm">
          <Database size={28} className="mx-auto mb-2 text-primary" />
          <p>Active sources: MongoDB Atlas/Local (`MONGO_URI`) and `ml_service/data/*.csv`.</p>
          <p className="text-xs mt-1"><AlertTriangle size={12} className="inline mr-1" />External IoT connector registry API (`/api/data/sources`) is not yet implemented on the backend.</p>
        </div>
      </div>
    </div>
  );
}
