import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppNotification, AttackKind, DetectionSnapshot, Settings, Severity, SeverityCounts, ThreatEvent, TriageStatus,
} from '../types';
import {
  INITIAL_COUNTS, VECTOR_BASE, makeEvent, nextActivity, seedActivity, seedEvents, HOTSPOTS,
} from '../services/threatService';
import { finish, initialSnapshot, snapshotAt } from '../services/detectionService';

export const DEFAULT_SETTINGS: Settings = {
  simulate: true,
  feedIntervalSec: 4,
  maxFeedItems: 60,
  clock24h: true,
  clockUtc: false,
  accent: 'blue',
  compact: false,
  reduceMotion: false,
  mapPulses: true,
  notifications: true,
};

const LS_KEY = 'cybershield.settings.v1';

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch { /* storage unavailable - fall back to defaults */ }
  return DEFAULT_SETTINGS;
}

interface AppState {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetSettings: () => void;
  events: ThreatEvent[];
  counts: SeverityCounts;
  vectors: Record<AttackKind, number>;
  activity: number[];
  hotspotAttacks: Record<string, number>;
  setEventStatus: (id: string, status: TriageStatus) => void;
  injectEvent: (severity: Severity) => void;
  notifications: AppNotification[];
  unread: number;
  markAllRead: () => void;
  markRead: (id: string) => void;
  clearNotifications: () => void;
  detection: DetectionSnapshot;
  runDetection: () => void;
  loaded: boolean;
}

const Ctx = createContext<AppState | null>(null);

function toNotification(e: ThreatEvent): AppNotification {
  return { id: `n-${e.id}`, severity: e.severity, title: e.title, detail: e.source, time: e.time, read: false };
}

export function AppStateProvider({ children }: { children?: any }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [loaded, setLoaded] = useState(false);
  const [events, setEvents] = useState<ThreatEvent[]>([]);
  const [counts, setCounts] = useState<SeverityCounts>(INITIAL_COUNTS);
  const [vectors, setVectors] = useState<Record<AttackKind, number>>(VECTOR_BASE);
  const [activity, setActivity] = useState<number[]>(seedActivity);
  const [hotspotAttacks, setHotspotAttacks] = useState<Record<string, number>>(() =>
    Object.fromEntries(HOTSPOTS.map((h) => [h.id, h.attacks])));
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [detection, setDetection] = useState<DetectionSnapshot>(initialSnapshot);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const eventsRef = useRef<ThreatEvent[]>([]);
  eventsRef.current = events;

  /* ---- settings ---- */
  const setSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => {
      const next = { ...s, [key]: value };
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try { localStorage.removeItem(LS_KEY); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = settings.accent;
    root.dataset.compact = settings.compact ? '1' : '0';
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
    root.dataset.pulses = settings.mapPulses ? '1' : '0';
  }, [settings.accent, settings.compact, settings.reduceMotion, settings.mapPulses]);

  /* ---- initial load (brief loading state so panels never flash empty) ---- */
  useEffect(() => {
    const seeded = seedEvents();
    const t = setTimeout(() => {
      setEvents(seeded);
      setNotifications(seeded.filter((e) => e.severity === 'critical' || e.severity === 'high').slice(0, 8).map(toNotification));
      setLoaded(true);
    }, 450);
    return () => clearTimeout(t);
  }, []);

  /* ---- ingest ---- */
  const ingest = useCallback((e: ThreatEvent) => {
    setEvents((list) => [e, ...list].slice(0, 300));
    setCounts((c) => ({ ...c, [e.severity]: c[e.severity] + 1 }));
    setVectors((v) => ({ ...v, [e.kind]: v[e.kind] + 1 }));
    setHotspotAttacks((h) => ({ ...h, [e.originId]: (h[e.originId] ?? 0) + 1 }));
    if ((e.severity === 'critical' || e.severity === 'high') && settingsRef.current.notifications) {
      setNotifications((n) => [toNotification(e), ...n].slice(0, 40));
    }
  }, []);

  /* ---- simulated stream ---- */
  useEffect(() => {
    if (!loaded || !settings.simulate) return;
    const id = setInterval(() => ingest(makeEvent()), settings.feedIntervalSec * 1000);
    return () => clearInterval(id);
  }, [loaded, settings.simulate, settings.feedIntervalSec, ingest]);

  useEffect(() => {
    if (!loaded || !settings.simulate) return;
    const id = setInterval(() => setActivity((a) => nextActivity(a)), 3000);
    return () => clearInterval(id);
  }, [loaded, settings.simulate]);

  const injectEvent = useCallback((severity: Severity) => {
    let e = makeEvent();
    for (let i = 0; i < 40 && e.severity !== severity; i++) e = makeEvent();
    ingest({ ...e, time: Date.now() });
  }, [ingest]);

  const setEventStatus = useCallback((id: string, status: TriageStatus) => {
    setEvents((list) => list.map((e) => (e.id === id ? { ...e, status } : e)));
  }, []);

  /* ---- notifications ---- */
  const markAllRead = useCallback(() => setNotifications((n) => n.map((x) => ({ ...x, read: true }))), []);
  const markRead = useCallback((id: string) => setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x))), []);
  const clearNotifications = useCallback(() => setNotifications([]), []);

  /* ---- detection workflow ---- */
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const restart = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runDetection = useCallback(() => {
    if (timer.current) return;
    if (restart.current) { clearTimeout(restart.current); restart.current = null; }
    let p = 0;
    setDetection((d) => snapshotAt(0, { ...d, running: true, phase: 'running', summary: null }));
    timer.current = setInterval(() => {
      p += 1.25;
      if (p >= 100) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setDetection((d) => finish(d, eventsRef.current.slice(0, 100)));
        if (settingsRef.current.simulate) {
          restart.current = setTimeout(() => { restart.current = null; runDetection(); }, 9000);
        }
      } else {
        setDetection((d) => snapshotAt(p, d));
      }
    }, 100);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(runDetection, 700);
    return () => {
      clearTimeout(t);
    };
  }, [loaded, runDetection]);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    if (restart.current) clearTimeout(restart.current);
  }, []);

  const unread = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value: AppState = {
    settings, setSetting, resetSettings, events, counts, vectors, activity, hotspotAttacks,
    setEventStatus, injectEvent, notifications, unread, markAllRead, markRead, clearNotifications,
    detection, runDetection, loaded,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
