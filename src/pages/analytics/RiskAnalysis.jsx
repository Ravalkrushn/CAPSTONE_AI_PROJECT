import React, { useState } from 'react';
import { RefreshCw, MapPin, AlertTriangle, AlertCircle, TrendingUp, ShieldAlert, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const riskDistribution = [
  { name: 'Critical', value: 3, color: 'var(--accent-danger)' },
  { name: 'High', value: 8, color: '#f97316' },
  { name: 'Medium', value: 15, color: 'var(--accent-primary)' },
  { name: 'Low', value: 24, color: 'var(--text-muted)' },
];

const riskTrend = [
  { name: 'Jan', Critical: 5, High: 12, Medium: 20 },
  { name: 'Feb', Critical: 4, High: 15, Medium: 18 },
  { name: 'Mar', Critical: 6, High: 10, Medium: 25 },
  { name: 'Apr', Critical: 3, High: 8, Medium: 15 },
  { name: 'May (Pred)', Critical: 2, High: 9, Medium: 22 }, // Predicted
];

const riskCategory = [
  { name: 'Traffic', value: 85 },
  { name: 'Pollution', value: 65 },
  { name: 'Flooding', value: 45 },
  { name: 'Power', value: 30 },
];

const mockZoneRiskTable = [
  { zone: 'Downtown', score: 88, level: 'Critical', mainRisk: 'Traffic Congestion', alerts: 5, complaints: 45, trend: '+5%', updated: '10 mins ago' },
  { zone: 'East Side', score: 75, level: 'High', mainRisk: 'Flooding', alerts: 3, complaints: 20, trend: '+12%', updated: '1 hour ago' },
  { zone: 'North Sector', score: 45, level: 'Medium', mainRisk: 'Air Pollution', alerts: 1, complaints: 15, trend: '-2%', updated: '3 hours ago' },
  { zone: 'University Dist', score: 25, level: 'Low', mainRisk: 'Noise', alerts: 0, complaints: 5, trend: '-5%', updated: '1 day ago' },
];

export default function RiskAnalysis() {
  const getRiskBadge = (level) => {
    switch(level) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; 
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Risk Analysis</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Risk Analysis</h1>
          <p className="page-subtitle">Identify zones with elevated urban risks using recorded data and ML predictions.</p>
        </div>
        <div className="navbar-actions">
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
          </select>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Zones Analyzed</h3><MapPin size={16} className="text-primary"/></div>
          <div className="kpi-value">50</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High-Risk Zones</h3><AlertCircle size={16} className="text-warning"/></div>
          <div className="kpi-value">8</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1', border: '1px solid var(--accent-danger)' }}>
          <div className="kpi-card-header"><h3 className="kpi-title" style={{color:'var(--accent-danger)'}}>Critical-Risk Zones</h3><ShieldAlert size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">3</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Risk Alerts</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value">14</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Increasing Risk</h3><TrendingUp size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">4 Zones</div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Risk Trend */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Risk Trend & Forecast</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={riskTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Critical" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="High" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="col-span-3 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Risk Levels</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistribution} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border-color)" />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} hide />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} width={60} />
                <RechartsTooltip cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24} label={{ position: 'right', fill: 'var(--text-muted)', fontSize: 12 }}>
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Categories */}
        <div className="col-span-3 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Top Risk Drivers</h3>
          </div>
          <div className="panel-content" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskCategory} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--border-color)" />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} hide />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} width={70} />
                <RechartsTooltip cursor={{ fill: 'var(--bg-secondary)', opacity: 0.4 }} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                <Bar dataKey="value" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Zone Risk Assessment</h3>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Risk Score</th>
                <th>Risk Level</th>
                <th>Main Risk Category</th>
                <th>Active Alerts</th>
                <th>Open Complaints</th>
                <th>Trend</th>
                <th>Last Updated</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockZoneRiskTable.map((zone, idx) => (
                <tr key={idx} style={zone.level === 'Critical' ? { backgroundColor: 'rgba(239, 68, 68, 0.05)' } : {}}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{zone.zone}</td>
                  <td style={{ fontWeight: 600 }}>{zone.score}/100</td>
                  <td>
                    <span className={getRiskBadge(zone.level)} style={zone.level === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {zone.level}
                    </span>
                  </td>
                  <td>{zone.mainRisk}</td>
                  <td style={{ color: zone.alerts > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>{zone.alerts}</td>
                  <td>{zone.complaints}</td>
                  <td style={{ color: zone.trend.includes('+') ? 'var(--accent-danger)' : 'var(--accent-success)' }}>{zone.trend}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{zone.updated}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                      Details <ChevronRight size={14} />
                    </button>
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
