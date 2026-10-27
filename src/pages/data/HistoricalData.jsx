import React, { useState } from 'react';
import { RefreshCw, Download, UploadCloud, Search, Database, CalendarDays, Clock, FileWarning, X, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockDatasets = [
  { id: 'DS-2025-08', name: 'Q3 Traffic History', category: 'Traffic', source: 'City Traffic Cameras', range: 'Jul 2025 - Sep 2025', records: '450,210', updated: '2 days ago', status: 'Available' },
  { id: 'DS-2025-09', name: 'Q3 Weather Data', category: 'Weather', source: 'National Weather API', range: 'Jul 2025 - Sep 2025', records: '2,184', updated: '2 days ago', status: 'Available' },
  { id: 'DS-CMP-2025', name: 'YTD Complaints', category: 'Citizen Complaints', source: '311 Portal DB', range: 'Jan 2025 - Oct 2025', records: '14,502', updated: '10 hours ago', status: 'Available' },
  { id: 'DS-SFT-Q3', name: 'Q3 Dispatch Logs', category: 'Public Safety', source: 'CSV Upload', range: 'Jul 2025 - Sep 2025', records: '0', updated: '3 days ago', status: 'Failed' },
];

export default function HistoricalData() {
  const [showImport, setShowImport] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Available': return 'badge success';
      case 'Importing': return 'badge warning';
      case 'Failed': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Data Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Historical Data</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Historical Data</h1>
          <p className="page-subtitle">Explore and manage historical datasets used for city analysis and predictions.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><Download size={16} /> Export</button>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => setShowImport(true)}>
            <UploadCloud size={16} /> Import Dataset
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Records</h3>
            <div className="kpi-icon primary"><Database size={20} /></div>
          </div>
          <div className="kpi-value">4.2M</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Available Datasets</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">42</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Latest Update</h3>
            <div className="kpi-icon secondary"><Clock size={20} /></div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>10 hours ago</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Failed Imports</h3>
            <div className="kpi-icon danger"><FileWarning size={20} /></div>
          </div>
          <div className="kpi-value">3</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '220px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search dataset or ID..." />
        </div>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Categories</option>
          <option>Traffic</option>
          <option>Weather</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Sources</option>
          <option>City Traffic Cameras</option>
        </select>
        <input type="date" className="form-input" style={{ width: '140px' }} title="From" />
        <input type="date" className="form-input" style={{ width: '140px' }} title="To" />
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Statuses</option>
          <option>Available</option>
          <option>Failed</option>
        </select>
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', marginLeft: 'auto' }}>Clear Filters</button>
      </div>

      <div className="table-container" style={{ margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Dataset ID</th>
              <th>Dataset Name</th>
              <th>Category</th>
              <th>Source</th>
              <th>Date Range Covered</th>
              <th>Records</th>
              <th>Last Updated</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockDatasets.map(ds => (
              <tr key={ds.id}>
                <td style={{ color: 'var(--text-muted)' }}>{ds.id}</td>
                <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{ds.name}</td>
                <td>{ds.category}</td>
                <td style={{ color: 'var(--text-muted)' }}>{ds.source}</td>
                <td style={{ fontSize: '0.875rem' }}><CalendarDays size={14} className="text-muted" style={{ display: 'inline', marginRight: '4px' }}/> {ds.range}</td>
                <td style={{ fontWeight: 600 }}>{ds.records}</td>
                <td style={{ color: 'var(--text-muted)' }}>{ds.updated}</td>
                <td><span className={getStatusBadge(ds.status)}>{ds.status}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedDataset(ds)}>
                    Details <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Dataset Details Drawer */}
      {selectedDataset && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedDataset(null) }}>
          <div className="drawer" style={{ width: '600px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Dataset Details</h3>
              <button className="action-btn" onClick={() => setSelectedDataset(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedDataset.name}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedDataset.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedDataset.status)}>{selectedDataset.status}</span>
               </div>

               <div className="data-card" style={{ marginBottom: '1.5rem', padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                   <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedDataset.category}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source</label>
                   <div style={{ fontSize: '0.875rem' }}>{selectedDataset.source}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Records</label>
                   <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{selectedDataset.records}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date Range Covered</label>
                   <div style={{ fontSize: '0.875rem' }}>{selectedDataset.range}</div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Data Preview (Top 3 rows)</h4>
               {selectedDataset.records !== '0' ? (
                 <div className="table-container" style={{ margin: 0, padding: 0 }}>
                   <table className="data-table" style={{ fontSize: '0.75rem' }}>
                     <thead>
                       <tr>
                         <th>Timestamp</th>
                         <th>Zone</th>
                         <th>Metric_1</th>
                         <th>Metric_2</th>
                       </tr>
                     </thead>
                     <tbody>
                       <tr><td>2025-07-01 00:00:00</td><td>Downtown</td><td>84</td><td>0.12</td></tr>
                       <tr><td>2025-07-01 01:00:00</td><td>Downtown</td><td>76</td><td>0.14</td></tr>
                       <tr><td>2025-07-01 02:00:00</td><td>Downtown</td><td>62</td><td>0.10</td></tr>
                     </tbody>
                   </table>
                 </div>
               ) : (
                 <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.5rem', color: 'var(--text-muted)' }}>
                   No data available. Import failed.
                 </div>
               )}
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}>Export Dataset</button>
            </div>
          </div>
        </div>
      )}

      {/* Import Workflow Drawer */}
      {showImport && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowImport(false) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Import Dataset</h3>
              <button className="action-btn" onClick={() => setShowImport(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div className="upload-area" style={{ marginBottom: '1.5rem' }}>
                 <UploadCloud size={40} className="text-muted" style={{ margin: '0 auto 1rem auto' }} />
                 <h4 style={{ margin: '0 0 0.5rem 0' }}>Drag & drop file here</h4>
                 <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>Supported formats: CSV, JSON (Max 500MB)</p>
               </div>
               
               <div className="form-group">
                 <label className="form-label">Dataset Name <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                 <input type="text" className="form-input" placeholder="e.g. Q4 Traffic Logs" />
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                 <div className="form-group">
                   <label className="form-label">Category</label>
                   <select className="form-select">
                     <option>Traffic</option>
                     <option>Weather</option>
                   </select>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Time Column</label>
                   <input type="text" className="form-input" placeholder="e.g. timestamp" />
                 </div>
               </div>

               <div className="alert-item warning" style={{ marginTop: '1rem', padding: '1rem' }}>
                 <div className="alert-content">
                   <h4 style={{ margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                     <AlertCircle size={16} /> Import Note
                   </h4>
                   <p style={{ margin: 0 }}>Files are validated on the server. Large files may take several minutes to process.</p>
                 </div>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowImport(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Validate & Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
