// Small SVG chart primitives built on d3-shape (Recharts is not available in this offline build).
import { useId } from 'react';
import { arc as d3arc, area as d3area, curveMonotoneX, line as d3line, pie as d3pie } from 'd3-shape';

interface LineProps {
  data: number[];
  color?: string;
  height?: number;
  fill?: boolean;
  min?: number;
  max?: number;
  className?: string;
  grid?: boolean;
}

/** Responsive line/area chart; stretches to its container width. */
export function LineChart({ data, color = '#ff304f', height = 60, fill = true, min, max, className = '', grid = false }: LineProps) {
  const id = useId();
  const W = 300;
  const lo = min ?? Math.min(...data);
  const hi = max ?? Math.max(...data);
  const span = hi - lo || 1;
  const x = (i: number) => (i / Math.max(1, data.length - 1)) * W;
  const y = (v: number) => height - 4 - ((v - lo) / span) * (height - 10);
  const pts: [number, number][] = data.map((v, i) => [x(i), y(v)]);
  const l = d3line<[number, number]>().x((p) => p[0]).y((p) => p[1]).curve(curveMonotoneX)(pts) ?? '';
  const a = d3area<[number, number]>().x((p) => p[0]).y0(height).y1((p) => p[1]).curve(curveMonotoneX)(pts) ?? '';
  return (
    <svg className={`linechart ${className}`} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="img" aria-label="trend chart">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.42" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {grid && [0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={W} y1={height * f} y2={height * f} stroke="rgba(80,140,255,.12)" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
      ))}
      {fill && <path d={a} fill={`url(#g${id})`} />}
      <path d={l} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" style={{ filter: `drop-shadow(0 0 3px ${color})` }} />
    </svg>
  );
}

interface DonutDatum { label: string; value: number; color: string }

export function Donut({ data, size = 96, thickness = 14, children }: { data: DonutDatum[]; size?: number; thickness?: number; children?: any }) {
  const r = size / 2;
  const arcs = d3pie<DonutDatum>().value((d) => d.value).sort(null).padAngle(0.025)(data);
  const gen = d3arc<any>().innerRadius(r - thickness).outerRadius(r - 1).cornerRadius(1.5);
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg viewBox={`${-r} ${-r} ${size} ${size}`} width={size} height={size} role="img" aria-label="severity donut chart">
        <circle r={r - thickness / 2} fill="none" stroke="rgba(60,110,200,.12)" strokeWidth={thickness} />
        {arcs.map((a) => (
          <path key={a.data.label} d={gen(a) ?? ''} fill={a.data.color} style={{ filter: `drop-shadow(0 0 3px ${a.data.color}88)` }} />
        ))}
      </svg>
      <div className="donut-center">{children}</div>
    </div>
  );
}

/** Circular progress ring (compliance indicators etc.). */
export function Ring({ value, size = 44, stroke = 3.5, color = '#00d6a0', children }: { value: number; size?: number; stroke?: number; color?: string; children?: any }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }} role="img" aria-label={`${value}%`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(80,140,255,.18)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${(c * value) / 100} ${c}`} style={{ filter: `drop-shadow(0 0 3px ${color})` }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export function HBar({ pct, from, to, height = 5 }: { pct: number; from: string; to: string; height?: number }) {
  return (
    <div className="hbar" style={{ height }}>
      <div className="hbar-fill" style={{ width: `${Math.min(100, pct)}%`, background: `linear-gradient(90deg, ${from}, ${to})`, boxShadow: `0 0 8px ${to}77` }} />
    </div>
  );
}
