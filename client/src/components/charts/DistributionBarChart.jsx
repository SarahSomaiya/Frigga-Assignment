import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-[#353535] bg-[#0B0B0B] p-3 font-mono text-xs">
      <p className="text-[#F4F2EB] mb-1">{label}</p>
      <p className="text-[#D7FF00]">{payload[0].value} startups</p>
    </div>
  );
}

export function DistributionBarChart({ data, height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 18 }}>
          <CartesianGrid stroke="#353535" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#A5A5A0"
            tick={{ fill: '#A5A5A0', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#353535' }}
            tickLine={false}
            interval={0}
            angle={-18}
            textAnchor="end"
          />
          <YAxis
            allowDecimals={false}
            stroke="#A5A5A0"
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="count" radius={[0, 0, 0, 0]}>
            {data.map((_, idx) => (
              <Cell key={idx} fill={idx === 0 ? '#D7FF00' : '#F4F2EB'} fillOpacity={idx === 0 ? 1 : 0.78} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
