"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const data = [
  { time: '00:00', approved: 45, denied: 2, challenged: 5 },
  { time: '04:00', approved: 32, denied: 1, challenged: 3 },
  { time: '08:00', approved: 78, denied: 4, challenged: 8 },
  { time: '12:00', approved: 95, denied: 3, challenged: 12 },
  { time: '16:00', approved: 88, denied: 5, challenged: 10 },
  { time: '20:00', approved: 65, denied: 2, challenged: 6 },
  { time: '23:59', approved: 52, denied: 3, challenged: 7 },
];

export default function AuthTrendChart() {
  return (
    <div className="h-full w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3447" />
          <XAxis
            dataKey="time"
            stroke="#94A3B8"
            style={{ fontSize: '12px' }}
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
          <Legend
            wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }}
          />
          <Line
            type="monotone"
            dataKey="approved"
            stroke="#22C55E"
            strokeWidth={2}
            dot={{ fill: '#22C55E', r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="challenged"
            stroke="#F59E0B"
            strokeWidth={2}
            dot={{ fill: '#F59E0B', r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="denied"
            stroke="#EF4444"
            strokeWidth={2}
            dot={{ fill: '#EF4444', r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
