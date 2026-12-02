import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Server, CheckCircle2, Database, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/health');
      setHealth(res.data?.health || null);
    } catch {
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>System Health</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Health</h1>
          <p className="page-subtitle">Live telemetry from Node.js API, MongoDB, and ML inference services.</p>
        </div>
        <button className="btn btn-secondary" onClick={checkHealth} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Node.js API</h3><Server size={18} className="text-primary" /></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{health?.api || 'Checking...'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">MongoDB</h3><Database size={18} className="text-success" /></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{health?.database || 'Checking...'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">ML Service</h3><CheckCircle2 size={18} className="text-success" /></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{health?.ml_service || 'Checking...'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Memory RSS</h3><Server size={18} className="text-primary" /></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>{health?.memory_mb ? `${health.memory_mb} MB` : '--'}</div>
        </div>
      </div>
    </div>
  );
}
