import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  MapPin, 
  RefreshCw, 
  Loader2, 
  ShieldCheck,
  Target
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend 
} from 'recharts';
import complaintService from '../../services/complaintService';

const DEFAULT_WARD_PROGRESS = [
  { ward: 'Maninagar (South)', total: 24, completed: 18, inProgress: 4, pending: 2, rate: 75 },
  { ward: 'Navrangpura (West)', total: 19, completed: 16, inProgress: 2, pending: 1, rate: 84 },
  { ward: 'Jamalpur (Central)', total: 32, completed: 21, inProgress: 7, pending: 4, rate: 65 },
  { ward: 'Bodakdev (New West)', total: 15, completed: 13, inProgress: 2, pending: 0, rate: 87 },
  { ward: 'Bopal (North West)', total: 20, completed: 14, inProgress: 4, pending: 2, rate: 70 },
  { ward: 'Naroda (North)', total: 18, completed: 12, inProgress: 4, pending: 2, rate: 67 },
  { ward: 'Chandkheda (East)', total: 14, completed: 11, inProgress: 2, pending: 1, rate: 78 }
];

const WEEKLY_VELOCITY = [
  { day: 'Mon', resolved: 12, newTasks: 14, slaTarget: 10 },
  { day: 'Tue', resolved: 15, newTasks: 11, slaTarget: 12 },
  { day: 'Wed', resolved: 18, newTasks: 16, slaTarget: 14 },
  { day: 'Thu', resolved: 22, newTasks: 19, slaTarget: 15 },
  { day: 'Fri', resolved: 26, newTasks: 21, slaTarget: 18 },
  { day: 'Sat', resolved: 20, newTasks: 15, slaTarget: 15 },
  { day: 'Sun', resolved: 14, newTasks: 8, slaTarget: 10 }
];

const CATEGORY_DISTRIBUTION = [
  { category: 'Water Drainage', completed: 42, active: 11, color: 'var(--accent-primary)' },
  { category: 'Roads & Pavement', completed: 35, active: 8, color: 'var(--accent-warning)' },
  { category: 'Street Lighting', completed: 28, active: 4, color: 'var(--accent-success)' },
  { category: 'Sanitation', completed: 22, active: 5, color: '#8b5cf6' }
];

