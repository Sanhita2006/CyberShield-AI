import { useMemo, useState } from 'react';
import { LuSearch, LuInbox } from 'react-icons/lu';
import { Panel } from '../components/ui/Panel';
import { HBar } from '../components/ui/charts';
import { Kpi, PageHead } from '../components/ui/PageParts';
import { buildEndpoints, ENDPOINT_TOTALS } from '../services/demoData';
import type { Endpoint, EndpointStatus } from '../services/demoData';
import { fmt } from '../utils/format';

type SortKey = 'host' | 'risk' | 'status';
const FILTERS: (EndpointStatus | 'all')[] = ['all', 'protected', 'at-risk', 'isolated', 'offline'];

export default function Endpoints() {
  const [list, setList] = useState<Endpoint[]>(buildEndpoints);
  const [f, setF] = useState<EndpointStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'risk', dir: -1 });

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return list
      .filter((e) => (f === 'all' || e.status === f) && (!n || `${e.host} ${e.user} ${e.ip} ${e.os}`.toLowerCase().includes(n)))
      .sort((a, b) => {
        const k = sort.key;
        const av = a[k]; const bv = b[k];
        return (av < bv ? -1 : av > bv ? 1 : 0) * sort.dir;
      });
  }, [list, f, q, sort]);

  const toggleIsolate = (id: string) =>
    setList((l) => l.map((e) => (e.id === id ? { ...e, status: e.status === 'isolated' ? 'at-risk' : 'isolated' } : e)));

  const th = (key: SortKey, label: string) => (
    <th className="sortable" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : -1 }))}>
      {label}{sort.key === key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
    </th>
  );

  const count = (s: EndpointStatus) => list.filter((e) => e.status === s).length;

  return (
    <div className="page">
      <PageHead title="Endpoints" sub="Managed endpoint inventory and EDR security posture" />
      <div className="kpis">
        <Kpi label="Protected" value={<span className="green">{fmt(ENDPOINT_TOTALS.protected)}</span>} note="Enterprise fleet total" />
        <Kpi label="AI risk flagged" value={<span className="red">{fmt(ENDPOINT_TOTALS.atRisk)}</span>} note="Active EDR alerts" />
        <Kpi label="Contained hosts" value={count('isolated')} note={`of ${list.length} monitored endpoints`} tone="amber" />
        <Kpi label="Offline hosts" value={count('offline')} note="No heartbeat > 24h" />
      </div>
      <Panel title="ENDPOINT INVENTORY" subtitle={`${rows.length} of ${list.length} monitored endpoints`}
        right={
          <div className="filters">
            <label className="filters"><LuSearch /><input className="input" placeholder="Search host, user, IP…" value={q} onChange={(e: any) => setQ(e.target.value)} aria-label="Search endpoints" /></label>
            {FILTERS.map((s) => <button key={s} className={`pill ${f === s ? 'on' : ''}`} onClick={() => setF(s)}>{s}</button>)}
          </div>
        }>
        {rows.length === 0 ? <div className="empty"><LuInbox /><p>No devices match.</p></div> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr>{th('host', 'HOSTNAME')}<th>OS</th><th>USER</th><th>IP</th>{th('status', 'STATUS')}{th('risk', 'AI RISK')}<th>AGENT</th><th>LAST SEEN</th><th>FINDING</th><th>ACTION</th></tr></thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id}>
                    <td className="mono"><b>{e.host}</b></td>
                    <td>{e.os}</td><td>{e.user}</td><td className="mono">{e.ip}</td>
                    <td><span className={`status-pill st-${e.status}`}>{e.status.toUpperCase()}</span></td>
                    <td><span className="riskbar"><HBar pct={e.risk} from="#0a7a62" to={e.risk > 60 ? '#ff304f' : e.risk > 30 ? '#ffb347' : '#00d6a0'} height={4} />{e.risk}</span></td>
                    <td className="mono">{e.agent}</td><td>{e.lastSeen}</td><td>{e.reason}</td>
                    <td><button className="mini-btn" disabled={e.status === 'offline' || e.status === 'protected'} onClick={() => toggleIsolate(e.id)}>
                      {e.status === 'isolated' ? 'Release' : 'Isolate'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="notice" style={{ marginTop: 8 }}>Host isolation actions update the active EDR containment queue.</p>
      </Panel>
    </div>
  );
}
