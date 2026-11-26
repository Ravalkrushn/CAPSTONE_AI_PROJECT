import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, Filter, Activity, Clock, CheckCircle2, AlertTriangle, ChevronRight, X, Play, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';

export default function ActionsTaken() {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchActions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await alertService.getAllAlerts();
      const raw = res.data?.alerts || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      if (Array.isArray(raw)) {
        const mapped = raw.map((alt, idx) => ({
          id: `ACT-${idx + 5001}`,
          alertId: alt.id || alt._id || `ALT-${idx + 1}`,
          title: `Response: ${alt.title}`,
          type: alt.category || 'Municipal Response',
          zone: alt.zone || 'Ahmedabad',
          dept: alt.department || alt.dept || 'Emergency Services',
          officer: alt.assigned_to || 'Duty Dispatcher',
          started: alt.published_at ? new Date(alt.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          completed: alt.status === 'Resolved' ? 'Completed' : 'In Progress',
          status: alt.status === 'Resolved' ? 'Completed' : alt.status === 'Acknowledged' ? 'In Progress' : 'Planned'
        }));
        setActions(mapped);
      }
    } catch (err) {
      console.warn('Error loading operational actions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActions();
  }, [fetchActions]);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Planned': return 'badge neutral';
      case 'In Progress': return 'badge primary';
      case 'Completed': return 'badge success';
      case 'Failed': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  const inProgressCount = actions.filter(a => a.status === 'In Progress').length;
  const completedCount = actions.filter(a => a.status === 'Completed').length;
  const plannedCount = actions.filter(a => a.status === 'Planned').length;

  const filteredActions = actions.filter(a => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return a.title.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Actions Taken</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Actions Taken & Deployments</h1>
          <p className="page-subtitle">Track operational squad responses and resource deployments across municipal alerts.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchActions} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Actions</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">{actions.length}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><Clock size={18} className="text-primary"/></div>
          <div className="kpi-value">{inProgressCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Completed</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">{completedCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Planned</h3><AlertTriangle size={18} className="text-warning"/></div>
          <div className="kpi-value text-warning">{plannedCount}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Deployment Registry</h3>
          <div className="navbar-search" style={{ width: '220px' }}>
            <Search size={16} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search actions or zone..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={28} className="animate-spin text-accent-primary mr-2" />
              <span>Loading action deployment log...</span>
            </div>
          ) : filteredActions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={32} className="text-accent-success mb-2" />
              <p>No active operational deployments recorded.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action ID</th>
                  <th>Alert ID</th>
                  <th>Action Title</th>
                  <th>Type</th>
                  <th>Zone</th>
                  <th>Department</th>
                  <th>Dispatch Time</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredActions.map(act => (
                  <tr key={act.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{act.id}</td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{act.alertId}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{act.title}</td>
                    <td>{act.type}</td>
                    <td>{act.zone}</td>
                    <td>{act.dept}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{act.started}</td>
                    <td><span className={getStatusBadge(act.status)}>{act.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedAction(act)}>
                        Details <ChevronRight size={14} />
                      </button>
                    </td>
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
