import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

const DEFAULT_ALERT_DATA = [
  { time: '00:00', critical: 1, high: 3, medium: 5, low: 8 },
  { time: '04:00', critical: 0, high: 2, medium: 4, low: 6 },
  { time: '08:00', critical: 2, high: 6, medium: 10, low: 14 },
  { time: '12:00', critical: 4, high: 9, medium: 15, low: 18 },
  { time: '16:00', critical: 3, high: 8, medium: 12, low: 16 },
  { time: '20:00', critical: 2, high: 5, medium: 9, low: 12 }
];

/**
 * Reusable AlertTrendChart for displaying alert and anomaly trends over time.
 */
export default function AlertTrendChart({
  data = DEFAULT_ALERT_DATA,
  height = 280,
  className = ''
}) {
  return (
    <div
      className={`alert-trend-chart ${className}`}
      style={{
        width: '100%',
        height: `${height}px`,
        background: 'var(--bg-card, #151e2d)',
        borderRadius: '12px',
        padding: '1rem',
        border: '1px solid var(--border-color, #1e293b)'
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="criticalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="mediumGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
          <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#121a28',
              borderColor: '#1e293b',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.8rem'
            }}
          />
          <Area type="monotone" dataKey="critical" stroke="#ef4444" fillOpacity={1} fill="url(#criticalGrad)" name="Critical" />
          <Area type="monotone" dataKey="high" stroke="#f59e0b" fillOpacity={1} fill="url(#highGrad)" name="High" />
          <Area type="monotone" dataKey="medium" stroke="#38bdf8" fillOpacity={1} fill="url(#mediumGrad)" name="Medium" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

