import React, { useState } from 'react';
import { Activity, Database, Server, RefreshCw, Cpu, BrainCircuit, BellRing, FileText, CheckCircle2, AlertTriangle, AlertCircle, Clock, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const responseTimeData = [
  { time: '10:00', ms: 120 }, { time: '10:05', ms: 125 },
  { time: '10:10', ms: 140 }, { time: '10:15', ms: 130 },
  { time: '10:20', ms: 110 }, { time: '10:25', ms: 115 },
  { time: '10:30', ms: 160 }, { time: '10:35', ms: 135 }
];

const errorRateData = [
  { time: '10:00', errors: 2 }, { time: '10:05', errors: 0 },
  { time: '10:10', errors: 5 }, { time: '10:15', errors: 1 },
  { time: '10:20', errors: 0 }, { time: '10:25', errors: 0 },
  { time: '10:30', errors: 8 }, { time: '10:35', errors: 2 }
];

const mockJobs = [
  { id: 'JOB-901', name: 'Data Ingestion - Traffic', lastRun: '10 mins ago', status: 'Success', duration: '45s', records: 15420, error: '-' },
  { id: 'JOB-902', name: 'Anomaly Detection Batch', lastRun: '1 hour ago', status: 'Success', duration: '2m 10s', records: 850, error: '-' },
  { id: 'JOB-903', name: 'Prediction Generation', lastRun: '2 hours ago', status: 'Failed', duration: '15s', records: 0, error: 'Model timeout' },
  { id: 'JOB-904', name: 'Data Synchronization', lastRun: '5 hours ago', status: 'Success', duration: '5m 30s', records: 45000, error: '-' }
];

export default function SystemHealth() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState('2026-10-10 16:05:00');
  const [overallHealth, setOverallHealth] = useState('Degraded');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setOverallHealth('Healthy');
      const now = new Date();
      setLastChecked(now.toISOString().replace('T', ' ').substring(0, 19));
    }, 1500);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Healthy': return 'badge success';
      case 'Degraded': return 'badge warning';
      case 'Unavailable': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  const getJobBadge = (status) => {
    return status === 'Success' ? 'badge success' : 'badge danger';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> System Settings</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> System Health</span>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h1 className="page-title" style={{ margin: 0 }}>System Health</h1>
            <span className={getStatusBadge(overallHealth)} style={{ fontSize: '1rem', padding: '0.25rem 0.75rem' }}>{overallHealth}</span>
          </div>
          <p className="page-subtitle">Monitor application availability, dependencies, data processing, and service health.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Last checked: {lastChecked}
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw size={16} className={isRefreshing ? 'spin' : ''} /> {isRefreshing ? 'Checking...' : 'Refresh Health'}
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Service Status Cards */}
        <div className="col-span-12">
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem' }}>Service Status</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            
            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Server size={18} className="text-primary"/> API / Backend
                </div>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Response: 124ms</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Last checked: Just now</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Database size={18} className="text-primary"/> MySQL Database
                </div>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Latency: 12ms</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Last checked: Just now</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <BrainCircuit size={18} className="text-primary"/> ML Service
                </div>
                {overallHealth === 'Degraded' ? <AlertTriangle size={18} className="text-warning" /> : <CheckCircle2 size={18} className="text-success" />}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{overallHealth === 'Degraded' ? 'High latency detected' : 'Operational'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Last check: 1 min ago</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Activity size={18} className="text-primary"/> Data Sync
                </div>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Last run: 5 hours ago</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Next run: in 1 hour</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <BellRing size={18} className="text-primary"/> Notifications
                </div>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Queue: Empty (0 pending)</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <FileText size={18} className="text-primary"/> Reports
                </div>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Worker: Idle</div>
            </div>

            <div className="kpi-card" style={{ padding: '1.25rem', opacity: 0.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <Server size={18} className="text-muted"/> Backup Service
                </div>
                <AlertCircle size={18} className="text-muted" />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Not Configured</div>
            </div>
          </div>
        </div>

        {/* System Metrics */}
        <div className="col-span-12 dashboard-panel" style={{ height: 'auto', background: 'transparent', border: 'none', padding: 0 }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem' }}>Application Metrics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Active Processes</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>4 / 4</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Memory Usage</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>1.2 GB <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 400 }}>/ 4 GB</span></div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>CPU Utilization</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>18%</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>API Requests (Last Hr)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>4,520</div>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Error Rate</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-danger)' }}>0.4%</div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">API Response Time</h3>
          </div>
          <div className="panel-content" style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={responseTimeData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Line type="monotone" dataKey="ms" name="Latency (ms)" stroke="var(--accent-primary)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-6 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Error Rate Trend</h3>
          </div>
          <div className="panel-content" style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={errorRateData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '0.5rem' }} />
                <Line type="monotone" dataKey="errors" name="Errors/5m" stroke="var(--accent-danger)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Background Jobs */}
        <div className="col-span-12 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Background Jobs & Pipelines</h3>
          </div>
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Name</th>
                  <th>Last Run</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Records Processed</th>
                  <th>Failure Summary</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockJobs.map(job => (
                  <tr key={job.id}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{job.lastRun}</td>
                    <td><span className={getJobBadge(job.status)}>{job.status}</span></td>
                    <td>{job.duration}</td>
                    <td>{job.records.toLocaleString()}</td>
                    <td style={{ color: job.error !== '-' ? 'var(--accent-danger)' : 'inherit' }}>{job.error}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} title="Rerun Job">
                        <PlayCircle size={14} /> Retry
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
