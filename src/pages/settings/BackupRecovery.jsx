import React, { useState, useEffect, useCallback } from 'react';
import { HardDrive, RefreshCw, Play, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function BackupRecovery() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadBackups = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/backups');
      setBackups(res.data?.backups || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  const handleTriggerBackup = async () => {
    setCreating(true);
    try {
      await api.post('/system/backups');
      await loadBackups();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Backup & Recovery</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Backup & Recovery</h1>
          <p className="page-subtitle">Database snapshot and disaster recovery controls.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={loadBackups} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
          <button className="btn btn-primary" onClick={handleTriggerBackup} disabled={creating}>
            {creating ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} Trigger Snapshot
          </button>
        </div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Snapshots ({backups.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Loading snapshots...</div>
          ) : backups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No snapshots triggered in this session yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>ID</th><th>Scope</th><th>Triggered By</th><th>Status</th><th>Created At</th></tr></thead>
              <tbody>
                {backups.map((b, i) => (
                  <tr key={b.id || i}>
                    <td style={{ fontFamily: 'monospace' }}><HardDrive size={14} className="inline mr-1 text-primary" />{b.id}</td>
                    <td>{b.scope}</td>
                    <td>{b.triggered_by}</td>
                    <td><span className="badge success">{b.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(b.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
