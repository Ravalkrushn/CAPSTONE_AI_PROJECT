import React, { useState } from 'react';
import { RefreshCw, Download, Plus, Search, Database, CheckCircle2, AlertCircle, XCircle, X, Server, ChevronRight, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockSources = [
  { id: 'SRC-TRF-01', name: 'City Traffic Cameras', category: 'Traffic', type: 'REST API', freq: 'Every 5 mins', lastSync: '2 mins ago', status: 'Connected', format: 'JSON' },
  { id: 'SRC-WTH-01', name: 'National Weather API', category: 'Weather', type: 'REST API', freq: 'Hourly', lastSync: '14 mins ago', status: 'Connected', format: 'JSON' },
  { id: 'SRC-AQI-02', name: 'IoT Air Sensors', category: 'Air Quality', type: 'Sensor Feed', freq: 'Every 15 mins', lastSync: '10 mins ago', status: 'Warning', format: 'MQTT' },
  { id: 'SRC-CMP-01', name: '311 Portal DB', category: 'Citizen Complaints', type: 'Internal Database', freq: 'Daily', lastSync: '10 hours ago', status: 'Connected', format: 'SQL' },
  { id: 'SRC-SFT-04', name: 'Police Dispatch Records', category: 'Public Safety', type: 'CSV Upload', freq: 'Weekly', lastSync: '3 days ago', status: 'Disconnected', format: 'CSV' },
];

export default function DataSources() {
  const [showForm, setShowForm] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Connected': return 'badge success';
      case 'Warning': return 'badge warning';
      case 'Disconnected': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Data Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Data Sources</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Data Sources</h1>
          <p className="page-subtitle">Manage the datasets and external sources providing urban information.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" title="Export Sources">
            <Download size={16} /> Export
          </button>
          <button className="btn btn-secondary">
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Add Data Source
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Sources</h3>
            <div className="kpi-icon primary"><Database size={20} /></div>
          </div>
          <div className="kpi-value">18</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Sources</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">15</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Inactive Sources</h3>
            <div className="kpi-icon neutral"><XCircle size={20} /></div>
          </div>
          <div className="kpi-value">2</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Sources With Errors</h3>
            <div className="kpi-icon danger"><AlertCircle size={20} /></div>
          </div>
          <div className="kpi-value">1</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Configured Data Sources</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '220px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search source or ID..." />
             </div>
             <select className="form-select">
                <option>All Categories</option>
                <option>Traffic</option>
                <option>Weather</option>
             </select>
             <select className="form-select">
                <option>All Types</option>
                <option>REST API</option>
                <option>Internal Database</option>
             </select>
             <select className="form-select">
                <option>All Statuses</option>
                <option>Connected</option>
             </select>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Source ID</th>
                <th>Source Name</th>
                <th>Category</th>
                <th>Type</th>
                <th>Update Freq</th>
                <th>Last Sync</th>
                <th>Status</th>
                <th>Format</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockSources.map(src => (
                <tr key={src.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{src.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{src.name}</td>
                  <td>{src.category}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Server size={14} className="text-muted" /> {src.type}
                    </div>
                  </td>
                  <td>{src.freq}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{src.lastSync}</td>
                  <td><span className={getStatusBadge(src.status)}>{src.status}</span></td>
                  <td><span className="badge neutral" style={{ fontFamily: 'monospace' }}>{src.format}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedSource(src)}>
                      Details <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Source Drawer */}
      {showForm && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Add Data Source</h3>
              <button className="action-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <form id="source-form" onSubmit={(e) => { e.preventDefault(); setShowForm(false); }}>
                 <div className="form-group">
                   <label className="form-label">Source Name <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                   <input type="text" className="form-input" placeholder="e.g. IoT Traffic Sensors" required />
                 </div>
                 
                 <div className="form-group">
                   <label className="form-label">Description</label>
                   <textarea className="form-input" rows="2" placeholder="Brief description of the dataset..."></textarea>
                 </div>

                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Category <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                     <select className="form-select" required>
                       <option>Traffic</option>
                       <option>Weather</option>
                       <option>Public Safety</option>
                       <option>Citizen Complaints</option>
                     </select>
                   </div>
                   <div className="form-group">
                     <label className="form-label">Source Type <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                     <select className="form-select" required>
                       <option>REST API</option>
                       <option>Internal Database</option>
                       <option>Sensor Feed</option>
                       <option>CSV Upload</option>
                     </select>
                   </div>
                 </div>

                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Data Format</label>
                     <select className="form-select">
                       <option>JSON</option>
                       <option>CSV</option>
                       <option>XML</option>
                       <option>SQL</option>
                     </select>
                   </div>
                   <div className="form-group">
                     <label className="form-label">Update Frequency</label>
                     <select className="form-select">
                       <option>Real-time / Webhook</option>
                       <option>Every 5 mins</option>
                       <option>Hourly</option>
                       <option>Daily</option>
                     </select>
                   </div>
                 </div>

                 <div className="form-group">
                   <label className="form-label">Connection URL / Reference</label>
                   <input type="url" className="form-input" placeholder="https://api.source.com/v1/data" />
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                     * Authentication tokens and keys must be securely configured via backend CLI.
                   </div>
                 </div>

                 <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                   <input type="checkbox" id="enable-source" defaultChecked />
                   <label htmlFor="enable-source" style={{ fontSize: '0.875rem' }}>Enable this source immediately</label>
                 </div>
               </form>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} type="submit" form="source-form">Save Data Source</button>
            </div>
          </div>
        </div>
      )}

      {/* Source Details Drawer */}
      {selectedSource && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedSource(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Source Details</h3>
              <button className="action-btn" onClick={() => setSelectedSource(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedSource.name}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedSource.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedSource.status)}>{selectedSource.status}</span>
               </div>
               
               <div className="data-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                   Provides live feeds used by AI forecasting models to predict urban congestion.
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedSource.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Type & Format</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedSource.type} / {selectedSource.format}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Frequency</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedSource.freq}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Record Count</label>
                     <div style={{ fontSize: '0.875rem' }}>~1.2M records</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Sync Information</h4>
               <div className="timeline">
                  <div className="timeline-item success">
                    <div className="timeline-time">Last successful sync: {selectedSource.lastSync}</div>
                    <div className="timeline-content">Imported 1,204 new records. Validated JSON schema.</div>
                  </div>
                  {selectedSource.status === 'Warning' && (
                    <div className="timeline-item warning">
                      <div className="timeline-time">20 mins ago</div>
                      <div className="timeline-content">High latency detected from sensor network. Timeout in 3 regions.</div>
                    </div>
                  )}
               </div>

               <div style={{ marginTop: '2rem', display: 'flex', gap: '0.5rem' }}>
                 <button className="btn btn-secondary" style={{ flex: 1 }}><Activity size={16} /> View Sync Logs</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
