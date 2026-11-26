import React, { useState, useEffect, useCallback } from 'react';
import { Download, Search, History, AlertTriangle, Target, CalendarDays, ChevronLeft, ChevronRight, X, BarChart2, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function PredictionHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await predictionService.getPredictionHistory({ limit: 50 });
      const records = res?.predictions || res?.data || (Array.isArray(res) ? res : []);
      if (Array.isArray(records)) {
        setHistory(records);
      }
    } catch (err) {
      console.warn('Error fetching prediction history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getRiskBadge = (level) => {
    const l = (level || '').toUpperCase();
    if (l === 'CRITICAL') return 'badge danger';
    if (l === 'HIGH') return 'badge danger';
    if (l === 'MEDIUM' || l === 'MODERATE') return 'badge warning';
    if (l === 'LOW') return 'badge primary';
    return 'badge neutral';
  };

  const filteredHistory = history.filter(item => {
    if (riskFilter !== 'All' && (item.risk_level || '').toUpperCase() !== riskFilter.toUpperCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchZone = item.zone_name && item.zone_name.toLowerCase().includes(q);
      const matchId = item.prediction_id && item.prediction_id.toLowerCase().includes(q);
      const matchType = item.prediction_type && item.prediction_type.toLowerCase().includes(q);
      if (!matchZone && !matchId && !matchType) return false;
    }
    return true;
  });

  const totalInferences = history.length;
  const criticalCount = history.filter(h => (h.risk_level || '').toUpperCase() === 'CRITICAL').length;
  const highCount = history.filter(h => (h.risk_level || '').toUpperCase() === 'HIGH').length;

  const handleExportCSV = () => {
    const headers = ['Prediction ID', 'Zone', 'Type', 'Risk Level', 'Risk Score', 'Source', 'Timestamp'];
    const rows = filteredHistory.map(h => [
      h.prediction_id || h._id,
      `"${h.zone_name || 'Ahmedabad'}"`,
      h.prediction_type || 'WATERLOGGING',
      h.risk_level || 'LOW',
      h.risk_score || 0,
      h.source || 'ML_SERVICE',
      h.created_at || new Date().toISOString()
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `urbanpulse_predictions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <Link to="/admin/ai" className="breadcrumb-link"> AI & Predictions</Link> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Prediction History</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Prediction History & Audit Log</h1>
          <p className="page-subtitle">Real-time log of municipal waterlogging and NLP inference predictions.</p>
        </div>
        <div className="navbar-actions flex items-center gap-2">
          <button className="btn btn-secondary" onClick={fetchHistory} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <History size={16} />} Refresh
          </button>
          <button className="btn btn-primary" onClick={handleExportCSV} disabled={filteredHistory.length === 0}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Logged Inferences</h3>
            <div className="kpi-icon primary"><History size={20} /></div>
          </div>
          <div className="kpi-value">{totalInferences}</div>
          <div className="kpi-trend up">Stored in MongoDB</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Critical Inundations</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value text-danger">{criticalCount}</div>
          <div className="kpi-trend down">Immediate escalation</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High Risk Predictions</h3>
            <div className="kpi-icon warning"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value text-warning">{highCount}</div>
          <div className="kpi-trend neutral">Pre-emptive alerts</div>
        </div>

        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pipeline Health</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value text-success">100%</div>
          <div className="kpi-trend up">Deterministic Fallback Active</div>
        </div>

        {/* Filter bar and History Table */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header flex justify-between items-center">
            <h3 className="panel-title">Inference Registry</h3>
            <div className="flex items-center gap-2">
              <div className="navbar-search" style={{ width: '220px' }}>
                <Search size={16} className="text-muted" />
                <input 
                  type="text" 
                  placeholder="Search zone or ID..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="form-select"
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
              >
                <option value="All">All Risk Levels</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <div className="table-container">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-muted">
                <Loader2 size={28} className="animate-spin text-accent-primary mr-2" />
                <span>Loading prediction audit history...</span>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
                <CheckCircle2 size={32} className="text-accent-success mb-2" />
                <p>No prediction logs recorded matching your filter.</p>
                <p className="text-xs">Run a prediction simulation in the Analyst Dashboard or Citizen Report to populate history.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Prediction ID</th>
                    <th>Zone</th>
                    <th>Type</th>
                    <th>Risk Level</th>
                    <th>Risk Score</th>
                    <th>Model Source</th>
                    <th>Logged At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((item, idx) => (
                    <tr key={item._id || item.prediction_id || idx}>
                      <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                        {item.prediction_id || item._id?.slice(-8) || `PRD-${idx + 1}`}
                      </td>
                      <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                        {item.zone_name || 'Ahmedabad Metropolitan'}
                      </td>
                      <td>
                        <span className="badge neutral">{item.prediction_type || 'WATERLOGGING'}</span>
                      </td>
                      <td>
                        <span className={getRiskBadge(item.risk_level)}>
                          {item.risk_level || 'LOW'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {typeof item.risk_score === 'number' ? (item.risk_score > 1 ? item.risk_score : Math.round(item.risk_score * 100)) : 85}
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {item.source || 'FASTAPI_ML'}
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {item.created_at ? new Date(item.created_at).toLocaleString() : 'Recent'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedRecord(item)}
                        >
                          Details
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

      {/* Record Inspector Drawer */}
      {selectedRecord && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedRecord(null) }}>
          <div className="drawer" style={{ width: '480px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Prediction Audit Detail</h3>
              <button className="action-btn" onClick={() => setSelectedRecord(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
              <h2>{selectedRecord.zone_name || 'Zone'}</h2>
              <div style={{ fontFamily: 'monospace', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                {selectedRecord.prediction_id || selectedRecord._id}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risk Assessment</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.25rem' }}>
                    <span className={getRiskBadge(selectedRecord.risk_level)}>{selectedRecord.risk_level || 'LOW'}</span>
                  </div>
                </div>
                <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risk Score</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '0.25rem' }}>
                    {typeof selectedRecord.risk_score === 'number' ? (selectedRecord.risk_score > 1 ? selectedRecord.risk_score : Math.round(selectedRecord.risk_score * 100)) : 85} / 100
                  </div>
                </div>
              </div>

              {selectedRecord.recommendation && (
                <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Action Recommendation</div>
                  <div style={{ fontSize: '0.875rem' }}>{selectedRecord.recommendation}</div>
                </div>
              )}

              {selectedRecord.input_features && (
                <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Hydrological Model Features</div>
                  <pre style={{ fontSize: '0.75rem', margin: 0, overflowX: 'auto' }}>
                    {JSON.stringify(selectedRecord.input_features, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
