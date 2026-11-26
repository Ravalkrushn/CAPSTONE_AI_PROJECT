import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  MessageSquare, 
  ChevronRight, 
  X, 
  User,
  Loader2,
  Send,
  Check,
  Camera,
  Maximize2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Link, useLocation } from 'react-router-dom';
import complaintService from '../../services/complaintService';

export default function DeptOfficerComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Actions
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [actionErrorMsg, setActionErrorMsg] = useState('');
  const [newRemark, setNewRemark] = useState('');
  const [showRemarkForm, setShowRemarkForm] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);

  const location = useLocation();
  const currentTab = location.pathname.split('/').pop();
  let activeTab = 'All Complaints';
  if (currentTab === 'pending') activeTab = 'Pending';
  else if (currentTab === 'in-progress') activeTab = 'In Progress';
  else if (currentTab === 'resolved') activeTab = 'Resolved';

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (activeTab !== 'All Complaints') {
        params.status = activeTab;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const res = await complaintService.getAllComplaints(params);
      if (res.data.success) {
        setComplaints(res.data.complaints);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch department complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [activeTab]);

  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => {
      fetchComplaints();
    }, 30000);
    return () => clearInterval(interval);
  }, [autoSync, activeTab, searchTerm]);

  const handleStatusChange = async (newStatus, defaultNote = '') => {
    if (!selectedComplaint) return;
    try {
      setActionLoading(true);
      setActionSuccessMsg('');
      setActionErrorMsg('');
      const note = defaultNote || `Status changed to ${newStatus} by Department Officer`;
      const res = await complaintService.updateStatus(selectedComplaint._id || selectedComplaint.complaint_id, newStatus, note);
      if (res.data.success) {
        setActionSuccessMsg(`Complaint status updated to "${newStatus}"!`);
        setSelectedComplaint(res.data.complaint);
        fetchComplaints();
      }
    } catch (err) {
      setActionErrorMsg(err.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!selectedComplaint || !newRemark.trim()) return;
    try {
      setActionLoading(true);
      setActionSuccessMsg('');
      setActionErrorMsg('');
      const res = await complaintService.addRemark(selectedComplaint._id || selectedComplaint.complaint_id, newRemark.trim());
      if (res.data.success) {
        setActionSuccessMsg('Inspection note logged successfully!');
        setSelectedComplaint(res.data.complaint);
        setNewRemark('');
        setShowRemarkForm(false);
        fetchComplaints();
      }
    } catch (err) {
      setActionErrorMsg(err.response?.data?.message || 'Failed to add note');
    } finally {
      setActionLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; 
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'Resolved': return 'badge success';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/department-officer/dashboard" className="breadcrumb-link">Department Dashboard</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Complaint Management</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Department Complaints</h1>
          <p className="page-subtitle">Field complaints assigned to department officers for inspection and resolution.</p>
        </div>
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button 
            type="button"
            className={`btn ${autoSync ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => setAutoSync(!autoSync)}
            style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
            title={autoSync ? "Auto-syncing every 30 seconds. Click to pause." : "Auto-sync paused. Click to resume."}
          >
            <span style={{ 
              display: 'inline-block', 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: autoSync ? 'var(--accent-success)' : 'var(--text-muted)',
              boxShadow: autoSync ? '0 0 8px var(--accent-success)' : 'none'
            }} />
            {autoSync ? 'Live Sync Active (30s)' : 'Live Sync Paused'}
          </button>
          <button className="btn btn-secondary" onClick={fetchComplaints} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards (Real DB Stats) */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">All Assigned</h3><MessageSquare size={16} className="text-primary"/></div>
          <div className="kpi-value">{stats.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Action</h3><Clock size={16} className="text-warning"/></div>
          <div className="kpi-value text-warning">{stats.pending}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><RefreshCw size={16} className="text-primary"/></div>
          <div className="kpi-value text-primary">{stats.inProgress}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle size={16} className="text-success"/></div>
          <div className="kpi-value text-success">{stats.resolved}</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <Link to="/department-officer/complaints" className={`sidebar-link ${activeTab === 'All Complaints' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem' }}>All Complaints</Link>
        <Link to="/department-officer/complaints/pending" className={`sidebar-link ${activeTab === 'Pending' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem' }}>Pending</Link>
        <Link to="/department-officer/complaints/in-progress" className={`sidebar-link ${activeTab === 'In Progress' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem' }}>In Progress</Link>
        <Link to="/department-officer/complaints/resolved" className={`sidebar-link ${activeTab === 'Resolved' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem' }}>Resolved</Link>
      </div>

      {/* Table Section */}
      <div className="dashboard-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <h3 className="panel-title">{activeTab} ({complaints.length})</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
            <div className="navbar-search" style={{ width: '220px' }}>
              <Search size={16} className="text-muted" />
              <input 
                type="text" 
                placeholder="Search complaints..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchComplaints()}
              />
            </div>
            <button className="btn btn-secondary" onClick={fetchComplaints} style={{ padding: '0.4rem 0.6rem' }}><Filter size={16}/></button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 1rem auto' }} />
            <p>Loading complaints from database...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-danger)' }}>
            <AlertTriangle size={32} style={{ margin: '0 auto 0.5rem auto' }} />
            <p>{error}</p>
          </div>
        ) : complaints.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <MessageSquare size={36} style={{ opacity: 0.4, margin: '0 auto 1rem auto' }} />
            <p>No complaints found under this section.</p>
          </div>
        ) : (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0, overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Dept</th>
                  <th>Submitted At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(cmp => (
                  <tr key={cmp._id || cmp.complaint_id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{cmp.complaint_id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                        <span>{cmp.title}</span>
                        {Boolean(cmp.photo_url || cmp.photo) && (
                          <span 
                            title="Citizen Field Evidence Attached"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              fontSize: '0.7rem',
                              padding: '1px 6px',
                              borderRadius: '4px',
                              background: 'rgba(59, 130, 246, 0.15)',
                              color: 'var(--accent-primary)',
                              fontWeight: 500
                            }}
                          >
                            <Camera size={11} /> Photo
                          </span>
                        )}
                      </div>
                    </td>
                    <td>{cmp.category}</td>
                    <td>{cmp.location}</td>
                    <td><span className={getPriorityBadge(cmp.priority)}>{cmp.priority || 'Medium'}</span></td>
                    <td><span className={getStatusBadge(cmp.status)}>{cmp.status}</span></td>
                    <td style={{ fontSize: '0.85rem' }}>{cmp.department}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(cmp.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} 
                        onClick={() => {
                          setSelectedComplaint(cmp);
                          setShowRemarkForm(false);
                          setActionSuccessMsg('');
                          setActionErrorMsg('');
                        }}
                      >
                        Action <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details & Resolution Drawer */}
      {selectedComplaint && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedComplaint(null); }}>
          <div className="drawer" style={{ width: '560px', maxWidth: '95vw', overflowY: 'auto' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Officer Inspection & Action</h3>
              <button className="action-btn" onClick={() => setSelectedComplaint(null)}><X size={20} /></button>
            </div>
            
            <div className="drawer-content">
              {actionSuccessMsg && (
                <div style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid #22c55e', padding: '0.75rem', borderRadius: '0.375rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Check size={16} /> {actionSuccessMsg}
                </div>
              )}
              {actionErrorMsg && (
                <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid #ef4444', padding: '0.75rem', borderRadius: '0.375rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={16} /> {actionErrorMsg}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.2rem' }}>{selectedComplaint.title}</h2>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedComplaint.complaint_id}</div>
                </div>
                <span className={getStatusBadge(selectedComplaint.status)}>{selectedComplaint.status}</span>
              </div>
              
              <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  {selectedComplaint.description}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedComplaint.category}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority</label>
                    <span className={getPriorityBadge(selectedComplaint.priority)}>{selectedComplaint.priority || 'Medium'}</span>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{ display: 'inline' }} /> Location</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedComplaint.location}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><User size={12} style={{ display: 'inline' }} /> Citizen</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedComplaint.user?.full_name || 'Citizen'}</div>
                  </div>
                </div>

                {selectedComplaint.coordinates?.lat && selectedComplaint.coordinates?.lng && (
                  <div style={{ height: '130px', width: '100%', borderRadius: '0.375rem', overflow: 'hidden', marginTop: '1rem' }}>
                    <MapContainer center={[selectedComplaint.coordinates.lat, selectedComplaint.coordinates.lng]} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[selectedComplaint.coordinates.lat, selectedComplaint.coordinates.lng]} />
                    </MapContainer>
                  </div>
                )}
              </div>

              {/* Citizen Field Evidence Photo */}
              {(selectedComplaint.photo_url || selectedComplaint.photo) && (
                <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Camera size={15} style={{ color: 'var(--accent-primary)' }} /> Citizen Field Evidence Photo
                    </label>
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                      onClick={() => setPreviewImage(selectedComplaint.photo_url || selectedComplaint.photo)}
                    >
                      <Maximize2 size={12} /> Expand Photo
                    </button>
                  </div>
                  <div 
                    style={{ 
                      maxHeight: '260px', 
                      borderRadius: '0.375rem', 
                      overflow: 'hidden', 
                      background: '#090d16', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: '1px solid var(--border-color)'
                    }}
                    onClick={() => setPreviewImage(selectedComplaint.photo_url || selectedComplaint.photo)}
                    title="Click to view full size"
                  >
                    <img 
                      src={selectedComplaint.photo_url || selectedComplaint.photo} 
                      alt="Citizen field evidence" 
                      style={{ maxHeight: '260px', maxWidth: '100%', objectFit: 'contain' }} 
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Original citizen upload</span>
                    <span>Click image to view full resolution</span>
                  </div>
                </div>
              )}

              {/* Action Buttons for Dept Officer */}
              <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Workflow Actions</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {selectedComplaint.status === 'Pending' && (
                  <button 
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => handleStatusChange('In Progress', 'Field crew dispatched for inspection.')}
                    disabled={actionLoading}
                  >
                    Start Inspection (In Progress)
                  </button>
                )}
                {selectedComplaint.status !== 'Resolved' && (
                  <button 
                    className="btn btn-primary"
                    style={{ flex: 1, background: 'var(--accent-success)', color: 'white' }}
                    onClick={() => handleStatusChange('Resolved', 'Issue successfully resolved and verified by field officer.')}
                    disabled={actionLoading}
                  >
                    <CheckCircle size={15} /> Resolve Issue
                  </button>
                )}
                <button 
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setShowRemarkForm(!showRemarkForm)}
                >
                  <Send size={15} /> Log Remark
                </button>
              </div>

              {showRemarkForm && (
                <form onSubmit={handleAddRemark} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem' }}>Add Field Inspection Note</h4>
                  <textarea 
                    rows={2} 
                    className="form-input"
                    placeholder="Enter update on repair progress..."
                    value={newRemark}
                    onChange={(e) => setNewRemark(e.target.value)}
                    required
                    style={{ marginBottom: '0.5rem', width: '100%' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowRemarkForm(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={actionLoading || !newRemark.trim()}>
                      {actionLoading ? <Loader2 size={14} className="animate-spin" /> : 'Submit Note'}
                    </button>
                  </div>
                </form>
              )}

              {/* Audit Trail */}
              <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Status & Resolution History</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {selectedComplaint.updates && selectedComplaint.updates.length > 0 ? (
                  selectedComplaint.updates.map((upd, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '0.375rem', padding: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{upd.author || 'Officer'}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(upd.date).toLocaleString()}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{upd.text}</p>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No activity history logged yet.</p>
                )}
              </div>

              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setSelectedComplaint(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Photo */}
      {previewImage && (
        <div 
          className="drawer-overlay" 
          style={{ zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} 
          onClick={() => setPreviewImage(null)}
        >
          <div 
            style={{ position: 'relative', maxWidth: '850px', width: '100%', maxHeight: '90vh', background: '#090d16', borderRadius: '0.5rem', padding: '1rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Camera size={16} className="text-accent-primary" /> Citizen Field Evidence Photo Preview
              </h3>
              <button className="action-btn" onClick={() => setPreviewImage(null)}><X size={20} /></button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
              <img src={previewImage} alt="Citizen Evidence Full View" style={{ maxHeight: '75vh', maxWidth: '100%', objectFit: 'contain', borderRadius: '0.375rem' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
