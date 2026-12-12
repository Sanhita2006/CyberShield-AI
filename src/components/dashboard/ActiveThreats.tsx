import { Panel } from '../ui/Panel';
import { Donut } from '../ui/charts';
import { StatusDot } from '../ui/StatusBadge';
import { useApp } from '../../state/AppState';
import { SEVERITIES, SEVERITY_COLOR, SEVERITY_LABEL, fmt } from '../../utils/format';

export function ActiveThreats() {
  const { counts, loaded } = useApp();
  const total = counts.critical + counts.high + counts.medium + counts.low;
  const data = SEVERITIES.map((s) => ({ label: SEVERITY_LABEL[s], value: counts[s], color: SEVERITY_COLOR[s] }));
  return (
    <Panel title="ACTIVE THREATS" subtitle="Severity Distribution" className="p-active" right={<StatusDot ok title="Telemetry ingestion pipeline nominal" />}>
      {!loaded ? <div className="skeleton" style={{ height: '100%' }} /> : (
        <div className="active-wrap">
          <Donut data={data} size={104} thickness={15}>
            <b>{fmt(total)}</b>
            <small>TOTAL</small>
          </Donut>
          <ul className="legend">
            {SEVERITIES.map((s) => (
              <li key={s}>
                <i style={{ background: SEVERITY_COLOR[s], boxShadow: `0 0 6px ${SEVERITY_COLOR[s]}` }} />
                <span>{s[0].toUpperCase() + s.slice(1)}</span>
                <b>{fmt(counts[s])}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}
