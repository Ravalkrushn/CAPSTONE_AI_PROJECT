import React, { useState } from 'react';
import { Download, Search, History, AlertTriangle, Target, CalendarDays, ChevronLeft, ChevronRight, X, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockHistory = [
  { id: 'PRD-8992', zone: 'Downtown Center', type: 'Traffic Congestion', score: 92, level: 'Critical Risk', model: 'TrafficNet v2.1', generated: '2025-10-08 08:00', horizon: '4 hours', outcome: 'Verified True' },
  { id: 'PRD-8985', zone: 'Westside Residential', type: 'Waste Overflow', score: 65, level: 'High Risk', model: 'WastePredict v1.0', generated: '2025-10-07 14:00', horizon: '24 hours', outcome: 'Verified True' },
  { id: 'PRD-8974', zone: 'North Industrial', type: 'Air Quality', score: 42, level: 'Moderate Risk', model: 'AirSafe v3.0', generated: '2025-10-07 09:00', horizon: '12 hours', outcome: 'False Positive' },
  { id: 'PRD-8960', zone: 'South Park', type: 'Noise Pollution', score: 18, level: 'Low Risk', model: 'AcousticAI v1.2', generated: '2025-10-06 20:00', horizon: '2 hours', outcome: 'Pending' },
];

export default function PredictionHistory() {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const getRiskBadge = (level) => {
    switch(level) {
      case 'Low Risk': return 'badge primary';
      case 'Moderate Risk': return 'badge warning';
      case 'High Risk': return 'badge danger';
      case 'Critical Risk': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  const getOutcomeBadge = (outcome) => {
    switch(outcome) {
      case 'Verified True': return 'badge success';
      case 'False Positive': return 'badge danger';
      case 'Pending': return 'badge neutral';
      default: return 'badge neutral';
    }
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
          <h1 className="page-title">Prediction History</h1>
          <p className="page-subtitle">Search and review previously generated predictions.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary">
            <Download size={16} /> Export History
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Historical</h3>
            <div className="kpi-icon primary"><History size={20} /></div>
          </div>
          <div className="kpi-value">45,210</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">High/Critical Risk</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">2,845</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Generated Today</h3>
            <div className="kpi-icon secondary"><CalendarDays size={20} /></div>
          </div>
          <div className="kpi-value">124</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">With Actual Outcomes</h3>
            <div className="kpi-icon success"><Target size={20} /></div>
          </div>
          <div className="kpi-value">42,100</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '220px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search ID or zone..." />
        </div>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Types</option>
          <option>Traffic</option>
          <option>Air Quality</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Risk Levels</option>
          <option>High Risk</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Models</option>
          <option>TrafficNet v2.1</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Statuses</option>
          <option>Verified True</option>
          <option>False Positive</option>
        </select>
        <input type="date" className="form-input" style={{ width: '140px' }} />
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', marginLeft: 'auto' }}>Clear Filters</button>
      </div>

      <div className="table-container" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Prediction ID</th>
              <th>Zone Name</th>
              <th>Type</th>
              <th>Score</th>
              <th>Risk Level</th>
              <th>Model Version</th>
              <th>Generated At</th>
              <th>Horizon</th>
              <th>Outcome Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockHistory.map(record => (
              <tr key={record.id}>
                <td style={{ color: 'var(--text-muted)' }}>{record.id}</td>
                <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{record.zone}</td>
                <td>{record.type}</td>
                <td style={{ fontWeight: 600 }}>{record.score}</td>
                <td><span className={getRiskBadge(record.level)}>{record.level}</span></td>
                <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{record.model}</td>
                <td style={{ color: 'var(--text-muted)' }}>{record.generated}</td>
                <td style={{ color: 'var(--text-muted)' }}>{record.horizon}</td>
                <td><span className={getOutcomeBadge(record.outcome)}>{record.outcome}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                    <button className="action-btn" title="View Details" onClick={() => setSelectedRecord(record)}><Search size={16} /></button>
                    <button className="action-btn" title="Compare Outcome"><BarChart2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="pagination">
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Showing 1 to 4 of 45,210 records</span>
        <div className="pagination-controls">
          <select className="form-select" style={{ width: '80px', padding: '0.2rem 0.5rem', height: '30px' }}>
             <option>10</option>
             <option>50</option>
          </select>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginRight: '1rem' }}>per page</span>
          <button className="page-btn" disabled><ChevronLeft size={16} /></button>
          <button className="page-btn"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Record Details Drawer */}
      {selectedRecord && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedRecord(null) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Prediction Record</h3>
              <button className="action-btn" onClick={() => setSelectedRecord(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'grid', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div>
                       <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Record ID</label>
                       <div style={{ fontSize: '1.125rem', fontFamily: 'monospace' }}>{selectedRecord.id}</div>
                     </div>
                     <span className={getOutcomeBadge(selectedRecord.outcome)}>{selectedRecord.outcome}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Predicted Risk Score</label>
                      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-danger)' }}>{selectedRecord.score}</div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Risk Classification</label>
                      <div style={{ marginTop: '0.25rem' }}><span className={getRiskBadge(selectedRecord.level)}>{selectedRecord.level}</span></div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Location / Zone</label>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedRecord.zone}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Model & Version</label>
                    <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedRecord.model}</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Generated At</label>
                      <div style={{ fontSize: '0.875rem' }}>{selectedRecord.generated}</div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Forecast Horizon</label>
                      <div style={{ fontSize: '0.875rem' }}>{selectedRecord.horizon}</div>
                    </div>
                  </div>

                  {selectedRecord.outcome !== 'Pending' && (
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
                      <h4 style={{ margin: '0 0 1rem 0' }}>Deviation Metrics</h4>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                        Model correctly predicted congestion within 5% of actual vehicle density. No significant anomalies detected in input data vs actual observation.
                      </div>
                    </div>
                  )}
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}>Export Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
