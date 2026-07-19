"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { privilege: 'Deploy Prod', avgTime: 12.5 },
  { privilege: 'Access Secrets', avgTime: 8.3 },
  { privilege: 'Modify Policy', avgTime: 15.7 },
  { privilege: 'User Admin', avgTime: 6.2 },
  { privilege: 'Infra Write', avgTime: 10.1 },
];

export default function ApprovalTimesChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="horizontal" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis type="number" stroke="#94A3B8" style={{ fontSize: '12px' }} />
          <YAxis
            type="category"
            dataKey="privilege"
            stroke="#94A3B8"
            style={{ fontSize: '12px' }}
            width={100}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#171F2E',
              border: '1px solid #2A3447',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
            labelStyle={{ color: '#94A3B8' }}
            formatter={(value: any) => [`${value} minutes`, 'Avg Time']}
          />
          <Bar dataKey="avgTime" fill="#4F8CFF" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
