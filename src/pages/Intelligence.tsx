import { useState } from 'react';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { HBar } from '../components/ui/charts';
import { Kpi, PageHead } from '../components/ui/PageParts';
import { ACTORS, IOCS, MITRE } from '../services/demoData';
import type { Ioc } from '../services/demoData';

export default function Intelligence() {
  const [q, setQ] = useState('');
  const [result, setResult] = useState<{ query: string; hit: Ioc | null } | null>(null);

  const lookup = () => {
    const v = q.trim().toLowerCase();
    if (!v) return;
    setResult({ query: q.trim(), hit: IOCS.find((i) => i.value.toLowerCase() === v) ?? null });
  };
  const maxHits = Math.max(...MITRE.map((m) => m.hits));

  return (
    <div className="page">
      <PageHead title="Threat Intelligence" sub="Adversary tracking, IOC enrichment, and MITRE ATT&CK® tactic coverage" />
      <div className="kpis">
        <Kpi label="Indicators loaded" value={IOCS.length} note="Active IOC repository" />
        <Kpi label="Critical / high IOCs" value={<span className="red">{IOCS.filter((i) => i.severity === 'critical' || i.severity === 'high').length}</span>} note="Highest confidence first" />
        <Kpi label="Adversary profiles" value={ACTORS.length} note="Tracked threat groups" />
        <Kpi label="Tactics observed" value={MITRE.length} note="MITRE ATT&CK® tactics" />
      </div>

      <Panel title="INDICATOR LOOKUP" subtitle="Query an IP, domain, URL, or SHA-256 hash against the IOC repository">
        <form className="lookup" onSubmit={(e: any) => { e.preventDefault(); lookup(); }}>
          <input className="input" value={q} onChange={(e: any) => setQ(e.target.value)} placeholder="e.g. 185.234.216.98" aria-label="Indicator to look up" />
          <button className="btn" type="submit">Look up</button>
          <button className="btn ghost" type="button" onClick={() => { setQ(''); setResult(null); }}>Clear</button>
        </form>
        {result && (
          <div className="lookup-result">
            {result.hit ? (
              <div className="detail-grid">
                <StatusBadge severity={result.hit.severity} />
                <span><b>{result.hit.type}</b><span className="mono">{result.hit.value}</span></span>
                <span><b>Tag</b>{result.hit.tag}</span>
                <span><b>Confidence</b>{result.hit.confidence}%</span>
                <span><b>First seen</b>{result.hit.firstSeen}</span>
              </div>
            ) : (
              <>No threat intelligence match for <span className="mono">{result.query}</span> in the active IOC repository.</>
            )}
          </div>
        )}
      </Panel>

      <div className="two">
        <Panel title="INDICATORS OF COMPROMISE" subtitle="Click a row to load it into the lookup">
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>SEVERITY</th><th>TYPE</th><th>INDICATOR</th><th>TAG</th><th style={{ textAlign: 'right' }}>CONF.</th><th>FIRST SEEN</th></tr></thead>
            <tbody>{IOCS.map((i) => (
              <tr key={i.value} className="clickable" onClick={() => { setQ(i.value); setResult({ query: i.value, hit: i }); }}>
                <td><StatusBadge severity={i.severity} /></td><td>{i.type}</td>
                <td className="mono" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={i.value}>{i.value}</td>
                <td>{i.tag}</td><td className="num">{i.confidence}%</td><td className="mono">{i.firstSeen}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </Panel>
        <div style={{ display: 'grid', gap: 'var(--gap)', alignContent: 'start' }}>
          {ACTORS.map((a) => (
            <Panel key={a.name} title={a.name} subtitle={a.kind}>
              <div className="actor">
                <span><small>Targets · </small>{a.targets}</span>
                <span><small>Typical chain · </small>{a.ttp}</span>
                <HBar pct={a.activity} from="#a30d27" to="#ff304f" height={5} />
                <small>Threat activity index {a.activity}/100</small>
              </div>
            </Panel>
          ))}
        </div>
      </div>

      <Panel title="ATT&CK TACTIC ACTIVITY" subtitle="Detections mapped to enterprise tactic matrix">
        <div className="heat">
          {MITRE.map((m) => (
            <div key={m.tactic} style={{ background: `rgba(255,48,79,${(0.06 + (m.hits / maxHits) * 0.32).toFixed(2)})` }}>
              <span>{m.tactic}</span><b>{m.hits}</b>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
