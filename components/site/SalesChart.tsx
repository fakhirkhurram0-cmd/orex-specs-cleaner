"use client";

export type Point = { label: string; value: number };

const short = (n: number) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(Math.round(n)));

export default function SalesChart({ data }: { data: Point[] }) {
  const step = data.length > 10 ? 5 : 1;
  const max = Math.max(1000, Math.ceil(Math.max(...data.map((d) => d.value)) / 1000) * 1000);
  const x = (i: number) => 52 + (i * 530) / (data.length - 1);
  const y = (v: number) => 190 - (v / max) * 170;
  const line = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");

  return (
    <svg viewBox="0 0 600 220" className="chart" role="img" aria-label={`Sales: ${data.map((d) => `${d.label} Rs. ${d.value}`).join(", ")}`}>
      <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a8cff" stopOpacity=".75" /><stop offset="1" stopColor="#1a8cff" stopOpacity=".05" /></linearGradient></defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}><line x1="52" x2="582" y1={y(max * f)} y2={y(max * f)} /><text x="42" y={y(max * f) + 4} textAnchor="end">{short(max * f)}</text></g>
      ))}
      <polygon points={`52,190 ${line} 582,190`} fill="url(#area)" />
      <polyline points={line} fill="none" stroke="#4fc3ff" strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.value)} r="4"><title>{`${d.label}: Rs. ${d.value.toLocaleString("en-PK")}`}</title></circle>
          {i % step === 0 && <text x={x(i)} y="212" textAnchor="middle">{d.label}</text>}
        </g>
      ))}
    </svg>
  );
}
