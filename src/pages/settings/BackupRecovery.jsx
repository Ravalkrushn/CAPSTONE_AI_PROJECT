import React, { useState } from 'react';
import { DatabaseBackup, HardDrive, AlertTriangle, ShieldCheck, Clock, Download, Play, RefreshCw, ChevronRight, Server, FileLock, CheckCircle2, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockBackups = [
  { id: 'BKP-20261010-01', type: 'Full Database', started: '2026-10-10 02:00:00', completed: '2026-10-10 02:15:30', duration: '15m 30s', status: 'Success', size: '4.2 GB', verified: 'Passed', initiator: 'System Scheduler' },
  { id: 'BKP-20261009-01', type: 'Full Database', started: '2026-10-09 02:00:00', completed: '2026-10-09 02:14:45', duration: '14m 45s', status: 'Success', size: '4.1 GB', verified: 'Passed', initiator: 'System Scheduler' },
  { id: 'BKP-20261008-02', type: 'Config Metadata', started: '2026-10-08 14:30:00', completed: '2026-10-08 14:30:15', duration: '15s', status: 'Success', size: '2.4 MB', verified: 'Passed', initiator: 'admin@urbanpulse.ai' },
  { id: 'BKP-20261008-01', type: 'Full Database', started: '2026-10-08 02:00:00', completed: '-', duration: '-', status: 'Failed', size: '-', verified: 'Failed', initiator: 'System Scheduler' }
];

export default function BackupRecovery() {
  const [isCreating, setIsCreating] = useState(false);
  
  const getStatusBadge = (status) => {
    switch(status) {
      case 'Success': return 'badge success';
      case 'Failed': return 'badge danger';
      case 'Running': return 'badge warning';
      default: return 'badge neutral';
    }
  };

  const getVerificationBadge = (status) => {
    return status === 'Passed' ? 'badge success' : 'badge danger';
  };

  const handleCreateBackup = () => {
    if (window.confirm("Initiate a manual backup? This will run a background job to back up the current state.")) {
      setIsCreating(true);
      setTimeout(() => {
        setIsCreating(false);
        alert("Backup job successfully queued in the backend.");
      }, 1500);
    }
  };

  const handleRestore = (id) => {
    if (window.confirm(`WARNING: You are about to initiate a restore operation from backup ${id}. This action will overwrite current data and cannot be undone. Are you absolutely sure?`)) {
      alert("Restore request sent. Waiting for backend authorization...");
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> System Settings</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Backup & Recovery</span>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h1 className="page-title" style={{ margin: 0 }}>Backup & Recovery</h1>
            <span className="badge success" style={{ fontSize: '1rem', padding: '0.25rem 0.75rem' }}>Automated Backups Active</span>
          </div>
          <p className="page-subtitle">Manage backup operations, configuration, and recovery readiness.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Latest Backup: 2026-10-10 02:15:30
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-primary" onClick={handleCreateBackup} disabled={isCreating}>
            {isCreating ? <><RefreshCw size={16} className="spin" /> Queuing Job...</> : <><DatabaseBackup size={16} /> Create Backup</>}
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Recorded Backups</h3><HardDrive size={16} className="text-primary"/></div>
          <div className="kpi-value">142</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Latest Successful</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>Today, 02:15</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed Backups</h3><AlertTriangle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">1</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>In the last 30 days</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Verification Status</h3><ShieldCheck size={16} className="text-success"/></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>100% Passed</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>For last 30 days</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Last Restore Test</h3><Play size={16} className="text-primary"/></div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>Oct 01, 2026</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Status: Successful</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Configuration */}
        <div className="col-span-8 dashboard-panel" style={{ height: 'auto' }}>
          <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Backup Configuration</h3>
          </div>
          <div className="panel-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Backup Schedule</label>
              <div style={{ fontWeight: 500 }}>Daily at 02:00 UTC</div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Next Execution</label>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} className="text-primary" /> 2026-10-11 02:00:00</div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Retention Period</label>
              <div style={{ fontWeight: 500 }}>90 Days</div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Backup Scope</label>
              <div style={{ fontWeight: 500 }}>Full MySQL Database + Configs</div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Destination Storage</label>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Server size={14} className="text-success" /> AWS S3 (us-east-1)</div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: 'var(--text-muted)' }}>Encryption & Verification</label>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileLock size={14} className="text-success" /> AES-256 Enabled & Auto-Verified</div>
            </div>
          </div>
        </div>

        {/* Recovery Readiness */}
        <div className="col-span-4 dashboard-panel" style={{ height: 'auto', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
          <div className="panel-header" style={{ paddingBottom: '1rem', marginBottom: '1rem' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Recovery Readiness</h3>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Recovery Point Objective (RPO)</div>
              <div style={{ fontWeight: 600 }}>24 Hours</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Recovery Time Objective (RTO)</div>
              <div style={{ fontWeight: 600 }}>4 Hours</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Procedure Status</div>
              <div style={{ fontWeight: 600, color: 'var(--accent-success)' }}>Documented & Tested</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Latest Verified Artifact</div>
              <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.875rem' }}>BKP-20261010-01</div>
            </div>
          </div>
        </div>

        {/* Backup History */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title" style={{ margin: 0 }}>Backup History</h3>
            <select className="form-select" style={{ width: 'auto' }}>
              <option>All Types</option>
              <option>Full Database</option>
              <option>Config Metadata</option>
            </select>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Backup ID</th>
                  <th>Type</th>
                  <th>Started At</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Size</th>
                  <th>Verification</th>
                  <th>Initiated By</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockBackups.map(bkp => (
                  <tr key={bkp.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '0.875rem' }}>{bkp.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{bkp.type}</td>
                    <td>{bkp.started}</td>
                    <td>{bkp.duration}</td>
                    <td><span className={getStatusBadge(bkp.status)}>{bkp.status}</span></td>
                    <td>{bkp.size}</td>
                    <td><span className={getVerificationBadge(bkp.verified)}>{bkp.verified}</span></td>
                    <td>{bkp.initiator}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} title="Download Artifact">
                          <Download size={14} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--accent-danger)' }} onClick={() => handleRestore(bkp.id)} title="Initiate Restore">
                          <RotateCcw size={14} /> Restore
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
