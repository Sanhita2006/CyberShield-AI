import { useMemo, useState } from 'react';
import { LuDownload, LuFileText } from 'react-icons/lu';
import { Panel } from '../components/ui/Panel';
import { PageHead } from '../components/ui/PageParts';
import { useApp } from '../state/AppState';
import { FORMAT_INFO, REPORT_KINDS, renderReport, reportFilename } from '../services/reportService';
import type { ReportFormat, ReportKind, ReportRange } from '../services/reportService';
import { download, formatDateTime } from '../utils/format';

interface Entry { file: string; at: number; bytes: number }
const LS = 'cybershield.reports.v1';

function loadHistory(): Entry[] {
  try { return JSON.parse(localStorage.getItem(LS) ?? '[]'); } catch { return []; }
}

export default function Reports() {
  const { counts, events } = useApp();
  const [kind, setKind] = useState<ReportKind>('executive');
  const [format, setFormat] = useState<ReportFormat>('html');
  const [range, setRange] = useState<ReportRange>('24h');
  const [history, setHistory] = useState<Entry[]>(loadHistory);
  const [stamp, setStamp] = useState(() => Date.now());

  const input = () => ({ kind, range, counts, events: events.slice(0, 120), generatedAt: Date.now() });

  const preview = useMemo(() => {
    const text = renderReport({ kind, range, counts, events: events.slice(0, 120), generatedAt: stamp }, format === 'html' ? 'md' : format);
    return text.length > 2400 ? `${text.slice(0, 2400)}\n…` : text;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, range, format, stamp, counts.critical]);

  const generate = () => {
    const at = Date.now();
    const content = renderReport({ ...input(), generatedAt: at }, format);
    const file = reportFilename(kind, format, at);
    download(file, FORMAT_INFO[format].mime, content);
    const next = [{ file, at, bytes: new Blob([content]).size }, ...history].slice(0, 8);
    setHistory(next);
    setStamp(at);
    try { localStorage.setItem(LS, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  return (
    <div className="page">
      <PageHead title="Reports" sub="Generate executive security briefings and compliance exports from live SOC telemetry">
        <button className="btn" onClick={generate}><LuDownload style={{ verticalAlign: '-2px' }} /> Generate &amp; download</button>
      </PageHead>
      <div className="notice">Reports reflect current SOC telemetry state and active governance posture.</div>
      <div className="two">
        <Panel title="REPORT SETTINGS" subtitle="Choose content, range and format">
          <div className="form-grid">
            <label className="field">Report type
              <select className="input" value={kind} onChange={(e: any) => setKind(e.target.value as ReportKind)}>
                {REPORT_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
              </select>
            </label>
            <label className="field">Date range label
              <select className="input" value={range} onChange={(e: any) => setRange(e.target.value as ReportRange)}>
                <option value="24h">Last 24 hours</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
              </select>
            </label>
            <label className="field">Format
              <select className="input" value={format} onChange={(e: any) => setFormat(e.target.value as ReportFormat)}>
                {(Object.keys(FORMAT_INFO) as ReportFormat[]).map((f) => <option key={f} value={f}>{FORMAT_INFO[f].label}</option>)}
              </select>
            </label>
          </div>
          <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: 10 }}>{REPORT_KINDS.find((k) => k.id === kind)?.desc}</p>
          <h4 style={{ margin: '14px 0 6px', fontSize: 9, letterSpacing: 1, color: 'var(--muted)' }}>PREVIEW (MARKDOWN VIEW OF CONTENT)</h4>
          <pre className="report-preview">{preview}</pre>
        </Panel>
        <Panel title="RECENTLY GENERATED" subtitle="Session export archive">
          {history.length === 0 ? (
            <div className="empty"><LuFileText /><p>No reports generated yet.</p></div>
          ) : (
            <ul className="history">
              {history.map((h) => <li key={h.file + h.at}><b className="mono">{h.file}</b><span>{formatDateTime(h.at)} · {(h.bytes / 1024).toFixed(1)} KB</span></li>)}
            </ul>
          )}
          {history.length > 0 && <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => { setHistory([]); try { localStorage.removeItem(LS); } catch { /* ignore */ } }}>Clear history</button>}
        </Panel>
      </div>
    </div>
  );
}
