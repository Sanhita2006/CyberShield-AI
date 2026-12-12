import { useEffect, useState } from 'react';
import { Panel } from '../components/ui/Panel';
import { HBar, LineChart } from '../components/ui/charts';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Kpi, PageHead } from '../components/ui/PageParts';
import { FIREWALL_RULES, NETWORK_TOTALS, PORTS, SEGMENTS, TOP_TALKERS } from '../services/demoData';
import { useApp } from '../state/AppState';
import { fmt, mulberry32 } from '../utils/format';

const N = 60;

function seed(base: number, amp: number, s: number): number[] {
  const r = mulberry32(s);
  return Array.from({ length: N }, () => base + (r() - 0.5) * amp);
}

export default function Network() {
  const { settings } = useApp();
  const [inb, setInb] = useState<number[]>(() => seed(620, 220, 5));
  const [outb, setOutb] = useState<number[]>(() => seed(340, 140, 6));

  useEffect(() => {
    if (!settings.simulate) return;
    const id = setInterval(() => {
      setInb((a) => [...a.slice(1), Math.max(200, Math.min(1000, a[a.length - 1] + (Math.random() - 0.5) * 120))]);
      setOutb((a) => [...a.slice(1), Math.max(120, Math.min(700, a[a.length - 1] + (Math.random() - 0.5) * 80))]);
    }, 1000);
    return () => clearInterval(id);
  }, [settings.simulate]);

  const last = (a: number[]) => Math.round(a[a.length - 1]);

  return (
    <div className="page">
      <PageHead title="Network" sub="Perimeter inspection, micro-segmentation, and live flow telemetry" />
      <div className="kpis">
        <Kpi label="Protected assets" value={<span className="green">{fmt(NETWORK_TOTALS.protected)}</span>} note="Monitored segments" />
        <Kpi label="AI risk flagged" value={<span className="red">{NETWORK_TOTALS.atRisk}</span>} note="Anomalous flows" />
        <Kpi label="Inbound" value={`${last(inb)} Mbps`} note="Live · 1s interval" />
        <Kpi label="Outbound" value={`${last(outb)} Mbps`} note="Live · 1s interval" />
      </div>

      <Panel title="LIVE TRAFFIC" subtitle={settings.simulate ? 'Last 60 seconds · live flow telemetry' : 'Stream paused — telemetry ingestion disabled in Settings'}>
        <div style={{ position: 'relative' }}>
          <LineChart data={inb} color="#2fb4ff" height={130} min={0} max={1100} grid className="chart-lg" />
          <div style={{ position: 'absolute', inset: 0 }}><LineChart data={outb} color="#00d6a0" height={130} min={0} max={1100} fill={false} className="chart-lg" /></div>
        </div>
        <div className="legend-inline"><span><i style={{ background: '#2fb4ff' }} />Inbound</span><span><i style={{ background: '#00d6a0' }} />Outbound</span></div>
      </Panel>

      <div className="two">
        <Panel title="TOP TALKERS" subtitle="By throughput">
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>HOST</th><th>IP</th><th style={{ textAlign: 'right' }}>MBPS</th><th style={{ textAlign: 'right' }}>FLOWS</th><th>RISK</th></tr></thead>
            <tbody>{TOP_TALKERS.map((t) => (
              <tr key={t.ip}><td><b>{t.name}</b></td><td className="mono">{t.ip}</td><td className="num">{t.mbps}</td><td className="num">{fmt(t.flows)}</td><td><StatusBadge severity={t.risk} /></td></tr>
            ))}</tbody>
          </table></div>
        </Panel>
        <Panel title="SEGMENT HEALTH" subtitle="Devices · health score">
          <ul className="bars">
            {SEGMENTS.map((s) => (
              <li key={s.name}><span>{s.name}<br /><small style={{ color: 'var(--muted)' }}>{fmt(s.devices)} devices</small></span><HBar pct={s.health} from="#0a5fb0" to={s.health > 90 ? '#00d6a0' : '#ffb347'} height={6} /><b>{s.health}</b></li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="two">
        <Panel title="FIREWALL ACTIVITY" subtitle="Rule enforcement hits · last 24h">
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>RULE</th><th style={{ textAlign: 'right' }}>HITS</th><th>ACTION</th></tr></thead>
            <tbody>{FIREWALL_RULES.map((r) => (
              <tr key={r.rule}><td className="mono">{r.rule}</td><td className="num">{fmt(r.hits)}</td><td><span className={`status-pill st-${r.action}`}>{r.action}</span></td></tr>
            ))}</tbody>
          </table></div>
        </Panel>
        <Panel title="TRAFFIC BY PORT" subtitle="Share of flows (%)">
          <ul className="bars">
            {PORTS.map((p) => <li key={p.port}><span className="mono">{p.port} <small style={{ color: 'var(--muted)' }}>{p.service}</small></span><HBar pct={p.share} from="#0a5fb0" to="#2fb4ff" height={6} /><b>{p.share}%</b></li>)}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
