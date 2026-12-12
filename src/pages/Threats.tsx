import { Fragment, useMemo, useState } from 'react';
import { LuSearch, LuInbox } from 'react-icons/lu';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Kpi, PageHead } from '../components/ui/PageParts';
import { LineChart } from '../components/ui/charts';
import { useApp } from '../state/AppState';
import { HOTSPOTS } from '../services/threatService';
import { SEVERITIES, SEVERITY_COLOR, formatDateTime, fmt } from '../utils/format';
import type { Severity, TriageStatus } from '../types';

const STATUSES: TriageStatus[] = ['open', 'investigating', 'resolved'];

export default function Threats() {
  const { events, counts, settings, setSetting, setEventStatus, injectEvent, activity } = useApp();
  const [sev, setSev] = useState<Severity | 'all'>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return events.filter((e) => (sev === 'all' || e.severity === sev) &&
      (!needle || `${e.title} ${e.source} ${e.id}`.toLowerCase().includes(needle)));
  }, [events, sev, q]);

  const openCount = events.filter((e) => e.status === 'open').length;

  return (
    <div className="page">
      <PageHead title="Threats" sub="Live security event stream — triage, filter, and investigate active detections">
        <button className="btn ghost" onClick={() => setSetting('simulate', !settings.simulate)}>
          {settings.simulate ? 'Pause stream' : 'Resume stream'}
        </button>
        {(['critical', 'high', 'medium'] as Severity[]).map((s) => (
          <button key={s} className="mini-btn" onClick={() => injectEvent(s)} title={`Inject a ${s} severity test alert into triage`}>+ Inject {s}</button>
        ))}
      </PageHead>

      <div className="kpis">
        {SEVERITIES.map((s) => <Kpi key={s} label={s} value={<span style={{ color: SEVERITY_COLOR[s] }}>{fmt(counts[s])}</span>} note="24h rolling window" />)}
        <Kpi label="Open in queue" value={fmt(openCount)} note={`${events.length} telemetry events`} tone={openCount > 0 ? 'amber' : 'green'} />
      </div>

      <Panel title="THREAT ACTIVITY" subtitle="Detections per telemetry interval">
        <LineChart data={activity} color="#ff304f" height={90} min={15} max={100} grid className="chart-lg" />
      </Panel>

      <Panel title="EVENT QUEUE" subtitle={`${rows.length} shown`}
        right={
          <div className="filters">
            <label className="filters"><LuSearch /><input className="input" placeholder="Search title, source, ID…" value={q} onChange={(e: any) => setQ(e.target.value)} aria-label="Search events" /></label>
            <button className={`pill ${sev === 'all' ? 'on' : ''}`} onClick={() => setSev('all')}>All</button>
            {SEVERITIES.map((s) => <button key={s} className={`pill ${sev === s ? 'on' : ''}`} onClick={() => setSev(s)}>{s}</button>)}
          </div>
        }>
        {rows.length === 0 ? (
          <div className="empty"><LuInbox /><p>No events match your filters.</p></div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>SEVERITY</th><th>EVENT</th><th>SOURCE</th><th>ORIGIN</th><th>TIME</th><th>STATUS</th></tr></thead>
              <tbody>
                {rows.slice(0, 120).map((e) => {
                  const origin = HOTSPOTS.find((h) => h.id === e.originId);
                  return (
                    <Fragment key={e.id}>
                      <tr className="clickable" onClick={() => setOpen(open === e.id ? null : e.id)}>
                        <td><StatusBadge severity={e.severity} /></td>
                        <td><b>{e.title}</b><div className="mono" style={{ color: 'var(--muted)' }}>{e.id}</div></td>
                        <td className="mono">{e.source}</td>
                        <td>{origin ? `${origin.city}, ${origin.country}` : '—'}</td>
                        <td className="mono">{formatDateTime(e.time)}</td>
                        <td><span className={`status-pill st-${e.status}`}>{e.status.toUpperCase()}</span></td>
                      </tr>
                      {open === e.id && (
                        <tr className="detail"><td colSpan={6}>
                          <div className="detail-grid">
                            <span><b>Attack vector</b>{e.kind}</span>
                            <span><b>Set status</b></span>
                            {STATUSES.map((s) => (
                              <button key={s} className={`pill ${e.status === s ? 'on' : ''}`} onClick={() => setEventStatus(e.id, s)}>{s}</button>
                            ))}
                            <span style={{ color: 'var(--muted)' }}>Triage state updated in active SOC session.</span>
                          </div>
                        </td></tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
