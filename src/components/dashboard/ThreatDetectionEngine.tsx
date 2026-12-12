import { useMemo } from 'react';
import { LuCheck, LuCpu, LuPlay, LuRadar, LuScanSearch, LuWorkflow } from 'react-icons/lu';
import { Panel } from '../ui/Panel';
import { useApp } from '../../state/AppState';
import { STATE_LABEL } from '../../services/detectionService';
import { mulberry32 } from '../../utils/format';

const BRAIN =
  'M30 62 C18 58 14 44 24 34 C26 22 40 16 50 20 C56 10 72 8 82 14 C94 8 112 12 118 24 C132 26 140 38 134 50 C142 58 138 72 126 76 C122 88 106 92 96 86 C90 96 74 98 68 88 C58 94 44 90 42 80 C32 80 26 72 30 62 Z';

export function BrainGraphic({ active }: { active: boolean }) {
  const { nodes, links } = useMemo(() => {
    const r = mulberry32(9);
    const pts: [number, number][] = [];
    while (pts.length < 38) pts.push([16 + r() * 124, 10 + r() * 86]);
    const lk: [number, number, number, number][] = [];
    pts.forEach((p, i) => {
      const near = pts
        .map((q, j) => ({ j, d: Math.hypot(p[0] - q[0], p[1] - q[1]) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      near.forEach((o) => lk.push([p[0], p[1], pts[o.j][0], pts[o.j][1]]));
    });
    return { nodes: pts, links: lk };
  }, []);
  return (
    <svg viewBox="0 0 160 108" className={`brain ${active ? 'active' : ''}`} role="img" aria-label="AI neural network brain">
      <defs>
        <clipPath id="brainClip"><path d={BRAIN} /></clipPath>
        <filter id="brainGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="brainFill" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#168bff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#168bff" stopOpacity="0.02" />
        </radialGradient>
      </defs>
      <path d={BRAIN} fill="url(#brainFill)" />
      <g clipPath="url(#brainClip)" filter="url(#brainGlow)">
        {links.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#3aa8ff" strokeOpacity="0.55" strokeWidth="0.5" />)}
        {nodes.map((n, i) => <circle key={i} cx={n[0]} cy={n[1]} r={i % 5 === 0 ? 1.7 : 1.1} fill="#7fe4ff" className="brain-node" style={{ animationDelay: `${(i % 9) * 0.3}s` }} />)}
        <path d="M50 20 C58 34 50 46 60 56 M82 14 C78 30 90 40 84 56 M118 24 C106 34 110 48 100 58 M30 62 C46 60 56 70 70 66 M134 50 C122 56 112 66 98 70 M42 80 C54 74 64 82 76 78" fill="none" stroke="#2f9bff" strokeOpacity="0.5" strokeWidth="0.7" />
      </g>
      <path d={BRAIN} fill="none" stroke="#35b0ff" strokeWidth="1.3" strokeLinejoin="round" filter="url(#brainGlow)" />
      <path d="M92 88 C95 98 100 102 106 104" fill="none" stroke="#35b0ff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

const ICONS = [LuScanSearch, LuRadar, LuCpu, LuWorkflow];

export function ThreatDetectionEngine() {
  const { detection, runDetection } = useApp();
  const pct = Math.round(detection.progress);
  const done = detection.phase === 'completed';
  const label = detection.phase === 'idle' ? 'Idle — ready' : done ? 'Analysis complete' : 'Processing…';

  return (
    <Panel title="THREAT DETECTION ENGINE" subtitle="Autonomous Behavioral & ML Analysis" className="p-engine"
      right={<button className="mini-btn accent" onClick={runDetection} disabled={detection.running} title="Execute full behavioral and correlation sweep"><LuPlay /> {detection.running ? 'Running' : 'Run'}</button>}>
      <div className="engine-grid">
        <BrainGraphic active={detection.running} />
        <ul className="modules">
          {detection.modules.map((m, i) => {
            const Icon = ICONS[i];
            return (
              <li key={m.id} className={`mod mod-${m.state}`}>
                <span className="mod-ico">{m.state === 'completed' ? <LuCheck /> : <Icon />}</span>
                <span className="mod-text"><b>{m.name}</b><small>{STATE_LABEL[m.state]}</small></span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="engine-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Detection progress">
        <div className="ep-head"><span>{label}</span><b>{pct}%</b></div>
        <div className="ep-track"><div className={`ep-fill ${detection.running ? 'run' : ''}`} style={{ width: `${pct}%` }} /></div>
        {done && detection.summary && (
          <div className="ep-summary">
            {detection.summary.analyzed} telemetry events analyzed · {detection.summary.flagged} flagged · {detection.summary.correlated} origins correlated
          </div>
        )}
      </div>
    </Panel>
  );
}
