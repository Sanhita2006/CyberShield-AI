import { LuTriangle } from 'react-icons/lu';
import { Panel } from '../ui/Panel';
import { LineChart } from '../ui/charts';
import { useApp } from '../../state/AppState';
import { TREND } from '../../services/threatService';
import { fmt } from '../../utils/format';

function Trend({ v }: { v: number }) {
  const up = v >= 0;
  // Rising threat volume is "bad" (red); falling is "good" (green) - same as the reference.
  return (
    <span className={`trend ${up ? 'bad' : 'good'}`}>
      <LuTriangle style={{ transform: up ? 'none' : 'rotate(180deg)' }} />
      {Math.abs(v).toFixed(1)}%
    </span>
  );
}

export function ThreatOverview() {
  const { counts, activity, loaded } = useApp();
  const total = counts.critical + counts.high + counts.medium + counts.low;
  const stats = [
    { label: 'TOTAL THREATS', value: total, trend: TREND.total, big: true },
    { label: 'HIGH', value: counts.high, trend: TREND.high },
    { label: 'MEDIUM', value: counts.medium, trend: TREND.medium },
    { label: 'LOW', value: counts.low, trend: TREND.low },
  ];
  return (
    <Panel title="THREAT OVERVIEW" subtitle="24h Telemetry Summary" className="p-overview">
      {!loaded ? <div className="skeleton" style={{ height: '100%' }} /> : (
        <>
          <div className="overview-chart"><LineChart data={activity} color="#ff304f" height={56} min={15} max={100} grid /></div>
          <div className="stat-row">
            {stats.map((s) => (
              <div className="stat" key={s.label}>
                <small>{s.label}</small>
                <b className={s.big ? 'big' : ''}>{fmt(s.value)}</b>
                <Trend v={s.trend} />
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  );
}
