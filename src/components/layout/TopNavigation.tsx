import { useEffect, useRef, useState } from 'react';
import { LuBell, LuLock, LuShield, LuShieldCheck } from 'react-icons/lu';
import { ROUTES, go } from '../../hooks/useRoute';
import type { Route } from '../../hooks/useRoute';
import { useClock } from '../../hooks/useClock';
import { useApp } from '../../state/AppState';
import { formatDate, formatTime } from '../../utils/format';
import { NotificationPanel } from './NotificationPanel';

export function TopNavigation({ route }: { route: Route }) {
  const now = useClock();
  const { settings, unread, notifications } = useApp();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: any) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: any) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const critical = notifications.some((n) => !n.read && n.severity === 'critical');

  return (
    <header className="topnav">
      <a className="brand" href="#/dashboard" aria-label="CyberShield AI home">
        <span className="brand-logo">
          <LuShield className="brand-shield" />
          <LuLock className="brand-lock" />
        </span>
        <span className="brand-text">
          <strong>CyberShield AI</strong>
          <small>Autonomous SOC Command Center</small>
        </span>
      </a>

      <nav className="tabs" aria-label="Primary">
        {ROUTES.map((r) => (
          <a key={r} href={`#/${r}`} className={`tab ${route === r ? 'active' : ''}`} aria-current={route === r ? 'page' : undefined}>
            {r.toUpperCase()}
          </a>
        ))}
      </nav>

      <div className="topright">
        <span className="soc-chip" title="Real-time enterprise SOC telemetry active"><i className="soc-dot" />SOC LIVE</span>
        <div className="bell-wrap" ref={wrap}>
          <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={`Notifications (${unread} unread)`} aria-expanded={open}>
            <LuBell />
            {unread > 0 && <i className={`bell-dot ${critical ? 'crit' : ''}`} />}
          </button>
          {open && <NotificationPanel onClose={() => setOpen(false)} />}
        </div>
        <button className="icon-btn" onClick={() => go('settings')} aria-label="System posture and console settings" title="System posture nominal · telemetry active">
          <LuShieldCheck />
        </button>
        <div className="clock" aria-live="off">
          <b>{formatTime(now, settings.clockUtc, settings.clock24h)}{settings.clockUtc ? ' UTC' : ''}</b>
          <span>{formatDate(now, settings.clockUtc)}</span>
        </div>
      </div>
    </header>
  );
}
