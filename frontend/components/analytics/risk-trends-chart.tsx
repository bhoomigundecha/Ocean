"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const data = [
  { date: 'Mon', low: 120, medium: 45, high: 12, critical: 3 },
  { date: 'Tue', low: 125, medium: 42, high: 10, critical: 2 },
  { date: 'Wed', low: 130, medium: 48, high: 15, critical: 4 },
  { date: 'Thu', low: 128, medium: 40, high: 11, critical: 2 },
  { date: 'Fri', low: 135, medium: 38, high: 9, critical: 1 },
  { date: 'Sat', low: 118, medium: 35, high: 8, critical: 1 },
  { date: 'Sun', low: 122, medium: 37, high: 10, critical: 2 },
];

export default function RiskTrendsChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis dataKey="date" stroke="#94A3B8" style={{ fontSize: '12px' }} />
          <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#171F2E',
              border: '1px solid #2A3447',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
            labelStyle={{ color: '#94A3B8' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
          <Area type="monotone" dataKey="low" stackId="1" stroke="#22C55E" fill="#22C55E" fillOpacity={0.6} />
          <Area type="monotone" dataKey="medium" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} />
          <Area type="monotone" dataKey="high" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.6} />
          <Area type="monotone" dataKey="critical" stackId="1" stroke="#DC2626" fill="#DC2626" fillOpacity={0.6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
