import { go } from '../../hooks/useRoute';

const VW = 460;
const VH = 335;

// Circuit traces radiate from the shield (230, 215); left-hand set is mirrored for the right.
const LEFT_TRACES = [
  'M230 203 H140 L120 183 H46 L18 195',
  'M230 215 H160 L140 232 H92 L66 206',
  'M230 228 H175 L160 243 H80 L46 256',
  'M230 240 H180 L165 255 V290 L145 306 H100 L77 306',
  'M230 190 H190 L175 175 H120 L105 160 H70',
  'M230 252 H200 L185 268 H130 L118 280',
  'M205 150 V125 L190 110',
];
const mirror = (d: string) =>
  d.replace(/([MHLV])([^MHLVZ]*)/g, (_m, cmd: string, args: string) => {
    const nums = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'H') return `H${VW - nums[0]}`;
    if (cmd === 'V') return `V${nums[0]}`;
    const out: number[] = [];
    for (let i = 0; i < nums.length; i += 2) out.push(VW - nums[i], nums[i + 1]);
    return `${cmd}${out.join(' ')}`;
  });

const TRACES = [...LEFT_TRACES, ...LEFT_TRACES.map(mirror)];

// Perimeter warning markers (percent positions inside the visualization area).
const ALERTS: { x: number; y: number; label: string }[] = [
  { x: 18, y: 195, label: 'Perimeter alert · North-West gateway' },
  { x: 66, y: 206, label: 'Perimeter alert · VPN concentrator' },
  { x: 46, y: 256, label: 'Perimeter alert · Mail relay' },
  { x: 77, y: 306, label: 'Perimeter alert · Branch uplink' },
  { x: 442, y: 195, label: 'Perimeter alert · Partner API edge' },
  { x: 394, y: 206, label: 'Perimeter alert · Cloud ingress' },
  { x: 383, y: 306, label: 'Perimeter alert · IoT segment' },
];

export function CentralSecurityVisualization() {
  return (
    <div className="central" aria-label="Protection status visualization">
      <svg className="circuit" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="trace" x1="0" x2="1">
            <stop offset="0" stopColor="#168bff" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#2fb4ff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#168bff" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        {TRACES.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="#168bff" strokeOpacity="0.5" strokeWidth="1.1" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 3px #168bff)' }} />
            <circle r="1.9" fill="#7fe4ff" style={{ filter: 'drop-shadow(0 0 3px #00d9ff)' }}>
              <animateMotion dur={`${4 + (i % 5)}s`} repeatCount="indefinite" path={d} begin={`${(i % 4) * 0.7}s`} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
            </circle>
          </g>
        ))}
      </svg>

      {ALERTS.map((a) => (
        <button key={a.label} className="warn-tri" style={{ left: `${(a.x / VW) * 100}%`, top: `${(a.y / VH) * 100}%` }}
          title={a.label} aria-label={a.label} onClick={() => go('threats')}>
          <svg viewBox="0 0 24 22" width="15" height="14">
            <path d="M12 2 L22.5 20 H1.5 Z" fill="rgba(255,48,79,.18)" stroke="#ff304f" strokeWidth="2" strokeLinejoin="round" />
            <path d="M12 8.5v5.5" stroke="#ff304f" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="17" r="1.2" fill="#ff304f" />
          </svg>
        </button>
      ))}

      <div className="shield-wrap">
        <svg viewBox="-100 -100 200 200" className="shield-svg" aria-hidden="true">
          <defs>
            <radialGradient id="shHalo" cx="0" cy="0" r="1">
              <stop offset="0.45" stopColor="#168bff" stopOpacity="0.55" />
              <stop offset="0.75" stopColor="#168bff" stopOpacity="0.16" />
              <stop offset="1" stopColor="#168bff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="shDisc" cx="0" cy="-0.2" r="0.9">
              <stop offset="0" stopColor="#0a2a58" stopOpacity="0.78" />
              <stop offset="1" stopColor="#04101f" stopOpacity="0.86" />
            </radialGradient>
            <linearGradient id="shBody" x1="0" y1="-1" x2="0" y2="1">
              <stop offset="0" stopColor="#1d6fd0" stopOpacity="0.65" />
              <stop offset="1" stopColor="#0a2d62" stopOpacity="0.75" />
            </linearGradient>
            <filter id="shGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <circle r="100" fill="url(#shHalo)" />
          <g className="spin-slow" filter="url(#shGlow)">
            <circle r="95" fill="none" stroke="#2aa8ff" strokeWidth="1.2" strokeDasharray="60 12 4 12 120 8" opacity="0.9" />
          </g>
          <g className="spin-rev">
            <circle r="88" fill="none" stroke="#00d9ff" strokeWidth="3" strokeDasharray="2 5" opacity="0.75" />
          </g>
          <circle r="82" fill="none" stroke="#168bff" strokeWidth="1" opacity="0.8" />
          <g className="spin-med" filter="url(#shGlow)">
            <circle r="77" fill="none" stroke="#35c1ff" strokeWidth="2.4" strokeDasharray="90 30 40 30 70 20" strokeLinecap="round" />
          </g>
          <circle r="70" fill="url(#shDisc)" stroke="#2c9bff" strokeWidth="1.4" filter="url(#shGlow)" />
          <circle r="64" fill="none" stroke="#168bff" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="1 3" />
          <g filter="url(#shGlow)">
            <path d="M0 -44 L33 -31 V6 C33 28 17 42 0 51 C-17 42 -33 28 -33 6 V-31 Z" fill="url(#shBody)" stroke="#55c8ff" strokeWidth="3" strokeLinejoin="round" />
            <path d="M0 -37 L27 -26 V5 C27 23 14 35 0 43 C-14 35 -27 23 -27 5 V-26 Z" fill="none" stroke="#2f9bff" strokeOpacity="0.6" strokeWidth="1" />
          </g>
          <g filter="url(#shGlow)" stroke="#bfeaff" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-8 -8 V-15 a8 8 0 0 1 16 0 V-8" strokeWidth="3.2" />
            <rect x="-14" y="-8" width="28" height="22" rx="3.5" strokeWidth="3.2" fill="rgba(60,170,255,.18)" />
            <circle cx="0" cy="2.2" r="2.6" fill="#bfeaff" stroke="none" />
            <path d="M0 4 V9" strokeWidth="2.4" />
          </g>
        </svg>
      </div>

      <div className="status-plate" role="status">
        <b>SYSTEM PROTECTED</b>
        <span>AI THREAT DETECTION ACTIVE</span>
      </div>
    </div>
  );
}
