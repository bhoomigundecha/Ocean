"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const data = [
  { date: 'Mon', average: 82, engineering: 85, security: 90, product: 78, finance: 80 },
  { date: 'Tue', average: 83, engineering: 86, security: 91, product: 79, finance: 81 },
  { date: 'Wed', average: 81, engineering: 84, security: 89, product: 77, finance: 79 },
  { date: 'Thu', average: 84, engineering: 87, security: 92, product: 80, finance: 82 },
  { date: 'Fri', average: 85, engineering: 88, security: 93, product: 81, finance: 83 },
  { date: 'Sat', average: 83, engineering: 86, security: 91, product: 79, finance: 81 },
  { date: 'Sun', average: 84, engineering: 87, security: 92, product: 80, finance: 82 },
];

export default function TrustOverTimeChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis dataKey="date" stroke="#94A3B8" style={{ fontSize: '12px' }} />
          <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} domain={[70, 100]} />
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
          <Line type="monotone" dataKey="average" stroke="#4F8CFF" strokeWidth={3} dot={{ fill: '#4F8CFF', r: 4 }} />
          <Line type="monotone" dataKey="engineering" stroke="#22C55E" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="security" stroke="#A855F7" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="product" stroke="#F59E0B" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="finance" stroke="#EF4444" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
