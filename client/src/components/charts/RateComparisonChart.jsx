import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-[#353535] bg-[#0B0B0B] p-3 font-mono text-xs">
      <p className="text-[#F4F2EB] uppercase mb-1">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} style={{ color: item.color }}>
          {item.name}: {item.value}
        </p>
      ))}
    </div>
  );
}

export function RateComparisonChart({ data, height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#353535" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="purpose"
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#353535' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Legend
            wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#A5A5A0' }}
          />
          <Bar dataKey="drafts" name="Generated (Demo)" fill="#D7FF00" />
          <Bar dataKey="saved" name="Saved Drafts" fill="#F4F2EB" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
