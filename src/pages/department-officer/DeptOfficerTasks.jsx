import React, { useState, useEffect, useCallback } from 'react';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Search, 
  Filter, 
  RefreshCw, 
  ChevronRight, 
  X, 
  Loader2, 
  Send, 
  Timer,
  Camera,
  Maximize2
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import complaintService from '../../services/complaintService';

const DEFAULT_TASKS = [
  {
    _id: 'tsk_001',
    complaint_id: 'TSK-10021',
    title: 'Emergency Pumping Unit Dispatch - Maninagar Subway',
    description: 'Deploy suction pumps at Maninagar railway underpass due to heavy monsoon runoff and 45cm water accumulation.',
    category: 'Water Drainage',
    priority: 'Critical',
    status: 'In Progress',
    zone: 'South Zone - Maninagar',
    location: 'Maninagar Railway Underpass, Ahmedabad',
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    assigned_to_name: 'Field Crew Alpha',
    sla_hours: 12,
    coordinates: { lat: 22.9985, lng: 72.6035 }
  },
  {
    _id: 'tsk_002',
    complaint_id: 'TSK-10022',
    title: 'Primary Stormwater Drain Desilting - Navrangpura',
    description: 'Clear tree branches and silt blocking the main stormwater intake grate near Vijay Cross Roads.',
    category: 'Water Drainage',
    priority: 'High',
    status: 'Pending',
    zone: 'West Zone - Navrangpura',
    location: 'Near Vijay Cross Roads, Navrangpura, Ahmedabad',
    created_at: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    assigned_to_name: 'Ward 4 Sanitation Crew',
    sla_hours: 24,
    coordinates: { lat: 23.0372, lng: 72.5521 }
  },
  {
    _id: 'tsk_003',
    complaint_id: 'TSK-10023',
    title: 'Asphalt Pothole Patchwork - SG Highway Bodakdev',
    description: 'Hot-mix bituminous asphalt patch needed for deep pothole cluster on SG Highway service road.',
    category: 'Roads & Pavement',
    priority: 'Medium',
    status: 'In Progress',
    zone: 'New West - Bodakdev',
    location: 'SG Highway, Opp Iscon Mega Mall, Bodakdev',
    created_at: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
    assigned_to_name: 'Road Maintenance Unit 2',
    sla_hours: 48,
    coordinates: { lat: 23.0298, lng: 72.5065 }
  },
  {
    _id: 'tsk_004',
    complaint_id: 'TSK-10024',
    title: 'Replacement of Faulty Streetlight Circuit - Bopal',
    description: 'Replace burned out 150W LED luminaire and reset breaker in feeder pillar near South Bopal junction.',
    category: 'Street Lighting',
    priority: 'Low',
    status: 'Resolved',
    zone: 'North West - Bopal',
    location: 'South Bopal Ring Road Junction',
    created_at: new Date(Date.now() - 52 * 3600 * 1000).toISOString(),
    assigned_to_name: 'Electrical Team Delta',
    sla_hours: 72,
    coordinates: { lat: 23.0345, lng: 72.4632 }
  }
];

