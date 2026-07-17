'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function TrendChart({ data }: { data: { label: string; score: number }[] }) {
  return (
    <div style={{ width: '100%', height: 160, marginTop: 24 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="label" stroke="#5A5A7A" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 100]} stroke="#5A5A7A" fontSize={11} tickLine={false} axisLine={false} width={28} />
          <Tooltip
            contentStyle={{
              background: '#0E0E22',
              border: '1px solid rgba(var(--accent-rgb), 0.3)',
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: '#9090B0' }}
          />
          <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3, fill: 'var(--accent)' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
