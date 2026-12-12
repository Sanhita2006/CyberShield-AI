import { useMemo } from 'react';
import { LuCloud } from 'react-icons/lu';
import { SecurityStatusCard } from './SecurityStatusCard';
import { sparkSeries } from './EndpointStatus';
import { CLOUD_PROVIDERS } from '../../services/demoData';

export function CloudStatus() {
  const spark = useMemo(() => sparkSeries(23), []);
  const protectedCount = CLOUD_PROVIDERS.reduce((a, p) => a + p.resources, 0);
  const atRisk = CLOUD_PROVIDERS.reduce((a, p) => a + p.atRisk, 0);
  return <SecurityStatusCard title="CLOUD SYSTEMS" protectedCount={protectedCount} atRisk={atRisk}
    icon={<LuCloud />} spark={spark} to="cloud" />;
}
