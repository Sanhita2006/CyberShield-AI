import { useMemo } from 'react';
import { LuLaptop } from 'react-icons/lu';
import { SecurityStatusCard } from './SecurityStatusCard';
import { ENDPOINT_TOTALS } from '../../services/demoData';
import { mulberry32 } from '../../utils/format';

export function sparkSeries(seed: number, n = 24, rising = true): number[] {
  const r = mulberry32(seed);
  const out: number[] = [];
  let v = 30;
  for (let i = 0; i < n; i++) {
    v += (r() - (rising ? 0.38 : 0.5)) * 12;
    v = Math.max(8, Math.min(90, v));
    out.push(v);
  }
  return out;
}

export function EndpointStatus() {
  const spark = useMemo(() => sparkSeries(11), []);
  return <SecurityStatusCard title="ENDPOINTS" protectedCount={ENDPOINT_TOTALS.protected} atRisk={ENDPOINT_TOTALS.atRisk}
    icon={<LuLaptop />} spark={spark} to="endpoints" />;
}
