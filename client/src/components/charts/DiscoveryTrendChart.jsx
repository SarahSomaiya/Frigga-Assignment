import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-[#353535] bg-[#0B0B0B] p-3 font-mono text-xs">
      <p className="text-[#D7FF00] uppercase tracking-wider mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-[#F4F2EB]">
          <span className="text-[#A5A5A0] capitalize">{entry.name}:</span>
          <span>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export function DiscoveryTrendChart({ data, height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="limeArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#D7FF00" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#D7FF00" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#353535" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="week"
            stroke="#A5A5A0"
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#353535' }}
            tickLine={false}
          />
          <YAxis
            stroke="#A5A5A0"
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="discovered"
            name="Discovered"
            stroke="#D7FF00"
            strokeWidth={2}
            fill="url(#limeArea)"
          />
          <Area
            type="monotone"
            dataKey="enriched"
            name="Enriched"
            stroke="#F4F2EB"
            strokeWidth={1.5}
            fillOpacity={0}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
