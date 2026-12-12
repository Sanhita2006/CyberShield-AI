// SIMULATED DATA ONLY. Nothing here talks to a real security product; every event is
// generated locally so the dashboard can be demonstrated without credentials.
import type { AttackKind, Hotspot, Severity, SeverityCounts, ThreatEvent } from '../types';
import { mulberry32 } from '../utils/format';

export const INITIAL_COUNTS: SeverityCounts = { critical: 428, high: 1934, medium: 4387, low: 17638 };

export const TREND = { total: 12.4, high: 15.3, medium: 3.2, low: -1.1 } as const;

export const HOTSPOTS: Hotspot[] = [
  { id: 'sfo', city: 'San Francisco', country: 'United States', lon: -122.4, lat: 37.8, severity: 'high', attacks: 612, topVector: 'Phishing' },
  { id: 'nyc', city: 'New York', country: 'United States', lon: -74, lat: 40.7, severity: 'critical', attacks: 1284, topVector: 'Malware' },
  { id: 'tor', city: 'Toronto', country: 'Canada', lon: -79.4, lat: 43.7, severity: 'medium', attacks: 301, topVector: 'Unauthorized Access' },
  { id: 'sao', city: 'São Paulo', country: 'Brazil', lon: -46.6, lat: -23.5, severity: 'high', attacks: 744, topVector: 'Phishing' },
  { id: 'lon', city: 'London', country: 'United Kingdom', lon: -0.1, lat: 51.5, severity: 'high', attacks: 902, topVector: 'Exploits' },
  { id: 'fra', city: 'Frankfurt', country: 'Germany', lon: 8.7, lat: 50.1, severity: 'critical', attacks: 1103, topVector: 'Malware' },
  { id: 'mow', city: 'Moscow', country: 'Russia', lon: 37.6, lat: 55.7, severity: 'critical', attacks: 1376, topVector: 'Malware' },
  { id: 'lag', city: 'Lagos', country: 'Nigeria', lon: 3.4, lat: 6.5, severity: 'medium', attacks: 258, topVector: 'Phishing' },
  { id: 'cai', city: 'Cairo', country: 'Egypt', lon: 31.2, lat: 30, severity: 'medium', attacks: 219, topVector: 'Unauthorized Access' },
  { id: 'jnb', city: 'Johannesburg', country: 'South Africa', lon: 28, lat: -26.2, severity: 'low', attacks: 144, topVector: 'Other' },
  { id: 'dxb', city: 'Dubai', country: 'UAE', lon: 55.3, lat: 25.2, severity: 'high', attacks: 530, topVector: 'Exploits' },
  { id: 'bom', city: 'Mumbai', country: 'India', lon: 72.9, lat: 19, severity: 'high', attacks: 688, topVector: 'Phishing' },
  { id: 'pek', city: 'Beijing', country: 'China', lon: 116.4, lat: 39.9, severity: 'critical', attacks: 1451, topVector: 'Exploits' },
  { id: 'sha', city: 'Shanghai', country: 'China', lon: 121.5, lat: 31.2, severity: 'high', attacks: 977, topVector: 'Malware' },
  { id: 'sel', city: 'Seoul', country: 'South Korea', lon: 127, lat: 37.5, severity: 'medium', attacks: 336, topVector: 'Unauthorized Access' },
  { id: 'tyo', city: 'Tokyo', country: 'Japan', lon: 139.7, lat: 35.7, severity: 'medium', attacks: 412, topVector: 'Phishing' },
  { id: 'sin', city: 'Singapore', country: 'Singapore', lon: 103.8, lat: 1.35, severity: 'high', attacks: 571, topVector: 'Exploits' },
  { id: 'syd', city: 'Sydney', country: 'Australia', lon: 151.2, lat: -33.9, severity: 'low', attacks: 187, topVector: 'Other' },
];

/** Attack routes drawn as arcs on the map (source -> target). */
export const ARCS: [string, string][] = [
  ['mow', 'fra'], ['pek', 'sfo'], ['fra', 'nyc'], ['pek', 'lon'], ['sha', 'sin'],
  ['bom', 'dxb'], ['lag', 'lon'], ['sao', 'nyc'], ['mow', 'tor'], ['sin', 'syd'], ['cai', 'fra'], ['tyo', 'sfo'],
];

export const VECTOR_BASE: Record<AttackKind, number> = {
  malware: 38700, phishing: 24100, exploit: 17300, unauthorized: 12600, other: 7300,
};

interface Template { severity: Severity; title: string; kind: AttackKind; src: () => string }

const rnd = mulberry32(20261213);
const pick = <T,>(arr: T[], r: () => number = Math.random): T => arr[Math.floor(r() * arr.length)];
const ip = (r: () => number) => `${[185, 91, 45, 103, 194, 77, 203][Math.floor(r() * 7)]}.${Math.floor(r() * 250) + 2}.${Math.floor(r() * 250) + 2}.${Math.floor(r() * 250) + 2}`;
const HOSTS = ['FIN-LAPTOP-32', 'HR-DESKTOP-07', 'DEV-WS-114', 'SRV-DB-02', 'EXEC-LAPTOP-05', 'SALES-LAPTOP-21', 'SRV-APP-11', 'OPS-WS-063'];
const USERS = ['admin@corporate.com', 'j.miller@corporate.com', 'svc-backup@corporate.com', 'a.khan@corporate.com', 's.rossi@corporate.com'];
const FILES = ['invoice_update.exe', 'payroll_Q4.xlsm', 'setup_patch.scr', 'report_final.js', 'scan_0912.pdf.exe'];

