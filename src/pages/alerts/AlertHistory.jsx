import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, Filter, History, PlusCircle, Info, CheckCircle2, XCircle, ChevronRight, X, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';

export default function AlertHistory() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await alertService.getAllAlerts();
      const raw = res.data?.alerts || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      if (Array.isArray(raw)) {
        const mapped = raw.map((alt, idx) => ({
          id: `EVT-${idx + 9001}`,
          alertId: alt.id || alt._id || `ALT-${idx + 1}`,
          alertTitle: alt.title || 'Civic Alert',
          type: alt.status === 'Resolved' ? 'Resolution' : alt.status === 'Acknowledged' ? 'Status Change' : 'Creation',
          oldStatus: 'New',
          newStatus: alt.status || 'Active',
          actor: alt.department || 'Urban Operations',
          timestamp: alt.published_at ? new Date(alt.published_at).toLocaleString() : 'Recently',
          notes: alt.instructions || 'Automated municipal event telemetry.'
        }));
        setEvents(mapped);
      }
    } catch (err) {
      console.warn('Error fetching alert history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getTypeIcon = (type) => {
    switch(type) {
      case 'Status Change': return <Info size={14} className="text-primary" />;
      case 'Resolution': return <CheckCircle2 size={14} className="text-success" />;
      case 'Creation': return <PlusCircle size={14} className="text-warning" />;
      default: return <History size={14} className="text-muted" />;
    }
  };

  const totalEvents = events.length;
  const createdEvents = events.filter(e => e.type === 'Creation').length;
  const statusEvents = events.filter(e => e.type === 'Status Change').length;
  const resolvedEvents = events.filter(e => e.type === 'Resolution').length;

  const filteredEvents = events.filter(e => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return e.alertTitle.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.alertId.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Alert History</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Alert History (Audit Trail)</h1>
          <p className="page-subtitle">Immutable audit record of alert lifecycle events and state transitions.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchHistory} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Audit Events</h3><History size={18} className="text-primary"/></div>
          <div className="kpi-value">{totalEvents}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Created</h3><PlusCircle size={18} className="text-warning"/></div>
          <div className="kpi-value text-warning">{createdEvents}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Acknowledged</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value text-primary">{statusEvents}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value text-success">{resolvedEvents}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Audit Ledger</h3>
          <div className="navbar-search" style={{ width: '220px' }}>
            <Search size={16} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search audit trail..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={28} className="animate-spin text-accent-primary mr-2" />
              <span>Querying audit ledger...</span>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={32} className="text-accent-success mb-2" />
              <p>No lifecycle events found.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Alert ID</th>
                  <th>Alert Subject</th>
                  <th>Event Type</th>
                  <th>Status</th>
                  <th>Actor / System</th>
                  <th>Timestamp</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map(evt => (
                  <tr key={evt.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{evt.id}</td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{evt.alertId}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{evt.alertTitle}</td>
                    <td>
                      <span className="flex items-center gap-1.5">
                        {getTypeIcon(evt.type)}
                        {evt.type}
                      </span>
                    </td>
                    <td><span className="badge neutral">{evt.newStatus}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{evt.actor}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{evt.timestamp}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedEvent(evt)}>
                        Audit <ChevronRight size={14} />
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
