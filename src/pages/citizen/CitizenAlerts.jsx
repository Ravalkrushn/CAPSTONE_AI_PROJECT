import React, { useState, useEffect, useCallback } from 'react';
import { Search, AlertTriangle, Activity, AlertCircle, Info, Loader2 } from 'lucide-react';
import api from '../../services/api';

export default function CitizenAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/alerts/public');
      if (res.data?.success) {
        setAlerts(res.data.alerts || []);
      }
    } catch (err) {
      console.error('Failed to load alerts:', err);
      setError('Failed to load alerts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'Critical': return <AlertTriangle size={20} className="text-accent-danger" />;
      case 'High': return <AlertCircle size={20} className="text-accent-warning" />;
      case 'Medium': return <Activity size={20} className="text-accent-primary" />;
      case 'Low': return <Info size={20} className="text-muted" />;
      default: return <Info size={20} className="text-muted" />;
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (filterPriority !== 'All' && a.priority !== filterPriority) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return a.title.toLowerCase().includes(term) || a.description.toLowerCase().includes(term) || a.category.toLowerCase().includes(term);
    }
    return true;
  });

  const activeAlerts = alerts.filter(a => a.status === 'Active').length;
  const highPriorityAlerts = alerts.filter(a => a.priority === 'High' || a.priority === 'Critical').length;
  const resolvedAlerts = alerts.filter(a => a.status === 'Resolved' || a.status === 'Closed').length;

  return (
    <div className="dashboard-container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Public City Alerts</h1>
          <p className="page-subtitle">Official public-safety and civic-service announcements.</p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-4 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Alerts</h3>
            <div className="kpi-icon primary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">{activeAlerts}</div>
        </div>
        <div className="col-span-4 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High Priority</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">{highPriorityAlerts}</div>
        </div>
        <div className="col-span-4 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved/Closed</h3>
            <div className="kpi-icon success"><Info size={20} /></div>
          </div>
          <div className="kpi-value">{resolvedAlerts}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <h3 className="panel-title">Current Alerts</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent', flexWrap: 'wrap' }}>
             <select className="form-select" style={{ width: '150px' }} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
               <option value="All">All Priorities</option>
               <option value="Critical">Critical</option>
               <option value="High">High</option>
               <option value="Medium">Medium</option>
               <option value="Low">Low</option>
             </select>
             <div className="navbar-search" style={{ width: '250px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search alerts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
             </div>
          </div>
        </div>
        
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={32} className="animate-spin mx-auto mb-2 text-accent-primary" />
            <p>Loading alerts...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <AlertTriangle size={32} className="mx-auto mb-2 text-accent-danger" />
            <p>{error}</p>
            <button className="btn btn-secondary mt-2" onClick={fetchAlerts}>Retry</button>
          </div>
        ) : (
          <div className="p-4" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map(a => (
                <div key={a._id} style={{ borderLeft: `4px solid var(--accent-${a.priority === 'Critical' || a.priority === 'High' ? 'danger' : 'primary'})`, background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ marginTop: '0.25rem' }}>{getPriorityIcon(a.priority)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.title}</h4>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <span className={getPriorityBadge(a.priority)}>{a.priority}</span>
                        <span className="badge neutral">{a.status}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{a.description}</div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', background: 'var(--bg-primary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{a.category}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Affected Area</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{a.city ? `${a.city} ${a.zone ? `(${a.zone})` : ''}` : 'Citywide'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Published</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{new Date(a.published_at).toLocaleString()}</div>
                      </div>
                    </div>
                    
                    {a.instructions && (
                      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                        <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Official Instructions:</strong>
                        {a.instructions}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                  <AlertTriangle size={48} style={{ opacity: 0.2 }} />
                  <p style={{ margin: 0 }}>No alerts found matching your criteria.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