const TEMPLATES: Template[] = [
  { severity: 'critical', title: 'Ransomware Detected', kind: 'malware', src: () => `Endpoint: ${pick(HOSTS)}` },
  { severity: 'critical', title: 'Data Exfiltration Pattern', kind: 'malware', src: () => `Endpoint: ${pick(HOSTS)}` },
  { severity: 'critical', title: 'Privilege Escalation Attempt', kind: 'exploit', src: () => `Endpoint: ${pick(HOSTS)}` },
  { severity: 'high', title: 'Unauthorized Access Attempt', kind: 'unauthorized', src: () => `User: ${pick(USERS)}` },
  { severity: 'high', title: 'Malicious IP Connection Blocked', kind: 'other', src: () => `Source IP: ${ip(Math.random)}` },
  { severity: 'high', title: 'Exploit Kit Traffic Detected', kind: 'exploit', src: () => `Source IP: ${ip(Math.random)}` },
  { severity: 'high', title: 'Phishing Link Clicked', kind: 'phishing', src: () => `User: ${pick(USERS)}` },
  { severity: 'medium', title: 'Suspicious File Behavior', kind: 'malware', src: () => `File: ${pick(FILES)}` },
  { severity: 'medium', title: 'Multiple Login Failures', kind: 'unauthorized', src: () => `User: ${pick(USERS)}` },
  { severity: 'medium', title: 'Phishing Email Quarantined', kind: 'phishing', src: () => `Mailbox: ${pick(USERS)}` },
  { severity: 'low', title: 'Port Scan Detected', kind: 'other', src: () => `Source IP: ${ip(Math.random)}` },
  { severity: 'low', title: 'Outdated Software Flagged', kind: 'exploit', src: () => `Endpoint: ${pick(HOSTS)}` },
  { severity: 'low', title: 'Policy Violation: USB Device', kind: 'other', src: () => `Endpoint: ${pick(HOSTS)}` },
];

// Weighted so the live mix roughly follows the severity distribution.
const WEIGHTS: Record<Severity, number> = { critical: 3, high: 10, medium: 24, low: 63 };

let seq = 1000;

export function makeEvent(time = Date.now(), forced?: Partial<ThreatEvent>): ThreatEvent {
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  let sev: Severity = 'low';
  for (const s of ['critical', 'high', 'medium', 'low'] as Severity[]) {
    roll -= WEIGHTS[s];
    if (roll <= 0) { sev = s; break; }
  }
  const t = pick(TEMPLATES.filter((x) => x.severity === sev));
  return {
    id: `EVT-${++seq}`,
    severity: t.severity,
    title: t.title,
    source: t.src(),
    kind: t.kind,
    originId: pick(HOTSPOTS).id,
    time,
    status: 'open',
    ...forced,
  };
}

/** Feed pre-populated like the reference design, then padded with random older events. */
export function seedEvents(now = Date.now()): ThreatEvent[] {
  const fixed: Partial<ThreatEvent>[] = [
    { severity: 'critical', title: 'Ransomware Detected', source: 'Endpoint: FIN-LAPTOP-32', kind: 'malware', originId: 'mow' },
    { severity: 'high', title: 'Unauthorized Access Attempt', source: 'User: admin@corporate.com', kind: 'unauthorized', originId: 'pek' },
    { severity: 'high', title: 'Malicious IP Connection Blocked', source: 'Source IP: 185.234.216.98', kind: 'other', originId: 'fra' },
    { severity: 'medium', title: 'Suspicious File Behavior', source: 'File: invoice_update.exe', kind: 'malware', originId: 'nyc' },
    { severity: 'medium', title: 'Multiple Login Failures', source: 'User: s.rossi@corporate.com', kind: 'unauthorized', originId: 'lon' },
  ];
  const offsets = [4, 8, 11, 16, 21];
  const out: ThreatEvent[] = fixed.map((f, i) => makeEvent(now - offsets[i] * 1000, { ...f }));
  let t = now - 28000;
  for (let i = 0; i < 28; i++) {
    out.push(makeEvent(t));
    t -= 7000 + Math.floor(rnd() * 22000);
  }
  return out;
}

/** Seeded activity series for the red line chart. */
export function seedActivity(n = 48): number[] {
  const r = mulberry32(77);
  const out: number[] = [];
  let v = 55;
  for (let i = 0; i < n; i++) {
    v = Math.max(28, Math.min(92, v + (r() - 0.46) * 16));
    out.push(Math.round(v));
  }
  return out;
}

export function nextActivity(prev: number[]): number[] {
  const last = prev[prev.length - 1] ?? 55;
  const v = Math.max(28, Math.min(92, last + (Math.random() - 0.48) * 16));
  return [...prev.slice(1), Math.round(v)];
}
