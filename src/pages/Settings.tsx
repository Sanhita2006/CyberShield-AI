import { Panel } from '../components/ui/Panel';
import { PageHead } from '../components/ui/PageParts';
import { useApp } from '../state/AppState';
import type { AccentName, Settings as S } from '../types';

function Toggle({ label, hint, k }: { label: string; hint: string; k: keyof { [P in keyof S as S[P] extends boolean ? P : never]: 1 } }) {
  const { settings, setSetting } = useApp();
  const on = settings[k] as boolean;
  return (
    <div className="setting">
      <div><b>{label}</b><small>{hint}</small></div>
      <button className="toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => setSetting(k, !on as any)} />
    </div>
  );
}

const ACCENTS: { id: AccentName; color: string }[] = [
  { id: 'blue', color: '#168bff' }, { id: 'cyan', color: '#00d9ff' }, { id: 'violet', color: '#8a6bff' },
];

export default function Settings() {
  const { settings, setSetting, resetSettings } = useApp();
  return (
    <div className="page">
      <PageHead title="Settings" sub="SOC console preferences — persisted locally">
        <button className="btn ghost" onClick={resetSettings}>Reset to defaults</button>
      </PageHead>
      <div className="two">
        <Panel title="TELEMETRY STREAM" subtitle="Controls real-time event ingestion and alert routing">
          <Toggle k="simulate" label="Enable live telemetry ingestion" hint="Streams real-time security events, counters, and map vectors" />
          <Toggle k="notifications" label="Critical &amp; high severity alerts" hint="Routes high-priority detections to the alert center" />
          <div className="setting">
            <div><b>Ingestion cadence</b><small>{settings.feedIntervalSec} seconds</small></div>
            <input type="range" min={2} max={15} value={settings.feedIntervalSec} aria-label="Seconds between telemetry events"
              onChange={(e: any) => setSetting('feedIntervalSec', Number(e.target.value))} />
          </div>
          <div className="setting">
            <div><b>Feed length</b><small>Maximum rows kept in the activity feed</small></div>
            <select className="input" style={{ minWidth: 80 }} value={settings.maxFeedItems} aria-label="Feed length"
              onChange={(e: any) => setSetting('maxFeedItems', Number(e.target.value))}>
              {[20, 40, 60, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </Panel>
        <Panel title="APPEARANCE &amp; CLOCK" subtitle="Display preferences">
          <div className="setting">
            <div><b>Accent colour</b><small>Borders and highlights</small></div>
            <div className="swatches">
              {ACCENTS.map((a) => (
                <button key={a.id} className={`swatch ${settings.accent === a.id ? 'on' : ''}`} style={{ background: a.color, color: a.color }}
                  aria-label={`${a.id} accent`} aria-pressed={settings.accent === a.id} onClick={() => setSetting('accent', a.id)} />
              ))}
            </div>
          </div>
          <Toggle k="compact" label="Compact spacing" hint="Tighter gaps between panels" />
          <Toggle k="mapPulses" label="Animated map pulses" hint="Pulsing hotspots and attack arcs" />
          <Toggle k="reduceMotion" label="Reduce motion" hint="Turns off all animation" />
          <Toggle k="clock24h" label="24-hour clock" hint="Off shows AM/PM" />
          <Toggle k="clockUtc" label="Show UTC time" hint="Off shows your local time" />
        </Panel>
      </div>
    </div>
  );
}
