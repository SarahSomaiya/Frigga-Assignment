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
    <div className="border border-[#353535] bg-[#0B0B0B] p-2.5 font-mono text-xs">
      <p className="text-[#F4F2EB]">{label}</p>
      <p className="text-[#D7FF00]">{payload[0].value} occurrences</p>
    </div>
  );
}

export function HorizontalBreakdownChart({ data, height = 260, accentFirst = true }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid stroke="#353535" strokeDasharray="2 4" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: '#A5A5A0', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#353535' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={110}
            tick={{ fill: '#F4F2EB', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="count" barSize={16}>
            {data.map((_, idx) => (
              <Cell
                key={idx}
                fill={accentFirst && idx === 0 ? '#D7FF00' : '#A5A5A0'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
