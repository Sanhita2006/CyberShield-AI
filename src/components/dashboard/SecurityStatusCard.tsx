import type { ReactNode } from 'react';
import { GlowCard } from '../ui/GlowCard';
import { StatusDot } from '../ui/StatusBadge';
import { LineChart } from '../ui/charts';
import { fmt } from '../../utils/format';
import { go } from '../../hooks/useRoute';
import type { Route } from '../../hooks/useRoute';

interface Props {
  title: string;
  protectedCount: number;
  atRisk: number;
  icon: ReactNode;
  spark: number[];
  to: Route;
}

/** Shared card for ENDPOINTS / CLOUD SYSTEMS / NETWORK security status. */
export function SecurityStatusCard({ title, protectedCount, atRisk, icon, spark, to }: Props) {
  return (
    <GlowCard className="status-card" onClick={() => go(to)}>
      <div className="sc-head">
        <div><h3>{title}</h3><p>Posture Status</p></div>
        <StatusDot ok title="Operational posture nominal" />
      </div>
      <div className="sc-body">
        <div className="sc-ico">{icon}<small>Protected</small></div>
        <div className="sc-nums">
          <small className="lbl-green">Protected</small>
          <b>{fmt(protectedCount)}</b>
          <small className="lbl-muted">At Risk</small>
          <b className="risk">{fmt(atRisk)}</b>
        </div>
      </div>
      <LineChart data={spark} color="#2f9bff" height={26} className="sc-spark" />
    </GlowCard>
  );
}
