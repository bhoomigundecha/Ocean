"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { reason: 'Low Trust Score', count: 45, color: '#EF4444' },
  { reason: 'Unknown Device', count: 32, color: '#F59E0B' },
  { reason: 'Suspicious Location', count: 28, color: '#DC2626' },
  { reason: 'Missing Approval', count: 18, color: '#F59E0B' },
  { reason: 'Policy Violation', count: 12, color: '#EF4444' },
];

export default function BlockedActionsChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis
            dataKey="reason"
            stroke="#94A3B8"
            style={{ fontSize: '12px' }}
            angle={-45}
            textAnchor="end"
            height={100}
          />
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
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
