import { useState } from 'react';
import { Panel } from '../components/ui/Panel';
import { HBar, Ring } from '../components/ui/charts';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Kpi, PageHead } from '../components/ui/PageParts';
import { CLOUD_CATEGORIES, CLOUD_FINDINGS, CLOUD_PROVIDERS } from '../services/demoData';
import { SEVERITIES, fmt } from '../utils/format';
import type { Severity } from '../types';

export default function Cloud() {
  const [sev, setSev] = useState<Severity | 'all'>('all');
  const [provider, setProvider] = useState<string>('all');
  const resources = CLOUD_PROVIDERS.reduce((a, p) => a + p.resources, 0);
  const atRisk = CLOUD_PROVIDERS.reduce((a, p) => a + p.atRisk, 0);
  const score = Math.round(CLOUD_PROVIDERS.reduce((a, p) => a + p.score * p.resources, 0) / resources);
  const findings = CLOUD_FINDINGS.filter((f) => (sev === 'all' || f.severity === sev) && (provider === 'all' || f.provider === provider));
  const catMax = Math.max(...CLOUD_CATEGORIES.map((c) => c.value));

  return (
    <div className="page">
      <PageHead title="Cloud Systems" sub="Multi-cloud CSPM posture and configuration compliance" />
      <div className="kpis">
        <Kpi label="Protected resources" value={<span className="green">{fmt(resources)}</span>} note="AWS · Azure · GCP" />
        <Kpi label="AI risk flagged" value={<span className="red">{atRisk}</span>} note="resources needing review" />
        <Kpi label="Posture score" value={`${score}/100`} note="weighted by resource count" />
        <Kpi label="Open findings" value={CLOUD_FINDINGS.length} note={`${CLOUD_FINDINGS.filter((f) => f.severity === 'critical' || f.severity === 'high').length} critical/high`} tone="amber" />
      </div>

      <div className="three">
        {CLOUD_PROVIDERS.map((p) => (
          <Panel key={p.name} title={p.name.toUpperCase()} subtitle={`${p.regions} regions`}>
            <div className="provider">
              <div className="scorering">
                <Ring value={p.score} size={58} stroke={4.5} color={p.score > 95 ? '#00d6a0' : '#2fb4ff'}><b>{p.score}</b></Ring>
                <div><h3><i style={{ background: p.color }} />{fmt(p.resources)} resources</h3><div className="meta"><span>{p.atRisk} at risk</span></div></div>
              </div>
              <HBar pct={p.score} from="#0a5fb0" to="#2fb4ff" />
            </div>
          </Panel>
        ))}
      </div>

      <div className="two">
        <Panel title="FINDINGS" subtitle={`${findings.length} shown · active cloud posture findings`}
          right={
            <div className="filters">
              {['all', ...CLOUD_PROVIDERS.map((p) => p.name)].map((p) => <button key={p} className={`pill ${provider === p ? 'on' : ''}`} onClick={() => setProvider(p)}>{p}</button>)}
              <span className="filter-sep" aria-hidden="true" />
              {(['all', ...SEVERITIES] as (Severity | 'all')[]).map((s) => <button key={s} className={`pill ${sev === s ? 'on' : ''}`} onClick={() => setSev(s)}>{s}</button>)}
            </div>
          }>
          {findings.length === 0 ? <div className="empty"><p>No findings match.</p></div> : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>SEVERITY</th><th>RESOURCE</th><th>PROVIDER</th><th>ISSUE</th><th>REGION</th></tr></thead>
                <tbody>{findings.map((f) => (
                  <tr key={f.id}><td><StatusBadge severity={f.severity} /></td><td className="mono">{f.resource}</td><td>{f.provider}</td><td>{f.issue}</td><td className="mono">{f.region}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </Panel>
        <Panel title="MISCONFIGURATION CATEGORIES" subtitle="Share of open findings (%)">
          <ul className="bars">
            {CLOUD_CATEGORIES.map((c) => (
              <li key={c.label}><span>{c.label}</span><HBar pct={(c.value / catMax) * 100} from="#0a5fb0" to="#2fb4ff" height={6} /><b>{c.value}%</b></li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
