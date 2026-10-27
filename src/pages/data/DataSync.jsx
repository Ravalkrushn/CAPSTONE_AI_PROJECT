import React, { useState } from 'react';
import { RefreshCw, Play, Search, Activity, CheckCircle2, AlertTriangle, Clock, X, RotateCcw, ChevronRight, FileWarning } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockJobs = [
  { id: 'JOB-2025-104', source: 'City Traffic Cameras', type: 'Full Sync', started: '10 mins ago', completed: '2 mins ago', duration: '8m 12s', received: '14,210', processed: '14,210', status: 'Completed' },
  { id: 'JOB-2025-103', source: 'National Weather API', type: 'Incremental', started: '1 hour ago', completed: '1 hour ago', duration: '45s', received: '24', processed: '24', status: 'Completed' },
  { id: 'JOB-2025-102', source: 'IoT Air Sensors', type: 'Full Sync', started: '2 hours ago', completed: '-', duration: '-', received: '1,200', processed: '1,150', status: 'Running' },
  { id: 'JOB-2025-101', source: 'Police Dispatch Records', type: 'File Import', started: '3 days ago', completed: '3 days ago', duration: '12s', received: '0', processed: '0', status: 'Failed' },
  { id: 'JOB-2025-100', source: '311 Portal DB', type: 'Incremental', started: '4 days ago', completed: '4 days ago', duration: '1m 20s', received: '402', processed: '390', status: 'Completed With Warnings' },
];

export default function DataSync() {
  const [selectedJob, setSelectedJob] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Completed': return 'badge success';
      case 'Completed With Warnings': return 'badge warning';
      case 'Running': return 'badge primary';
      case 'Failed': return 'badge danger';
      case 'Queued': return 'badge neutral';
      case 'Cancelled': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Data Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Data Sync Status</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Data Sync Status</h1>
          <p className="page-subtitle">Monitor data ingestion, synchronization jobs and import failures.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh Status</button>
          <button className="btn btn-primary"><Play size={16} /> Sync Now</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.5rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Sync Jobs</h3>
            <div className="kpi-icon primary"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">1,402</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Successful Jobs</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">1,380</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Failed Jobs</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">18</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Running Jobs</h3>
            <div className="kpi-icon warning"><RefreshCw size={20} /></div>
          </div>
          <div className="kpi-value">1</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Last Successful</h3>
            <div className="kpi-icon secondary"><Clock size={20} /></div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>2 mins ago</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="navbar-search" style={{ width: '220px' }}>
          <Search size={16} className="text-muted" />
          <input type="text" placeholder="Search source or Job ID..." />
        </div>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Statuses</option>
          <option>Failed</option>
          <option>Running</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Sources</option>
          <option>City Traffic Cameras</option>
        </select>
        <select className="form-select" style={{ width: '150px' }}>
          <option>All Sync Types</option>
          <option>Full Sync</option>
          <option>Incremental</option>
        </select>
        <input type="date" className="form-input" style={{ width: '140px' }} />
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', marginLeft: 'auto' }}>Clear Filters</button>
      </div>

      <div className="table-container" style={{ margin: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Source Name</th>
              <th>Sync Type</th>
              <th>Started At</th>
              <th>Completed At</th>
              <th>Duration</th>
              <th>Received</th>
              <th>Processed</th>
              <th>Job Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockJobs.map(job => (
              <tr key={job.id}>
                <td style={{ color: 'var(--text-muted)' }}>{job.id}</td>
                <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.source}</td>
                <td>{job.type}</td>
                <td style={{ color: 'var(--text-muted)' }}>{job.started}</td>
                <td style={{ color: 'var(--text-muted)' }}>{job.completed}</td>
                <td style={{ color: 'var(--text-muted)' }}>{job.duration}</td>
                <td style={{ fontWeight: 500 }}>{job.received}</td>
                <td style={{ fontWeight: 500 }}>{job.processed}</td>
                <td><span className={getStatusBadge(job.status)}>{job.status}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedJob(job)}>
                    Details <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sync Job Details Drawer */}
      {selectedJob && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedJob(null) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Job Details</h3>
              <button className="action-btn" onClick={() => setSelectedJob(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedJob.source}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedJob.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedJob.status)}>{selectedJob.status}</span>
               </div>
               
               <div className="data-card" style={{ marginBottom: '1.5rem', padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sync Type</label>
                   <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedJob.type}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Duration</label>
                   <div style={{ fontSize: '0.875rem' }}>{selectedJob.duration}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Records Received</label>
                   <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{selectedJob.received}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Records Processed</label>
                   <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{selectedJob.processed}</div>
                 </div>
               </div>

               {selectedJob.status === 'Failed' && (
                 <div className="alert-item danger" style={{ marginBottom: '1.5rem', padding: '1rem', borderLeft: '4px solid var(--accent-danger)' }}>
                   <div className="alert-content">
                     <h4 style={{ margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                       <FileWarning size={16} /> Error Summary
                     </h4>
                     <p style={{ margin: 0 }}>Connection timeout (ECONNREFUSED) while attempting to connect to external CSV host.</p>
                   </div>
                 </div>
               )}

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Activity Timeline</h4>
               <div className="timeline">
                  <div className="timeline-item success">
                    <div className="timeline-time">{selectedJob.started}</div>
                    <div className="timeline-content">Job queued and validation started.</div>
                  </div>
                  <div className={`timeline-item ${selectedJob.status === 'Failed' ? 'error' : 'success'}`}>
                    <div className="timeline-time">{selectedJob.completed !== '-' ? selectedJob.completed : 'In Progress'}</div>
                    <div className="timeline-content">
                      {selectedJob.status === 'Failed' ? 'Sync failed. Error reported.' : 'Records validated and inserted into main DB.'}
                    </div>
                  </div>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }}><RotateCcw size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }}/> Retry Job</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
