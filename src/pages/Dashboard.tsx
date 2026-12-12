import { ThreatOverview } from '../components/dashboard/ThreatOverview';
import { ActiveThreats } from '../components/dashboard/ActiveThreats';
import { ThreatActivityFeed } from '../components/dashboard/ThreatActivityFeed';
import { GlobalThreatMap } from '../components/dashboard/GlobalThreatMap';
import { CentralSecurityVisualization } from '../components/dashboard/CentralSecurityVisualization';
import { EndpointStatus } from '../components/dashboard/EndpointStatus';
import { CloudStatus } from '../components/dashboard/CloudStatus';
import { NetworkStatus } from '../components/dashboard/NetworkStatus';
import { ThreatDetectionEngine } from '../components/dashboard/ThreatDetectionEngine';
import { AttackVectors } from '../components/dashboard/AttackVectors';
import { ComplianceStatus } from '../components/dashboard/ComplianceStatus';

export default function Dashboard() {
  return (
    <div className="dash-grid">
      <div className="col col-left">
        <ThreatOverview />
        <ActiveThreats />
        <ThreatActivityFeed />
      </div>

      <div className="col col-center">
        <div className="center-top">
          <GlobalThreatMap />
          <CentralSecurityVisualization />
        </div>
        <div className="status-row">
          <EndpointStatus />
          <CloudStatus />
          <NetworkStatus />
        </div>
      </div>

      <div className="col col-right">
        <ThreatDetectionEngine />
        <AttackVectors />
        <ComplianceStatus />
      </div>
    </div>
  );
}
