"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { department: 'Security', score: 93, users: 8 },
  { department: 'Engineering', score: 88, users: 45 },
  { department: 'Product', score: 85, users: 12 },
  { department: 'Finance', score: 82, users: 15 },
  { department: 'Operations', score: 79, users: 23 },
  { department: 'Marketing', score: 76, users: 18 },
];

const getColor = (score: number) => {
  if (score >= 90) return '#22C55E';
  if (score >= 80) return '#4F8CFF';
  if (score >= 70) return '#F59E0B';
  return '#EF4444';
};

export default function DepartmentTrustChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis
            dataKey="department"
            stroke="#94A3B8"
            style={{ fontSize: '12px' }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#171F2E',
              border: '1px solid #2A3447',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
            labelStyle={{ color: '#94A3B8' }}
            formatter={(value: any, name: any, props: any) => {
              if (name === 'score') return [`Trust: ${value}`, ''];
              if (name === 'users') return [`Users: ${value}`, ''];
              return [value, name];
            }}
          />
          <Bar dataKey="score" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
