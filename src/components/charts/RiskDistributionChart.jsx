import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from 'recharts';

const DEFAULT_RISK_DATA = [
  { name: 'Critical Risk', value: 3, color: '#ef4444' },
  { name: 'High Risk', value: 8, color: '#f59e0b' },
  { name: 'Medium Risk', value: 14, color: '#38bdf8' },
  { name: 'Low Risk', value: 25, color: '#10b981' }
];

/**
 * Reusable RiskDistributionChart for displaying municipal risk level breakdowns.
 */
export default function RiskDistributionChart({
  data = DEFAULT_RISK_DATA,
  height = 280,
  innerRadius = 60,
  outerRadius = 85,
  className = ''
}) {
  return (
    <div
      className={`risk-distribution-chart ${className}`}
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
        <PieChart>
          <Tooltip
            contentStyle={{
              backgroundColor: '#121a28',
              borderColor: '#1e293b',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.8rem'
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => (
              <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>{value}</span>
            )}
          />
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || '#38bdf8'} stroke="#151e2d" strokeWidth={2} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

