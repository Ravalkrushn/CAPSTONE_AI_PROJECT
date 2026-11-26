import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquareWarning, Clock, RefreshCw, CheckCircle, AlertTriangle, ArrowRight, Activity, ClipboardList, BellRing, ChevronRight, PlusCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = useCallback(async () => {
    try {
      const res = await api.get('/complaints/my');
      if (res.data?.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error('Failed to load citizen complaints:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'Resolved': return 'badge success';
      default: return 'badge neutral';
    }
  };

  const recentComplaints = complaints.slice(0, 5); // top 5 recent

  return (
    <div className="dashboard-container">
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Citizen Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.full_name?.split(' ')[0] || 'Citizen'}! Manage your civic complaints and stay updated on city alerts.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/citizen/report-issue')}>
          <MessageSquareWarning size={16} /> Report a Civic Issue
        </button>
      </div>

      <div className="dashboard-grid">
        {/* KPI Cards */}
        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/citizen/complaints')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Complaints</h3>
            <div className="kpi-icon neutral"><ClipboardList size={20} /></div>
          </div>
          <div className="kpi-value">{loading ? <Loader2 className="animate-spin" size={24}/> : complaints.length}</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/citizen/complaints/pending')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending Complaints</h3>
            <div className="kpi-icon warning"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">{loading ? <Loader2 className="animate-spin" size={24}/> : complaints.filter(c => c.status === 'Pending').length}</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/citizen/complaints/in-progress')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">In Progress</h3>
            <div className="kpi-icon primary"><RefreshCw size={20} /></div>
          </div>
          <div className="kpi-value">{loading ? <Loader2 className="animate-spin" size={24}/> : complaints.filter(c => c.status === 'In Progress').length}</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/citizen/complaints/resolved')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved Complaints</h3>
            <div className="kpi-icon success"><CheckCircle size={20} /></div>
          </div>
          <div className="kpi-value">{loading ? <Loader2 className="animate-spin" size={24}/> : complaints.filter(c => c.status === 'Resolved').length}</div>
        </div>

        {/* Quick Actions */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Quick Actions</h3>
          </div>
          <div className="panel-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem', gap: '0.5rem', height: 'auto' }} onClick={() => navigate('/citizen/report-issue')}>
              <PlusCircle size={24} className="text-accent-primary" />
              <span>Report a New Issue</span>
            </button>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem', gap: '0.5rem', height: 'auto' }} onClick={() => navigate('/citizen/complaints')}>
              <ClipboardList size={24} className="text-accent-primary" />
              <span>Track My Complaints</span>
            </button>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem', gap: '0.5rem', height: 'auto' }} onClick={() => navigate('/citizen/notifications')}>
              <BellRing size={24} className="text-accent-warning" />
              <span>View Notifications</span>
            </button>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem', gap: '0.5rem', height: 'auto' }} onClick={() => navigate('/citizen/alerts')}>
              <AlertTriangle size={24} className="text-accent-danger" />
              <span>View Public City Alerts</span>
            </button>
          </div>
        </div>

        {/* Recent Complaints Table */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">Recent Complaints</h3>
            <Link to="/citizen/complaints" className="text-sm text-accent-primary flex items-center gap-1 hover:underline">
              View All Complaints <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Loader2 size={32} className="animate-spin mx-auto mb-2 text-accent-primary" />
                <p>Loading complaints...</p>
              </div>
            ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentComplaints.length > 0 ? recentComplaints.map(cmp => (
                  <tr key={cmp._id}>
                    <td style={{ color: 'var(--text-muted)' }}>{cmp.complaint_id}</td>
                    <td style={{ fontWeight: 500 }}>{cmp.category}</td>
                    <td>{cmp.location}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(cmp.created_at).toLocaleDateString()}</td>
                    <td><span className={getStatusBadge(cmp.status)}>{cmp.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => navigate('/citizen/complaints')}>
                        View Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                        <ClipboardList size={32} style={{ opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>You haven't reported any issues yet.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/citizen/report-issue')}>
                          <MessageSquareWarning size={16} /> Report Your First Issue
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            )}
          </div>
        </div>

        {/* Public Alerts */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">Notifications & Alerts</h3>
            <Link to="/citizen/alerts" className="text-sm text-accent-primary hover:underline">View All</Link>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '400px' }}>
            <div className="alert-list">
              {/* Using mock alerts since we don't have an alert API endpoint assigned for this prompt */}
              {[
                { title: 'Status Update', type: 'Notification', desc: 'New status features added.', time: 'Just now', icon: CheckCircle, color: 'var(--accent-success)' },
                { title: 'Severe Flooding Risk', type: 'Critical', desc: 'Westside Residential area.', time: '1 day ago', icon: AlertTriangle, color: 'var(--accent-danger)' },
                { title: 'Road Maintenance', type: 'Notice', desc: 'Downtown road closure.', time: '2 days ago', icon: Activity, color: 'var(--accent-primary)' }
              ].map((alert, i) => {
                const Icon = alert.icon;
                return (
                <div key={i} className="alert-item" style={{ borderLeft: `4px solid ${alert.color}`, background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <Icon size={16} color={alert.color} />
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600 }}>{alert.title}</h4>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    {alert.desc}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>{alert.time}</span>
                  </div>
                </div>
              )})}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
