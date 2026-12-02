import React from 'react';
import { Database, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DataQuality() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Quality</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Quality</h1>
          <p className="page-subtitle">Dataset validation and schema integrity.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-content py-12 text-center text-muted text-sm">
          <Database size={28} className="mx-auto mb-2 text-primary" />
          <p>Training datasets (`ahmedabad_waterlogging.csv`, `ahmedabad_complaints_nlp.csv`) are validated in `ml_service/`.</p>
          <p className="text-xs mt-1"><AlertTriangle size={12} className="inline mr-1" />Live data-quality telemetry API (`/api/data/quality`) is not yet implemented on the backend.</p>
        </div>
      </div>
    </div>
  );
}
