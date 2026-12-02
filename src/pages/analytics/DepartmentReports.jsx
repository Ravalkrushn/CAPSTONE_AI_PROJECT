import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Building, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import complaintService from '../../services/complaintService';

export default function DepartmentReports() {
  const [deptStats, setDeptStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await complaintService.getAllComplaints({ limit: 200 });
      const list = res.data?.complaints || [];
      const grouped = {};
      list.forEach(c => {
        const dept = c.department || 'General / Unassigned';
        if (!grouped[dept]) grouped[dept] = { dept, total: 0, resolved: 0, pending: 0 };
        grouped[dept].total += 1;
        if (c.status === 'Resolved' || c.status === 'Closed') grouped[dept].resolved += 1;
        else grouped[dept].pending += 1;
      });
      setDeptStats(Object.values(grouped));
    } catch {
      setError('Failed to load department reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Department Reports</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Department Performance Reports</h1>
          <p className="page-subtitle">Live complaint resolution metrics grouped by municipal department.</p>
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

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Department Resolution Summary</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Generating department reports...
            </div>
          ) : deptStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No department complaint data available.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Total Assigned</th>
                  <th>Open / Pending</th>
                  <th>Resolved</th>
                  <th>Resolution Rate</th>
                </tr>
              </thead>
              <tbody>
                {deptStats.map((d, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500 }}><Building size={14} className="inline mr-1 text-primary" />{d.dept}</td>
                    <td>{d.total}</td>
                    <td>{d.pending}</td>
                    <td className="text-success">{d.resolved}</td>
                    <td style={{ fontWeight: 600 }}>{d.total > 0 ? `${Math.round((d.resolved / d.total) * 100)}%` : '0%'}</td>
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