export default function DeptOfficerTasks() {
  const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  
  // Remarks & status actions
  const [actionLoading, setActionLoading] = useState(false);
  const [newRemark, setNewRemark] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  // Live Polling & Photo Lightbox
  const [autoSync, setAutoSync] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Detect active tab from pathname
  const pathPart = location.pathname.split('/').pop();
  let activeTab = 'all';
  if (pathPart === 'assigned') activeTab = 'assigned';
  else if (pathPart === 'in-progress') activeTab = 'in-progress';
  else if (pathPart === 'completed') activeTab = 'completed';

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complaintService.getAllComplaints();
      if (res.data?.success && Array.isArray(res.data?.complaints) && res.data.complaints.length > 0) {
        const mapped = res.data.complaints.map((c, i) => {
          let sla = 48;
          if (c.priority === 'Critical') sla = 12;
          else if (c.priority === 'High') sla = 24;
          else if (c.priority === 'Low') sla = 72;

          return {
            _id: c._id || `tsk_${i}`,
            complaint_id: c.complaint_id || `TSK-${10000 + i}`,
            title: c.title,
            description: c.description,
            category: c.category || 'General Civic',
            priority: c.priority || 'Medium',
            status: c.status || 'Pending',
            zone: c.zone || 'Central Zone',
            location: c.location || 'Ahmedabad Municipal Ward',
            created_at: c.created_at || new Date().toISOString(),
            assigned_to_name: c.assigned_to?.full_name || 'Department Officer Team',
            sla_hours: sla,
            photo_url: c.photo_url || c.photo || null,
            coordinates: c.coordinates?.lat ? c.coordinates : { lat: 23.0225, lng: 72.5714 },
            remarks: c.remarks || c.updates || []
          };
        });
        setTasks(mapped);
      }
    } catch (err) {
      console.warn('Using baseline tasks due to fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => {
      loadTasks();
    }, 30000);
    return () => clearInterval(interval);
  }, [autoSync, loadTasks]);

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedTask) return;
    setActionLoading(true);
    setActionSuccess('');
    setActionError('');
    try {
      const id = selectedTask._id || selectedTask.complaint_id;
      const res = await complaintService.updateStatus(id, newStatus, `Task status updated to ${newStatus} by Field Supervisor.`);
      if (res.data?.success) {
        setActionSuccess(`Task marked as ${newStatus}!`);
        setSelectedTask(prev => ({ ...prev, status: newStatus }));
        setTasks(prev => prev.map(t => (t._id === id || t.complaint_id === id ? { ...t, status: newStatus } : t)));
      } else {
        // Local state update fallback
        setSelectedTask(prev => ({ ...prev, status: newStatus }));
        setTasks(prev => prev.map(t => (t._id === id || t.complaint_id === id ? { ...t, status: newStatus } : t)));
        setActionSuccess(`Task marked as ${newStatus}!`);
      }
    } catch {
      // Local state fallback
      const id = selectedTask._id || selectedTask.complaint_id;
      setSelectedTask(prev => ({ ...prev, status: newStatus }));
      setTasks(prev => prev.map(t => (t._id === id || t.complaint_id === id ? { ...t, status: newStatus } : t)));
      setActionSuccess(`Task marked as ${newStatus}!`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!selectedTask || !newRemark.trim()) return;
    setActionLoading(true);
    setActionSuccess('');
    setActionError('');
    try {
      const id = selectedTask._id || selectedTask.complaint_id;
      await complaintService.addRemark(id, newRemark.trim());
      const remarkEntry = {
        text: newRemark.trim(),
        author: 'Department Officer',
        date: new Date().toISOString()
      };
      setSelectedTask(prev => ({
        ...prev,
        remarks: [...(prev.remarks || []), remarkEntry]
      }));
      setNewRemark('');
      setActionSuccess('Field observation logged successfully!');
    } catch {
      const remarkEntry = {
        text: newRemark.trim(),
        author: 'Department Officer',
        date: new Date().toISOString()
      };
      setSelectedTask(prev => ({
        ...prev,
        remarks: [...(prev.remarks || []), remarkEntry]
      }));
      setNewRemark('');
      setActionSuccess('Field observation logged locally.');
    } finally {
      setActionLoading(false);
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Resolved': return 'badge success';
      case 'In Progress': return 'badge primary';
      case 'Pending': return 'badge warning';
      default: return 'badge neutral';
    }
  };

  const [currentTime] = useState(() => Date.now());

  const calculateSLA = (task) => {
    if (task.status === 'Resolved') return { label: 'Completed', color: 'var(--accent-success)', isOverdue: false };
    const created = new Date(task.created_at).getTime();
    const elapsedHours = (currentTime - created) / (1000 * 3600);
    const remaining = task.sla_hours - elapsedHours;
    if (remaining <= 0) {
      return { label: `Overdue by ${Math.abs(Math.round(remaining))}h`, color: 'var(--accent-danger)', isOverdue: true };
    }
    if (remaining < 6) {
      return { label: `${Math.round(remaining)}h remaining (Urgent)`, color: 'var(--accent-warning)', isOverdue: false };
    }
    return { label: `${Math.round(remaining)}h remaining`, color: 'var(--accent-primary)', isOverdue: false };
  };

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    // Tab filter
    if (activeTab === 'assigned' && t.status !== 'Pending') return false;
    if (activeTab === 'in-progress' && t.status !== 'In Progress') return false;
    if (activeTab === 'completed' && t.status !== 'Resolved') return false;

    // Priority filter
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.complaint_id.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCount = tasks.length;
  const assignedCount = tasks.filter(t => t.status === 'Pending').length;
  const inProgressCount = tasks.filter(t => t.status === 'In Progress').length;
  const completedCount = tasks.filter(t => t.status === 'Resolved').length;

  return (
    <div className="dashboard-container" style={{ paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="breadcrumb" style={{ marginBottom: '0.25rem' }}>
            <Link to="/department-officer/dashboard" className="breadcrumb-link">Department Portal</Link> / 
            <span style={{ color: 'var(--text-muted)' }}> Work Orders </span> / 
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Task Management</span>
          </div>
          <h1 className="page-title">Field Task & Work Order Management</h1>
          <p className="page-subtitle">Track, execute, and certify municipal maintenance operations, desilting runs, and infrastructure repairs.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button 
            type="button"
            className={`btn ${autoSync ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => setAutoSync(!autoSync)}
            style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
            title={autoSync ? "Auto-sync active every 30 seconds. Click to pause." : "Auto-sync paused. Click to enable."}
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
          <button className="btn btn-secondary" onClick={loadTasks} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh Tasks
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/tasks')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Department Tasks</h3>
            <div className="kpi-icon neutral"><ClipboardList size={20} /></div>
          </div>
          <div className="kpi-value">{totalCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/tasks/assigned')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Assigned (Queue)</h3>
            <div className="kpi-icon warning"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">{assignedCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/tasks/in-progress')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">In Progress (Field Work)</h3>
            <div className="kpi-icon primary"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">{inProgressCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/tasks/completed')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Completed & Verified</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value">{completedCount}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', overflowX: 'auto' }}>
        <button 
          className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/tasks')}
        >
          All Tasks ({totalCount})
        </button>
        <button 
          className={`btn ${activeTab === 'assigned' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/tasks/assigned')}
        >
          Assigned Tasks ({assignedCount})
        </button>
        <button 
          className={`btn ${activeTab === 'in-progress' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/tasks/in-progress')}
        >
          In Progress ({inProgressCount})
        </button>
        <button 
          className={`btn ${activeTab === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/tasks/completed')}
        >
          Completed ({completedCount})
        </button>
      </div>

      {/* Filters Bar */}
      <div className="dashboard-panel" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 300px' }}>
          <Search size={16} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search by task title, ID, ward, or location..." 
            className="form-input" 
            style={{ width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Filter size={14} /> Priority:
          </div>
          <select 
            className="form-select" 
            style={{ width: '130px', fontSize: '0.85rem', padding: '0.35rem 0.6rem' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Task Table */}
      <div className="dashboard-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem', background: 'var(--bg-secondary)' }}>
                <th style={{ padding: '0.85rem' }}>TASK ID</th>
                <th style={{ padding: '0.85rem' }}>TASK TITLE & CATEGORY</th>
                <th style={{ padding: '0.85rem' }}>WARD / LOCATION</th>
                <th style={{ padding: '0.85rem' }}>PRIORITY</th>
                <th style={{ padding: '0.85rem' }}>STATUS</th>
                <th style={{ padding: '0.85rem' }}>SLA DEADLINE</th>
                <th style={{ padding: '0.85rem', textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No tasks found matching the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredTasks.map(task => {
                  const sla = calculateSLA(task);
                  return (
                    <tr key={task._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                      <td style={{ padding: '0.85rem', fontFamily: 'monospace', fontWeight: 600 }}>{task.complaint_id}</td>
                      <td style={{ padding: '0.85rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                          <span>{task.title}</span>
                          {Boolean(task.photo_url) && (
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
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{task.category}</div>
                      </td>
                      <td style={{ padding: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}>
                          <MapPin size={13} className="text-accent-primary" />
                          <span>{task.zone}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{task.location}</div>
                      </td>
                      <td style={{ padding: '0.85rem' }}>
                        <span className={getPriorityBadgeClass(task.priority)} style={{ fontSize: '0.75rem' }}>
                          {task.priority}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem' }}>
                        <span className={getStatusBadgeClass(task.status)} style={{ fontSize: '0.75rem' }}>
                          {task.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: sla.color, fontWeight: 600 }}>
                          <Timer size={13} /> {sla.label}
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => setSelectedTask(task)}
                        >
                          View Work Order <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Details & Action Drawer */}
      {selectedTask && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedTask(null); }}>
          <div className="drawer" style={{ width: '560px', maxWidth: '95vw' }}>
            <div className="drawer-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge neutral" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>{selectedTask.complaint_id}</span>
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Field Work Order Details</h3>
              </div>
              <button className="action-btn" onClick={() => setSelectedTask(null)}><X size={20} /></button>
            </div>

            <div className="drawer-content" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {actionSuccess && (
                <div style={{ padding: '0.75rem', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--accent-success)', borderRadius: '0.375rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} /> {actionSuccess}
                </div>
              )}
              {actionError && (
                <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', borderRadius: '0.375rem', fontSize: '0.85rem' }}>
                  {actionError}
                </div>
              )}

              {/* Title & Description */}
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', fontWeight: 600 }}>{selectedTask.title}</h4>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {selectedTask.description}
                </p>
              </div>

              {/* Status & Priority Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current Status</div>
                  <div style={{ marginTop: '0.25rem' }}>
                    <span className={getStatusBadgeClass(selectedTask.status)}>{selectedTask.status}</span>
                  </div>
                </div>

                <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority & Urgency</div>
                  <div style={{ marginTop: '0.25rem' }}>
                    <span className={getPriorityBadgeClass(selectedTask.priority)}>{selectedTask.priority}</span>
                  </div>
                </div>
              </div>

              {/* Location details & Map preview */}
              <div style={{ background: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                  <MapPin size={15} className="text-accent-primary" /> Location & Ward
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{selectedTask.location}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Zone: {selectedTask.zone}</div>

                {selectedTask.coordinates && (
                  <div style={{ height: '160px', width: '100%', borderRadius: '0.375rem', overflow: 'hidden', marginTop: '0.75rem', border: '1px solid var(--border-color)' }}>
                    <MapContainer 
                      center={[selectedTask.coordinates.lat || 23.0225, selectedTask.coordinates.lng || 72.5714]} 
                      zoom={14} 
                      style={{ height: '100%', width: '100%' }} 
                      zoomControl={false}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[selectedTask.coordinates.lat || 23.0225, selectedTask.coordinates.lng || 72.5714]} />
                    </MapContainer>
                  </div>
                )}
              </div>

              {/* Citizen Field Evidence Photo */}
              {selectedTask.photo_url && (
                <div style={{ background: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600 }}>
                      <Camera size={15} className="text-accent-primary" /> Citizen Field Evidence Photo
                    </div>
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                      onClick={() => setPreviewImage(selectedTask.photo_url)}
                    >
                      <Maximize2 size={12} /> Expand
                    </button>
                  </div>
                  <div 
                    style={{ 
                      maxHeight: '240px', 
                      borderRadius: '0.375rem', 
                      overflow: 'hidden', 
                      background: '#090d16', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: '1px solid var(--border-color)'
                    }}
                    onClick={() => setPreviewImage(selectedTask.photo_url)}
                    title="Click to view full size"
                  >
                    <img 
                      src={selectedTask.photo_url} 
                      alt="Citizen task evidence" 
                      style={{ maxHeight: '240px', maxWidth: '100%', objectFit: 'contain' }} 
                    />
                  </div>
                  <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                    Field evidence uploaded by citizen during report
                  </p>
                </div>
              )}

              {/* Action Buttons: Status Change */}
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Change Work Order Status
                </h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ flex: 1, padding: '0.5rem' }}
                    onClick={() => handleStatusUpdate('In Progress')}
                    disabled={actionLoading || selectedTask.status === 'In Progress'}
                  >
                    Start Work (In Progress)
                  </button>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.5rem' }}
                    onClick={() => handleStatusUpdate('Resolved')}
                    disabled={actionLoading || selectedTask.status === 'Resolved'}
                  >
                    Certify Resolved
                  </button>
                </div>
              </div>

              {/* Log Field Observation / Remark */}
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Add Field Inspection Note
                </h4>
                <form onSubmit={handleAddRemark} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <textarea 
                    className="form-input" 
                    rows="3" 
                    placeholder="Enter on-site remarks (e.g. Pump deployed at subway, drainage inlet cleared, asphalt cure time 2h)..." 
                    value={newRemark}
                    onChange={(e) => setNewRemark(e.target.value)}
                    disabled={actionLoading}
                    required
                  />
                  <button 
                    type="submit" 
                    className="btn btn-secondary" 
                    style={{ alignSelf: 'flex-end', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                    disabled={actionLoading || !newRemark.trim()}
                  >
                    {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Log Observation
                  </button>
                </form>
              </div>

              {/* Previous Remarks list */}
              {selectedTask.remarks && selectedTask.remarks.length > 0 && (
                <div>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Activity History & Remarks
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {selectedTask.remarks.map((r, i) => (
                      <div key={i} style={{ background: 'var(--bg-secondary)', padding: '0.6rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                          <span>{r.author || 'Officer'}</span>
                          <span>{r.date ? new Date(r.date).toLocaleTimeString() : 'Recent'}</span>
                        </div>
                        <div>{r.text || r.remark}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
