import React, { useState, useEffect, useCallback } from 'react';
import { Search, Clock, MapPin, ChevronRight, X, Activity, CheckCircle, RefreshCw, AlertTriangle, Loader2, PlusCircle, MessageSquareWarning, Camera, Maximize2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import api from '../../services/api';

export default function CitizenComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab = location.pathname.split('/').pop();
  let activeTab = 'All Complaints';
  if (currentTab === 'pending') activeTab = 'Pending';
  else if (currentTab === 'in-progress') activeTab = 'In Progress';
  else if (currentTab === 'resolved') activeTab = 'Resolved';

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/complaints/my');
      if (res.data?.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error('Failed to load citizen complaints:', err);
      setError('Failed to load complaints. Please try again.');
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

  const filteredComplaints = complaints.filter(cmp => {
    if (activeTab !== 'All Complaints' && cmp.status !== activeTab) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        (cmp.title && cmp.title.toLowerCase().includes(term)) ||
        (cmp.complaint_id && cmp.complaint_id.toLowerCase().includes(term)) ||
        (cmp.category && cmp.category.toLowerCase().includes(term)) ||
        (cmp.location && cmp.location.toLowerCase().includes(term))
      );
    }
    return true;
  });

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">Track the status of your reported issues.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/citizen/report-issue')}>
          <PlusCircle size={16} /> Report a New Issue
        </button>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Complaints</h3>
            <div className="kpi-icon neutral"><Activity size={20} /></div>
          </div>
          <div className="kpi-value">{complaints.length}</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending</h3>
            <div className="kpi-icon warning"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">{complaints.filter(c => c.status === 'Pending').length}</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">In Progress</h3>
            <div className="kpi-icon primary"><RefreshCw size={20} /></div>
          </div>
          <div className="kpi-value">{complaints.filter(c => c.status === 'In Progress').length}</div>
        </div>
        <div className="col-span-3 kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved</h3>
            <div className="kpi-icon success"><CheckCircle size={20} /></div>
          </div>
          <div className="kpi-value">{complaints.filter(c => c.status === 'Resolved').length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', overflowX: 'auto' }}>
        <Link to="/citizen/complaints" className={`sidebar-link ${activeTab === 'All Complaints' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>All My Complaints</Link>
        <Link to="/citizen/complaints/pending" className={`sidebar-link ${activeTab === 'Pending' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>Pending</Link>
        <Link to="/citizen/complaints/in-progress" className={`sidebar-link ${activeTab === 'In Progress' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>In Progress</Link>
        <Link to="/citizen/complaints/resolved" className={`sidebar-link ${activeTab === 'Resolved' ? 'active' : ''}`} style={{ background: 'transparent', padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>Resolved</Link>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <h3 className="panel-title">{activeTab} ({filteredComplaints.length})</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent', flexWrap: 'wrap' }}>
             <div className="navbar-search" style={{ width: '250px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search ID, title, category..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
             </div>
          </div>
        </div>
        
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={32} className="animate-spin mx-auto mb-2 text-accent-primary" />
            <p>Loading complaints...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <AlertTriangle size={32} className="mx-auto mb-2 text-accent-danger" />
            <p>{error}</p>
            <button className="btn btn-secondary mt-2" onClick={fetchComplaints}>Retry</button>
          </div>
        ) : (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Issue</th>
                  <th>Location</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.length > 0 ? filteredComplaints.map(cmp => (
                  <tr key={cmp._id}>
                    <td style={{ color: 'var(--text-muted)' }}>{cmp.complaint_id}</td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                        <span>{cmp.title}</span>
                        {Boolean(cmp.photo_url || cmp.photo) && (
                          <span 
                            title="Evidence Photo Attached"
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
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cmp.category}</div>
                    </td>
                    <td>{cmp.location}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(cmp.created_at).toLocaleDateString()}</td>
                    <td><span className={getStatusBadge(cmp.status)}>{cmp.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedComplaint(cmp)}>
                        View Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                         <MessageSquareWarning size={32} style={{ opacity: 0.5 }} />
                         <p style={{ margin: 0 }}>No {activeTab.toLowerCase()} found.</p>
                         {activeTab === 'All Complaints' && (
                           <button className="btn btn-primary" onClick={() => navigate('/citizen/report-issue')}>
                             <PlusCircle size={16} /> Report Your First Issue
                           </button>
                         )}
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Drawer */}
      {selectedComplaint && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedComplaint(null) }}>
          <div className="drawer" style={{ width: '550px', maxWidth: '100%', overflowY: 'auto' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Complaint Details</h3>
              <button className="action-btn" onClick={() => setSelectedComplaint(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedComplaint.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedComplaint.complaint_id}</div>
                 </div>
                 <span className={getStatusBadge(selectedComplaint.status)}>{selectedComplaint.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                   {selectedComplaint.description}
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedComplaint.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Location</label>
                     <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>{selectedComplaint.location}</div>
                     {selectedComplaint.coordinates && selectedComplaint.coordinates.lat && (
                       <div style={{ height: '100px', width: '100%', borderRadius: '0.25rem', overflow: 'hidden' }}>
                         <MapContainer center={[selectedComplaint.coordinates.lat, selectedComplaint.coordinates.lng]} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false} attributionControl={false}>
                           <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                           <Marker position={[selectedComplaint.coordinates.lat, selectedComplaint.coordinates.lng]} />
                         </MapContainer>
                       </div>
                     )}
                   </div>
                 </div>
               </div>

               {/* Evidence Photo */}
               {(selectedComplaint.photo_url || selectedComplaint.photo) && (
                 <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                     <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                       <Camera size={15} style={{ color: 'var(--accent-primary)' }} /> Citizen Evidence Photo
                     </label>
                     <button 
                       type="button"
                       className="btn btn-secondary"
                       style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                       onClick={() => setPreviewImage(selectedComplaint.photo_url || selectedComplaint.photo)}
                     >
                       <Maximize2 size={12} /> Full Screen
                     </button>
                   </div>
                   <div 
                     style={{ 
                       maxHeight: '260px', 
                       borderRadius: '0.375rem', 
                       overflow: 'hidden', 
                       background: '#0a0f1d', 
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
                       alt="Citizen issue evidence" 
                       style={{ maxHeight: '260px', maxWidth: '100%', objectFit: 'contain' }} 
                     />
                   </div>
                   <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                     Captured by citizen at the time of reporting
                   </p>
                 </div>
               )}

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Status Timeline</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                 <div className="timeline-item" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                   <div className="timeline-icon" style={{ backgroundColor: `var(--accent-primary)20`, color: 'var(--accent-primary)', padding: '0.5rem', borderRadius: '50%' }}>
                     <Activity size={16} />
                   </div>
                   <div className="timeline-content" style={{ flex: 1 }}>
                     <div className="timeline-title" style={{ fontWeight: 500, fontSize: '0.9rem' }}>Complaint Submitted</div>
                     <div className="timeline-time" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(selectedComplaint.created_at).toLocaleString()}</div>
                   </div>
                 </div>
                 
                 {selectedComplaint.updates && selectedComplaint.updates.length > 0 ? selectedComplaint.updates.map((update, idx) => (
                   <div key={idx} className="timeline-item" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                     <div className="timeline-icon" style={{ backgroundColor: `var(--accent-success)20`, color: 'var(--accent-success)', padding: '0.5rem', borderRadius: '50%' }}>
                       <CheckCircle size={16} />
                     </div>
                     <div className="timeline-content" style={{ flex: 1 }}>
                       <div className="timeline-title" style={{ fontWeight: 500, fontSize: '0.9rem' }}>{update.text}</div>
                       <div className="timeline-time" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(update.date).toLocaleString()}</div>
                     </div>
                   </div>
                 )) : null}

                 {selectedComplaint.status === 'Pending' && (
                   <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginLeft: '3rem' }}>
                     Waiting for department assignment...
                   </div>
                 )}
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button className="btn btn-secondary" style={{ flex: '1 1 100%' }} onClick={() => setSelectedComplaint(null)}>Close</button>
               </div>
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
                <Camera size={16} className="text-accent-primary" /> Citizen Evidence Photo Preview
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
