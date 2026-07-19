"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const data = [
  { name: 'View Analytics', value: 342, color: '#4F8CFF' },
  { name: 'Read Data', value: 285, color: '#22C55E' },
  { name: 'Deploy Staging', value: 156, color: '#F59E0B' },
  { name: 'Access Secrets', value: 89, color: '#EF4444' },
  { name: 'Deploy Prod', value: 45, color: '#A855F7' },
];

export default function TopPrivilegesChart() {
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
