import { useMemo, useRef, useState } from 'react';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';
import { ARCS, HOTSPOTS } from '../../services/threatService';
import { MAP_H, MAP_W, arcPath, buildDotPath, buildOutlinePath, project } from '../../utils/geo';
import { useApp } from '../../state/AppState';
import { SEVERITY_COLOR, fmt } from '../../utils/format';
import type { Severity } from '../../types';

const SEV_RANK: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1 };
type Filter = 'all' | Severity;

interface Tip { id: string; x: number; y: number }

export function GlobalThreatMap() {
  const { hotspotAttacks, events } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement | null>(null);

  // Heavy geometry computed once.
  const dots = useMemo(() => buildDotPath(), []);
  const outline = useMemo(() => buildOutlinePath(), []);
  const pos = useMemo(() => Object.fromEntries(HOTSPOTS.map((h) => [h.id, project(h.lon, h.lat)])), []);

  const visible = HOTSPOTS.filter((h) => filter === 'all' || h.severity === filter);
  const visibleIds = new Set(visible.map((h) => h.id));
  const arcs = ARCS.filter(([a, b]) => visibleIds.has(a) || visibleIds.has(b));

  const show = (id: string, e: { clientX: number; clientY: number }) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setTip({ id, x: e.clientX - r.left, y: e.clientY - r.top });
  };

  const tipSpot = tip ? HOTSPOTS.find((h) => h.id === tip.id) : null;
  const latest = tipSpot ? events.find((e) => e.originId === tipSpot.id) : null;

  const select = (
    <label className="select">
      <span className="sr-only">Filter map by severity</span>
      <select value={filter} onChange={(e: any) => setFilter(e.target.value as Filter)} aria-label="Filter map by severity">
        <option value="all">All Threats</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
    </label>
  );

  return (
    <Panel title="GLOBAL THREAT MAP" subtitle="Real-Time Attack Vector Telemetry" className="p-map" right={select} bodyClassName="map-body">
      <div className="map-box" ref={box}>
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid meet" className="map-svg" role="img" aria-label="Global threat map with active attack vectors">
          <defs>
            <filter id="mapglow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="hotgrad">
              <stop offset="0" stopColor="#ff6a7f" />
              <stop offset="0.45" stopColor="#ff304f" />
              <stop offset="1" stopColor="#ff304f" stopOpacity="0" />
            </radialGradient>
            <pattern id="mapgrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M30 0H0V30" fill="none" stroke="rgba(40,120,255,.10)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width={MAP_W} height={MAP_H} fill="url(#mapgrid)" />
          <path d={outline} fill="rgba(20,80,200,.10)" stroke="#3a9bff" strokeOpacity="0.8" strokeWidth="0.8" filter="url(#mapglow)" />
          <path d={dots.d} fill="#3a96ff" fillOpacity="0.85" />

          {arcs.map(([a, b], i) => (
            <g key={a + b}>
              <path d={arcPath(pos[a], pos[b])} fill="none" stroke="#ff304f" strokeOpacity="0.28" strokeWidth="0.8" />
              <path d={arcPath(pos[a], pos[b])} fill="none" stroke="#ff5a70" strokeWidth="1" strokeLinecap="round"
                className="arc-flow" style={{ animationDelay: `${(i % 6) * 0.6}s` }} />
            </g>
          ))}

          {visible.map((h, i) => {
            const [x, y] = pos[h.id];
            const c = h.severity === 'low' ? '#ff9a3c' : '#ff304f';
            const size = 2 + SEV_RANK[h.severity] * 0.9;
            return (
              <g key={h.id} className="hot" transform={`translate(${x} ${y})`}>
                <circle r={size * 3.4} fill="url(#hotgrad)" opacity="0.55" />
                <circle r={size} fill="none" stroke={c} strokeWidth="0.9" className="pulse-ring" style={{ animationDelay: `${(i % 7) * 0.35}s` }} />
                <circle r={size * 0.7} fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
                <circle r="9" fill="transparent" tabIndex={0} role="img" aria-label={`${h.city}: ${h.severity} severity`}
                  onMouseEnter={(e: any) => show(h.id, e)} onMouseMove={(e: any) => show(h.id, e)} onMouseLeave={() => setTip(null)}
                  onFocus={(e: any) => { const r = e.currentTarget.getBoundingClientRect(); show(h.id, { clientX: r.left + r.width / 2, clientY: r.top }); }}
                  onBlur={() => setTip(null)} style={{ cursor: 'crosshair', outline: 'none' }} />
              </g>
            );
          })}
        </svg>

        {tip && tipSpot && (
          <div className="map-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
            <div className="tip-head"><b>{tipSpot.city}</b><span>{tipSpot.country}</span></div>
            <div className="tip-row"><StatusBadge severity={tipSpot.severity} /><em style={{ color: SEVERITY_COLOR[tipSpot.severity] }}>{fmt(hotspotAttacks[tipSpot.id] ?? tipSpot.attacks)} attacks</em></div>
            <div className="tip-row"><span>Top vector</span><b>{tipSpot.topVector}</b></div>
            {latest && <div className="tip-row"><span>Latest</span><b>{latest.title}</b></div>}
            <div className="tip-foot">Verified SOC Telemetry</div>
          </div>
        )}
      </div>
    </Panel>
  );
}
