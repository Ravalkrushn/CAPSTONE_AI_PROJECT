import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, CheckCircle2, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';
import complaintService from '../../services/complaintService';
import alertService from '../../services/alertService';
import { useAuth } from '../../context/AuthContext';

export default function DeptOfficerDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cmpRes, altRes] = await Promise.allSettled([
        complaintService.getAllComplaints({ limit: 50 }),
        alertService.getAllAlerts()
      ]);
      if (cmpRes.status === 'fulfilled') setComplaints(cmpRes.value.data?.complaints || []);
      if (altRes.status === 'fulfilled') setAlerts(altRes.value.data?.alerts || altRes.value.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const pending = complaints.filter(c => c.status === 'Pending').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Department Officer Command</h1>
          <p className="page-subtitle">Welcome, {user?.full_name || 'Officer'} • Live department queue & alerts.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Assigned Queue</h3><ClipboardList size={18} className="text-primary" /></div>
          <div className="kpi-value">{complaints.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Pending</h3><Clock size={18} className="text-warning" /></div>
          <div className="kpi-value text-warning">{pending}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><AlertTriangle size={18} className="text-primary" /></div>
          <div className="kpi-value">{inProgress}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success" /></div>
          <div className="kpi-value text-success">{resolved}</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        <div className="col-span-7 dashboard-panel">
          <div className="panel-header flex justify-between items-center">
            <h3 className="panel-title">Recent Department Complaints</h3>
            <Link to="/department-officer/complaints" className="text-sm text-accent-primary hover:underline">View All</Link>
          </div>
          <div className="table-container">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted"><Loader2 size={20} className="animate-spin mr-2" /> Loading...</div>
            ) : complaints.length === 0 ? (
              <div className="py-8 text-center text-muted text-sm">No complaints assigned.</div>
            ) : (
              <table className="data-table">
                <thead><tr><th>ID</th><th>Title</th><th>Priority</th><th>Status</th></tr></thead>
                <tbody>
                  {complaints.slice(0, 6).map(c => (
                    <tr key={c._id || c.complaint_id}>
                      <td style={{ fontFamily: 'monospace' }}>{c.complaint_id}</td>
                      <td>{c.title}</td>
                      <td><span className="badge warning">{c.priority}</span></td>
                      <td><span className="badge neutral">{c.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="col-span-5 dashboard-panel">
          <div className="panel-header flex justify-between items-center">
            <h3 className="panel-title">Active Alerts</h3>
            <Link to="/department-officer/alerts" className="text-sm text-accent-primary hover:underline">View All</Link>
          </div>
          <div className="panel-content">
            {alerts.length === 0 ? (
              <div className="py-8 text-center text-muted text-sm">No active alerts.</div>
            ) : (
              <div className="alert-list">
                {alerts.slice(0, 5).map((a, i) => (
                  <div key={a._id || i} className="alert-item warning">
                    <AlertTriangle size={16} className="text-accent-warning mt-1" />
                    <div className="alert-content">
                      <h4>{a.title}</h4>
                      <p>{a.zone || 'Ahmedabad'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
