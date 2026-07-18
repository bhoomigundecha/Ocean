"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const data = [
  { name: 'Excellent (90-100)', value: 42, color: '#22C55E' },
  { name: 'Good (70-89)', value: 35, color: '#4F8CFF' },
  { name: 'Fair (50-69)', value: 18, color: '#F59E0B' },
  { name: 'Poor (0-49)', value: 5, color: '#EF4444' },
];

export default function TrustDistributionChart() {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#171F2E',
              border: '1px solid #2A3447',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
