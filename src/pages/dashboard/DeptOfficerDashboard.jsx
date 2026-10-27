import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ClipboardList, 
  AlertTriangle, 
  BellRing, 
  MessageSquareWarning, 
  CheckCircle,
  ArrowRight,
  Clock,
  TrendingUp,
  Activity,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useAuth } from '../../context/AuthContext.jsx';

// Demo Data
const resolutionTrendData = [
  { day: 'Mon', resolved: 5, pending: 8, inProgress: 3 },
  { day: 'Tue', resolved: 7, pending: 6, inProgress: 4 },
  { day: 'Wed', resolved: 10, pending: 5, inProgress: 6 },
  { day: 'Thu', resolved: 8, pending: 7, inProgress: 5 },
  { day: 'Fri', resolved: 12, pending: 4, inProgress: 7 },
  { day: 'Sat', resolved: 4, pending: 3, inProgress: 4 },
  { day: 'Sun', resolved: 2, pending: 4, inProgress: 2 },
];

const mockComplaints = [
  { id: 'CMP-8001', title: 'Pothole on Main St', category: 'Roads and Potholes', zone: 'Downtown Center', priority: 'Medium', status: 'Pending', submittedAt: '2 hours ago' },
  { id: 'CMP-8002', title: 'Broken Sidewalk', category: 'Roads and Potholes', zone: 'North Sector', priority: 'Low', status: 'In Progress', submittedAt: '1 day ago' },
  { id: 'CMP-8003', title: 'Traffic Signal Outage', category: 'Roads and Infrastructure', zone: 'Westside Residential', priority: 'High', status: 'Pending', submittedAt: '3 hours ago' },
  { id: 'CMP-8004', title: 'Sinkhole Forming', category: 'Roads and Potholes', zone: 'Industrial Park', priority: 'Critical', status: 'In Progress', submittedAt: '4 hours ago' }
];

export default function DeptOfficerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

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
    <div className="dashboard-container">
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Department Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.full_name || 'Officer'}. Track department-assigned complaints, tasks, and resolution progress.</p>
        </div>
        <div className="text-sm text-muted">
          Assigned Dept: Roads and Infrastructure | Date: {new Date().toLocaleDateString()}
        </div>
      </div>

      <div className="dashboard-grid">
        {/* KPI Cards (6 cards) */}
        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/complaints')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Assigned Complaints</h3>
            <div className="kpi-icon primary"><MessageSquareWarning size={20} /></div>
          </div>
          <div className="kpi-value">42</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/complaints/pending')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Pending Complaints</h3>
            <div className="kpi-icon warning"><Clock size={20} /></div>
          </div>
          <div className="kpi-value">12</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/complaints/in-progress')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">In Progress</h3>
            <div className="kpi-icon primary"><RefreshCw size={20} /></div>
          </div>
          <div className="kpi-value">8</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/complaints/resolved')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved</h3>
            <div className="kpi-icon success"><CheckCircle size={20} /></div>
          </div>
          <div className="kpi-value">22</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/tasks')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Active Tasks</h3>
            <div className="kpi-icon primary"><ClipboardList size={20} /></div>
          </div>
          <div className="kpi-value">18</div>
        </div>

        <div className="col-span-2 kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/alerts/high-priority')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">High-Priority Alerts</h3>
            <div className="kpi-icon danger"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value">3</div>
        </div>

        {/* Recent Complaints Table */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">Recent Assigned Complaints</h3>
            <Link to="/department-officer/complaints" className="text-sm text-accent-primary hover:underline flex items-center gap-1">
              View All Complaints <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockComplaints.map(cmp => (
                  <tr key={cmp.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cmp.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{cmp.title}</td>
                    <td style={{ fontSize: '0.85rem' }}>{cmp.category}</td>
                    <td style={{ fontSize: '0.85rem' }}>{cmp.zone}</td>
                    <td><span className={getPriorityBadge(cmp.priority)} style={{ fontSize: '0.75rem' }}>{cmp.priority}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cmp.submittedAt}</td>
                    <td><span className={getStatusBadge(cmp.status)} style={{ fontSize: '0.75rem' }}>{cmp.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => navigate('/department-officer/complaints')}>
                        Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Alerts */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">Department Alerts</h3>
            <Link to="/department-officer/alerts" className="text-sm text-accent-primary hover:underline flex items-center gap-1">
              All Alerts <ArrowRight size={14} />
            </Link>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="alert-list">
              {[
                { title: 'Severe Flooding Risk', priority: 'Critical', zone: 'Westside Residential', time: '1 hour ago', status: 'Active', color: 'var(--accent-danger)' },
                { title: 'Road Subsidence Warning', priority: 'High', zone: 'Industrial Park', time: '3 hours ago', status: 'Active', color: 'var(--accent-warning)' },
                { title: 'Scheduled Power Outage', priority: 'Medium', zone: 'North Sector', time: '1 day ago', status: 'Acknowledged', color: 'var(--accent-primary)' }
              ].map((alert, i) => (
                <div key={i} className="alert-item" style={{ borderLeft: `3px solid ${alert.color}`, background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.25rem', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{alert.title}</h4>
                    <span className={getPriorityBadge(alert.priority)} style={{ fontSize: '0.7rem' }}>{alert.priority}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Location: {alert.zone}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>{alert.time}</span>
                    <span style={{ fontWeight: 500 }}>{alert.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Work Progress Chart */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title">Work Progress</h3>
            <Link to="/department-officer/progress/tasks" className="text-sm text-accent-primary hover:underline">Details</Link>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={resolutionTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-success)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-success)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-warning)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-warning)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorInProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
                <Legend />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="var(--accent-success)" strokeWidth={3} fillOpacity={1} fill="url(#colorResolved)" />
                <Area type="monotone" dataKey="inProgress" name="In Progress" stroke="var(--accent-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorInProgress)" />
                <Area type="monotone" dataKey="pending" name="Pending" stroke="var(--accent-warning)" strokeWidth={3} fillOpacity={1} fill="url(#colorPending)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Department Activity</h3>
          </div>
          <div className="panel-content" style={{ overflowY: 'auto', maxHeight: '300px' }}>
            <div className="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { title: 'Complaint Resolved', desc: 'Crosswalk repainting completed at University District.', time: '1 hour ago', icon: CheckCircle, color: 'var(--accent-success)' },
                { title: 'Task Status Updated', desc: 'Sinkhole inspection changed to In Progress.', time: '2 hours ago', icon: RefreshCw, color: 'var(--accent-primary)' },
                { title: 'New Complaint Assigned', desc: 'Traffic signal outage in Westside Residential.', time: '3 hours ago', icon: MessageSquareWarning, color: 'var(--accent-warning)' },
                { title: 'Alert Acknowledged', desc: 'Road subsidence warning acknowledged by supervisor.', time: '4 hours ago', icon: BellRing, color: 'var(--accent-primary)' }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                <div key={i} className="timeline-item" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="timeline-icon" style={{ backgroundColor: `${item.color}20`, color: item.color, padding: '0.5rem', borderRadius: '50%' }}>
                    <Icon size={16} />
                  </div>
                  <div className="timeline-content" style={{ flex: 1 }}>
                    <div className="timeline-title" style={{ fontWeight: 500 }}>{item.title}</div>
                    <div className="timeline-desc" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>{item.desc}</div>
                    <div className="timeline-time" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.time}</div>
                  </div>
                </div>
              )})}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
