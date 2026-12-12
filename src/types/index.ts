export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type AttackKind = 'malware' | 'phishing' | 'exploit' | 'unauthorized' | 'other';
export type TriageStatus = 'open' | 'investigating' | 'resolved';

export interface ThreatEvent {
  id: string;
  severity: Severity;
  title: string;
  /** e.g. "Endpoint: FIN-LAPTOP-32" */
  source: string;
  kind: AttackKind;
  /** Hotspot id on the global map this simulated event originated from. */
  originId: string;
  time: number; // epoch ms
  status: TriageStatus;
}

export type SeverityCounts = Record<Severity, number>;

export interface Hotspot {
  id: string;
  city: string;
  country: string;
  lon: number;
  lat: number;
  severity: Severity;
  attacks: number;
  topVector: string;
}

export interface AppNotification {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
  time: number;
  read: boolean;
}

export type AccentName = 'blue' | 'cyan' | 'violet';

export interface Settings {
  simulate: boolean;
  feedIntervalSec: number;
  maxFeedItems: number;
  clock24h: boolean;
  clockUtc: boolean;
  accent: AccentName;
  compact: boolean;
  reduceMotion: boolean;
  mapPulses: boolean;
  notifications: boolean;
}

export type ModuleState = 'queued' | 'scanning' | 'analyzing' | 'completed';

export interface DetectionModule {
  id: string;
  name: string;
  state: ModuleState;
}

export interface DetectionSnapshot {
  running: boolean;
  progress: number; // 0..100
  modules: DetectionModule[];
  phase: 'idle' | 'running' | 'completed';
  lastRunAt: number | null;
  summary: { analyzed: number; flagged: number; correlated: number } | null;
}
