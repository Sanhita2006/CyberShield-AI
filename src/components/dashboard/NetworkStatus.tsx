import { useMemo } from 'react';
import { LuNetwork } from 'react-icons/lu';
import { SecurityStatusCard } from './SecurityStatusCard';
import { sparkSeries } from './EndpointStatus';
import { NETWORK_TOTALS } from '../../services/demoData';

export function NetworkStatus() {
  const spark = useMemo(() => sparkSeries(37), []);
  return <SecurityStatusCard title="NETWORK" protectedCount={NETWORK_TOTALS.protected} atRisk={NETWORK_TOTALS.atRisk}
    icon={<LuNetwork />} spark={spark} to="network" />;
}