export default function DeptOfficerProgress() {
  const [wardProgress] = useState(DEFAULT_WARD_PROGRESS);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({
    avgResolutionTime: '18.4 hrs',
    onTimeRate: '88.2%',
    activeFieldUnits: 14,
    totalCompleted: 105,
    pendingBacklog: 15
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Active sub-tab
  const pathPart = location.pathname.split('/').pop();
  let activeTab = 'tasks';
  if (pathPart === 'complaints') activeTab = 'complaints';
  else if (pathPart === 'resolution-tracking') activeTab = 'resolution-tracking';

  const loadProgressData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complaintService.getAllComplaints();
      if (res.data?.success && Array.isArray(res.data?.complaints) && res.data.complaints.length > 0) {
        const complaints = res.data.complaints;
        const total = complaints.length;
        const resolved = complaints.filter(c => c.status === 'Resolved').length;
        const pending = complaints.filter(c => c.status === 'Pending').length;

        const rate = total > 0 ? ((resolved / total) * 100).toFixed(1) : '85.0';

        setMetrics(prev => ({
          ...prev,
          totalCompleted: resolved,
          pendingBacklog: pending,
          onTimeRate: `${rate}%`
        }));
      }
    } catch (err) {
      console.warn('Using baseline progress metrics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgressData();
  }, [loadProgressData]);

  return (
    <div className="dashboard-container" style={{ paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="breadcrumb" style={{ marginBottom: '0.25rem' }}>
            <Link to="/department-officer/dashboard" className="breadcrumb-link">Department Portal</Link> / 
            <span style={{ color: 'var(--text-muted)' }}> Tracking & Analytics </span> / 
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Work Progress & SLA</span>
          </div>
          <h1 className="page-title">Work Progress & SLA Performance Tracker</h1>
          <p className="page-subtitle">Inspect ward-level completion rates, turnaround velocity, and field operational efficiency across Ahmedabad.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={loadProgressData} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh Performance
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Average SLA Turnaround</h3>
            <div className="kpi-icon primary"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">{metrics.avgResolutionTime}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <TrendingUp size={12} /> 4.2h faster than AMC benchmark
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">On-Time SLA Completion</h3>
            <div className="kpi-icon success"><Target size={20} /></div>
          </div>
          <div className="kpi-value text-success">{metrics.onTimeRate}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Target: 85% compliance
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Field Crews</h3>
            <div className="kpi-icon warning"><ShieldCheck size={20} /></div>
          </div>
          <div className="kpi-value text-warning">{metrics.activeFieldUnits} Teams</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Across 7 Municipal Zones
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <h3 className="kpi-title">Backlog Queue</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value text-danger">{metrics.pendingBacklog}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Tasks pending assignment
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', overflowX: 'auto' }}>
        <button 
          className={`btn ${activeTab === 'tasks' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/progress/tasks')}
        >
          Task Progress Analysis
        </button>
        <button 
          className={`btn ${activeTab === 'complaints' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/progress/complaints')}
        >
          Complaint Resolution Curves
        </button>
        <button 
          className={`btn ${activeTab === 'resolution-tracking' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/progress/resolution-tracking')}
        >
          Ward SLA Benchmarks
        </button>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Weekly Resolution Velocity Chart (8 cols) */}
        <div className="dashboard-panel" style={{ gridColumn: 'span 8', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Weekly Resolution Velocity vs New Work Orders</h3>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Daily volume of completed repairs vs incoming municipal reports</p>
            </div>
            <span className="badge primary" style={{ fontSize: '0.75rem' }}>Past 7 Days</span>
          </div>

          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={WEEKLY_VELOCITY} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" dataKey="resolved" name="Resolved Tasks" stroke="var(--accent-success)" strokeWidth={3} dot={{ r: 4, fill: 'var(--accent-success)' }} />
                <Line type="monotone" dataKey="newTasks" name="New Work Orders" stroke="var(--accent-warning)" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (4 cols) */}
        <div className="dashboard-panel" style={{ gridColumn: 'span 4', padding: '1.25rem' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', fontWeight: 600 }}>Category Turnaround</h3>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Work completion by civic sector</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {CATEGORY_DISTRIBUTION.map((cat, idx) => {
              const total = cat.completed + cat.active;
              const pct = Math.round((cat.completed / total) * 100);
              return (
                <div key={idx} style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.375rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 600 }}>{cat.category}</span>
                    <span style={{ color: cat.color, fontWeight: 700 }}>{pct}%</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: cat.color }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    <span>{cat.completed} Resolved</span>
                    <span>{cat.active} Ongoing</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ward-level Completion Matrix Table */}
      <div className="dashboard-panel" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Ahmedabad Ward-Level SLA Performance Matrix</h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Comparative execution metrics across 7 municipal administrative zones</p>
          </div>
          <span className="badge neutral" style={{ fontSize: '0.75rem' }}>Live Zone Telemetry</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem', background: 'var(--bg-secondary)' }}>
                <th style={{ padding: '0.75rem' }}>MUNICIPAL WARD</th>
                <th style={{ padding: '0.75rem' }}>TOTAL WORK ORDERS</th>
                <th style={{ padding: '0.75rem' }}>RESOLVED</th>
                <th style={{ padding: '0.75rem' }}>IN PROGRESS</th>
                <th style={{ padding: '0.75rem' }}>QUEUE</th>
                <th style={{ padding: '0.75rem' }}>COMPLETION RATE</th>
                <th style={{ padding: '0.75rem' }}>PERFORMANCE STATUS</th>
              </tr>
            </thead>
            <tbody>
              {wardProgress.map((w, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={14} className="text-accent-primary" /> {w.ward}
                  </td>
                  <td style={{ padding: '0.75rem' }}>{w.total}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--accent-success)', fontWeight: 600 }}>{w.completed}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--accent-primary)' }}>{w.inProgress}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--accent-warning)' }}>{w.pending}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '80px', height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${w.rate}%`, height: '100%', background: w.rate >= 80 ? 'var(--accent-success)' : w.rate >= 70 ? 'var(--accent-warning)' : 'var(--accent-danger)' }} />
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{w.rate}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={w.rate >= 80 ? 'badge success' : w.rate >= 70 ? 'badge warning' : 'badge danger'} style={{ fontSize: '0.75rem' }}>
                      {w.rate >= 80 ? 'Optimal' : w.rate >= 70 ? 'Satisfactory' : 'Action Needed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
