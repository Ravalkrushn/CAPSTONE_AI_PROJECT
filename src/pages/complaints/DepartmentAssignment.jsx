import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Building, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import complaintService from '../../services/complaintService';

export default function DepartmentAssignment() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await complaintService.getAllComplaints({ limit: 50 });
      setComplaints(res.data?.complaints || []);
    } catch {
      setError('Failed to load department assignments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const unassignedCount = complaints.filter(c => !c.department || c.department === 'General / Unassigned').length;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Department Assignment</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Department Assignment</h1>
          <p className="page-subtitle">Live routing status of citizen complaints across municipal departments.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><Building size={18} className="text-primary" /></div>
          <div className="kpi-value">{complaints.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Assigned</h3><CheckCircle2 size={18} className="text-success" /></div>
          <div className="kpi-value text-success">{complaints.length - unassignedCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Unassigned</h3><AlertTriangle size={18} className="text-warning" /></div>
          <div className="kpi-value text-warning">{unassignedCount}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Complaint Routing Queue</h3>
          <Link to="/admin/complaints" className="btn btn-primary btn-sm">Manage in All Complaints</Link>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading assignments...
            </div>
          ) : complaints.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No complaints found.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id || c.complaint_id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{c.complaint_id}</td>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td>{c.department || 'General / Unassigned'}</td>
                    <td><span className={`badge ${c.priority === 'Critical' || c.priority === 'High' ? 'danger' : 'primary'}`}>{c.priority}</span></td>
                    <td><span className="badge neutral">{c.status}</span></td>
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
