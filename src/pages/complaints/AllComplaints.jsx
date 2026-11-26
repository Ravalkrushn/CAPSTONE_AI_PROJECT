import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Search, 
  Filter, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  MessageSquare, 
  ChevronRight, 
  X, 
  User, 
  Send,
  Loader2,
  Check,
  Building,
  Camera,
  Maximize2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Link } from 'react-router-dom';
import complaintService from '../../services/complaintService';

export default function AllComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');

  // Drawer & Action Modal State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [actionErrorMsg, setActionErrorMsg] = useState('');

  // Interactive Action Forms inside Drawer
  const [activeModal, setActiveModal] = useState(null); // 'status' | 'assign' | 'remark'
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [assignDept, setAssignDept] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [newRemark, setNewRemark] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (severityFilter !== 'All') params.priority = severityFilter;
      if (zoneFilter !== 'All') params.zone = zoneFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await complaintService.getAllComplaints(params);
      if (res.data.success) {
        setComplaints(res.data.complaints);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, severityFilter, zoneFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const handleUpdateStatus = async (statusToSet = newStatus, noteToSet = statusNote) => {
    if (!selectedComplaint) return;
    try {
      setActionLoading(true);
      setActionSuccessMsg('');
      setActionErrorMsg('');
      const res = await complaintService.updateStatus(selectedComplaint._id || selectedComplaint.complaint_id, statusToSet, noteToSet);
      if (res.data.success) {
        setActionSuccessMsg(`Status updated to "${statusToSet}" successfully!`);
        setSelectedComplaint(res.data.complaint);
        setActiveModal(null);
        setStatusNote('');
        fetchComplaints();
      }
    } catch (err) {
      setActionErrorMsg(err.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedComplaint || !assignDept) return;
    try {
      setActionLoading(true);
      setActionSuccessMsg('');
      setActionErrorMsg('');
      const res = await complaintService.assignComplaint(selectedComplaint._id || selectedComplaint.complaint_id, {
        department: assignDept,
        note: assignNote
      });
      if (res.data.success) {
        setActionSuccessMsg(`Assigned to "${assignDept}" successfully!`);
        setSelectedComplaint(res.data.complaint);
        setActiveModal(null);
        setAssignNote('');
        fetchComplaints();
      }
    } catch (err) {
      setActionErrorMsg(err.response?.data?.message || 'Failed to assign department');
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
        setActionSuccessMsg('Internal note added successfully!');
        setSelectedComplaint(res.data.complaint);
        setActiveModal(null);
        setNewRemark('');
        fetchComplaints();
      }
    } catch (err) {
      setActionErrorMsg(err.response?.data?.message || 'Failed to add note');
    } finally {
      setActionLoading(false);
    }
  };

  const getSeverityBadge = (priority) => {
    switch (priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return 'badge danger';
      case 'In Progress': return 'badge warning';
      case 'Resolved': return 'badge success';
      case 'Closed': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Complaint Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> All Complaints</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">All Complaints</h1>
          <p className="page-subtitle">Review, prioritize, assign, and track live citizen complaints stored in MongoDB.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchComplaints} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards (Real Data from MongoDB) */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><MessageSquare size={18} className="text-primary"/></div>
          <div className="kpi-value">{stats.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Review</h3><AlertCircle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">{stats.pending}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><Clock size={18} className="text-warning"/></div>
          <div className="kpi-value text-warning">{stats.inProgress}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value text-success">{stats.resolved}</div>
        </div>
      </div>

      {/* Complaint Table Section */}
      <div className="dashboard-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <h3 className="panel-title">Complaint Register ({complaints.length})</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent', flexWrap: 'wrap', gap: '0.5rem' }}>
            <form onSubmit={handleSearchSubmit} className="navbar-search" style={{ width: '220px' }}>
              <Search size={16} className="text-muted" />
              <input 
                type="text" 
                placeholder="Search complaints..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
            <select 
              className="form-select" 
              value={severityFilter} 
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="All">Priority: All</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select 
              className="form-select" 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
            <select 
              className="form-select" 
              value={zoneFilter} 
              onChange={(e) => setZoneFilter(e.target.value)}
            >
              <option value="All">Zone: All</option>
              <option value="Central Zone">Central Zone</option>
              <option value="North Sector">North Sector</option>
              <option value="Downtown">Downtown</option>
              <option value="Westside">Westside</option>
            </select>
            <button className="btn btn-secondary" onClick={fetchComplaints} style={{ padding: '0.4rem 0.6rem' }}>
              <Filter size={16}/>
            </button>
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
            <button className="btn btn-secondary" onClick={fetchComplaints} style={{ marginTop: '0.5rem' }}>Try Again</button>
          </div>
        ) : complaints.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <MessageSquare size={36} style={{ opacity: 0.4, margin: '0 auto 1rem auto' }} />
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>No complaints found matching criteria.</p>
            <p style={{ fontSize: '0.85rem' }}>When citizens report issues or you adjust filters, they will appear here.</p>
          </div>
        ) : (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0, overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Zone / Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Department</th>
                  <th>Submitted By</th>
                  <th>Date</th>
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
                    <td>{cmp.zone || cmp.location}</td>
                    <td><span className={getSeverityBadge(cmp.priority)}>{cmp.priority || 'Medium'}</span></td>
                    <td><span className={getStatusBadge(cmp.status)}>{cmp.status}</span></td>
                    <td><span style={{ fontSize: '0.8rem', color: cmp.department === 'General / Unassigned' ? 'var(--text-muted)' : 'inherit' }}>{cmp.department}</span></td>
                    <td style={{ fontSize: '0.85rem' }}>{cmp.user?.full_name || 'Citizen'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(cmp.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} 
                        onClick={() => {
                          setSelectedComplaint(cmp);
                          setActiveModal(null);
                          setActionSuccessMsg('');
                          setActionErrorMsg('');
                        }}
                      >
                        Manage <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details & Action Management Drawer */}
      {selectedComplaint && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedComplaint(null); }}>
          <div className="drawer" style={{ width: '600px', maxWidth: '95vw', overflowY: 'auto' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Manage Complaint</h3>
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
                  <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.3rem' }}>{selectedComplaint.title}</h2>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {selectedComplaint.complaint_id} • Registered on {new Date(selectedComplaint.created_at).toLocaleString()}
                  </div>
                </div>
                <span className={getStatusBadge(selectedComplaint.status)} style={{ fontSize: '0.85rem', padding: '0.3rem 0.7rem' }}>
                  {selectedComplaint.status}
                </span>
              </div>
              
              {/* Primary Info Card */}
              <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {selectedComplaint.description}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedComplaint.category}</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority Level</label>
                    <span className={getSeverityBadge(selectedComplaint.priority)}>{selectedComplaint.priority || 'Medium'}</span>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{ display: 'inline' }} /> Location & Zone</label>
                    <div style={{ fontSize: '0.875rem' }}>{selectedComplaint.location} ({selectedComplaint.zone || 'Central Zone'})</div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><User size={12} style={{ display: 'inline' }} /> Submitter Details</label>
                    <div style={{ fontSize: '0.875rem' }}>
                      {selectedComplaint.user?.full_name || 'Citizen'}
                      {selectedComplaint.user?.mobile && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}> ({selectedComplaint.user.mobile})</span>}
                    </div>
                  </div>
                  <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.375rem', display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned Department</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.2rem', fontWeight: 600 }}>{selectedComplaint.department || 'General / Unassigned'}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned Officer</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.2rem', color: selectedComplaint.assigned_to ? 'inherit' : 'var(--text-muted)' }}>
                        {selectedComplaint.assigned_to?.full_name || 'Unassigned'}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedComplaint.coordinates?.lat && selectedComplaint.coordinates?.lng && (
                  <div style={{ height: '140px', width: '100%', borderRadius: '0.375rem', overflow: 'hidden', marginTop: '1rem' }}>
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
                    title="Click to view high-resolution photo"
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

              {/* Action Buttons Toolbar */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <button 
                  className={`btn ${activeModal === 'assign' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => setActiveModal(activeModal === 'assign' ? null : 'assign')}
                >
                  <Building size={14} /> Assign Dept
                </button>
                <button 
                  className={`btn ${activeModal === 'status' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setNewStatus(selectedComplaint.status);
                    setActiveModal(activeModal === 'status' ? null : 'status');
                  }}
                >
                  <RefreshCw size={14} /> Change Status
                </button>
                <button 
                  className={`btn ${activeModal === 'remark' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => setActiveModal(activeModal === 'remark' ? null : 'remark')}
                >
                  <Send size={14} /> Add Note
                </button>
                {selectedComplaint.status !== 'Resolved' && (
                  <button 
                    className="btn btn-primary"
                    style={{ background: 'var(--accent-success)', color: 'white', border: 'none', flex: 1 }}
                    onClick={() => handleUpdateStatus('Resolved', 'Complaint marked resolved by administrator.')}
                    disabled={actionLoading}
                  >
                    <CheckCircle2 size={14} /> Mark Resolved
                  </button>
                )}
              </div>

              {/* Collapsible Action Sub-Forms */}
              {activeModal === 'status' && (
                <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Update Status</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {['Pending', 'In Progress', 'Resolved', 'Closed'].map(st => (
                      <button 
                        key={st}
                        type="button"
                        className={`btn ${newStatus === st ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                        onClick={() => setNewStatus(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="text" 
                    placeholder="Resolution / status remarks (sent to citizen)..." 
                    className="form-input"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    style={{ marginBottom: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button className="btn btn-primary" onClick={() => handleUpdateStatus()} disabled={actionLoading}>
                      {actionLoading ? <Loader2 size={14} className="animate-spin" /> : 'Save Status'}
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'assign' && (
                <form onSubmit={handleAssign} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Assign Department</h4>
                  <select 
                    className="form-select" 
                    value={assignDept} 
                    onChange={(e) => setAssignDept(e.target.value)}
                    required
                    style={{ marginBottom: '0.75rem', width: '100%' }}
                  >
                    <option value="">Select Department...</option>
                    <option value="Roads and Infrastructure">Roads & Infrastructure</option>
                    <option value="Water Supply and Drainage">Water Supply & Drainage</option>
                    <option value="Solid Waste Management">Solid Waste Management</option>
                    <option value="Street Lighting & Electricity">Street Lighting & Electricity</option>
                    <option value="Public Safety and Traffic">Public Safety & Traffic</option>
                  </select>
                  <input 
                    type="text" 
                    placeholder="Assignment note or task instruction..." 
                    className="form-input"
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    style={{ marginBottom: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={actionLoading || !assignDept}>
                      {actionLoading ? <Loader2 size={14} className="animate-spin" /> : 'Confirm Assignment'}
                    </button>
                  </div>
                </form>
              )}

              {activeModal === 'remark' && (
                <form onSubmit={handleAddRemark} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Add Internal Note / Remark</h4>
                  <textarea 
                    rows={3} 
                    className="form-input"
                    placeholder="Enter inspection remarks or team update..."
                    value={newRemark}
                    onChange={(e) => setNewRemark(e.target.value)}
                    required
                    style={{ marginBottom: '0.75rem', width: '100%' }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={actionLoading || !newRemark.trim()}>
                      {actionLoading ? <Loader2 size={14} className="animate-spin" /> : 'Add Note'}
                    </button>
                  </div>
                </form>
              )}

              {/* Resolution & Timeline History */}
              <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>Audit Trail & Resolution History</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {selectedComplaint.updates && selectedComplaint.updates.length > 0 ? (
                  selectedComplaint.updates.map((upd, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '0.375rem', padding: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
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
                Close Drawer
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
