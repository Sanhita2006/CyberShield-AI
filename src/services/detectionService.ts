// SIMULATED detection workflow. It runs four stages (behaviour -> anomaly -> ML -> correlation).
// Each stage visibly goes queued -> scanning -> analyzing -> completed. No real model is invoked;
// the "flagged" figures are derived from the simulated event stream passed in.
import type { DetectionModule, DetectionSnapshot, ThreatEvent } from '../types';

export const MODULE_DEFS: { id: string; name: string }[] = [
  { id: 'behavior', name: 'Behavior Analysis' },
  { id: 'anomaly', name: 'Anomaly Detection' },
  { id: 'ml', name: 'ML Classification' },
  { id: 'correlation', name: 'Threat Correlation' },
];

const mods = (): DetectionModule[] => MODULE_DEFS.map((m) => ({ ...m, state: 'queued' }));

export function initialSnapshot(): DetectionSnapshot {
  return { running: false, progress: 0, modules: mods(), phase: 'idle', lastRunAt: null, summary: null };
}

/** Pure function: derive module states from overall progress (0..100). */
export function snapshotAt(progress: number, prev: DetectionSnapshot): DetectionSnapshot {
  const p = Math.min(100, progress);
  const modules = MODULE_DEFS.map((m, i): DetectionModule => {
    const lo = i * 25;
    const local = (p - lo) / 25; // 0..1 inside this stage
    let state: DetectionModule['state'] = 'queued';
    if (local >= 1) state = 'completed';
    else if (local >= 0.5) state = 'analyzing';
    else if (local > 0 || (i === 0 && p >= 0 && prev.running)) state = 'scanning';
    return { ...m, state };
  });
  return { ...prev, progress: p, modules };
}

export function finish(prev: DetectionSnapshot, events: ThreatEvent[], now = Date.now()): DetectionSnapshot {
  const analyzed = events.length;
  const flagged = events.filter((e) => e.severity === 'critical' || e.severity === 'high').length;
  const correlated = new Set(events.filter((e) => e.severity !== 'low').map((e) => e.originId)).size;
  return {
    ...prev,
    running: false,
    phase: 'completed',
    progress: 100,
    modules: prev.modules.map((m) => ({ ...m, state: 'completed' })),
    lastRunAt: now,
    summary: { analyzed, flagged, correlated },
  };
}

export const STATE_LABEL: Record<DetectionModule['state'], string> = {
  queued: 'Queued…',
  scanning: 'Scanning…',
  analyzing: 'Analyzing…',
  completed: 'Completed',
};
