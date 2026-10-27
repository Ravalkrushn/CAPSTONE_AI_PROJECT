import React, { useState } from 'react';
import { RefreshCw, Calendar, TrendingUp, AlertTriangle, CheckCircle2, MessageSquare, Activity, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const activityData = [
  { name: 'Mon', Complaints: 120, Alerts: 15 },
  { name: 'Tue', Complaints: 132, Alerts: 18 },
  { name: 'Wed', Complaints: 101, Alerts: 12 },
  { name: 'Thu', Complaints: 145, Alerts: 20 },
  { name: 'Fri', Complaints: 150, Alerts: 22 },
  { name: 'Sat', Complaints: 90, Alerts: 8 },
  { name: 'Sun', Complaints: 85, Alerts: 5 },
];

const categoryData = [
  { name: 'Traffic', value: 400 },
  { name: 'Water', value: 300 },
  { name: 'Waste', value: 300 },
  { name: 'Power', value: 200 },
];
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const zoneData = [
  { name: 'Downtown', openComplaints: 45, activeAlerts: 12 },
  { name: 'North', openComplaints: 30, activeAlerts: 5 },
  { name: 'South', openComplaints: 25, activeAlerts: 3 },
  { name: 'East', openComplaints: 60, activeAlerts: 15 },
];

const resolutionData = [
  { name: 'Week 1', Submitted: 400, Resolved: 240 },
  { name: 'Week 2', Submitted: 300, Resolved: 290 },
  { name: 'Week 3', Submitted: 350, Resolved: 320 },
  { name: 'Week 4', Submitted: 280, Resolved: 300 },
];

const mockZoneTable = [
  { name: 'Downtown', total: 1250, open: 45, resolved: 1100, activeAlerts: 12, criticalAlerts: 3, rate: '88%' },
  { name: 'East Side', total: 980, open: 60, resolved: 850, activeAlerts: 15, criticalAlerts: 5, rate: '86%' },
  { name: 'North Sector', total: 640, open: 30, resolved: 590, activeAlerts: 5, criticalAlerts: 0, rate: '92%' },
  { name: 'South District', total: 720, open: 25, resolved: 650, activeAlerts: 3, criticalAlerts: 1, rate: '90%' },
];

export default function CityAnalytics() {
  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> City Analytics</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">City Analytics</h1>
          <p className="page-subtitle">Monitor citywide conditions, urban service performance, and operational trends.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
          </select>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><MessageSquare size={16} className="text-primary"/></div>
          <div className="kpi-value">3,590</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '0.25rem' }}>+5% from last period</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={16} className="text-success"/></div>
          <div className="kpi-value">3,190</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Alerts</h3><Activity size={16} className="text-warning"/></div>
          <div className="kpi-value">35</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High-Priority Alerts</h3><AlertTriangle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">9</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Zones</h3><MapPin size={16} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Avg Resolution</h3><Clock size={16} className="text-primary"/></div>
          <div className="kpi-value">2.4 Days</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '0.25rem' }}>-12% (Faster)</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Citywide Activity Trend */}
        <div className="col-span-8 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Citywide Activity Trend</h3>
            <select className="form-select" style={{ width: 'auto' }}><option>All Metrics</option></select>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Complaints" stroke="var(--accent-primary)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Alerts" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Complaint Category Distribution */}
        <div className="col-span-4 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Complaints by Category</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="45%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Zone Performance Comparison */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Zone Performance Comparison</h3>
          </div>
          <div className="panel-content" style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="openComplaints" name="Open Complaints" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="activeAlerts" name="Active Alerts" fill="var(--accent-warning)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Complaint Resolution Trend */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Resolution Trend</h3>
          </div>
          <div className="panel-content" style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Submitted" stroke="var(--accent-warning)" strokeWidth={2} />
                <Line type="monotone" dataKey="Resolved" stroke="var(--accent-success)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Zone Performance Table</h3>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Zone Name</th>
                <th>Total Complaints</th>
                <th>Open Complaints</th>
                <th>Resolved Complaints</th>
                <th>Active Alerts</th>
                <th>Critical Alerts</th>
                <th>Resolution Rate</th>
              </tr>
            </thead>
            <tbody>
              {mockZoneTable.map((zone, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{zone.name}</td>
                  <td>{zone.total}</td>
                  <td style={{ color: zone.open > 50 ? 'var(--accent-warning)' : 'inherit' }}>{zone.open}</td>
                  <td>{zone.resolved}</td>
                  <td>{zone.activeAlerts}</td>
                  <td style={{ color: zone.criticalAlerts > 0 ? 'var(--accent-danger)' : 'inherit', fontWeight: zone.criticalAlerts > 0 ? 600 : 400 }}>{zone.criticalAlerts}</td>
                  <td style={{ color: 'var(--accent-success)', fontWeight: 600 }}>{zone.rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
