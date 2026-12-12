import { LuFingerprint, LuHeartPulse, LuScale, LuShieldCheck } from 'react-icons/lu';
import { Panel } from '../ui/Panel';
import { Ring } from '../ui/charts';
import { COMPLIANCE } from '../../services/demoData';
import { go } from '../../hooks/useRoute';

const ICONS: Record<string, any> = { iso: LuShieldCheck, soc2: LuFingerprint, gdpr: LuScale, hipaa: LuHeartPulse };

export function ComplianceStatus() {
  return (
    <Panel title="COMPLIANCE STATUS" subtitle="Continuous Governance & Controls" className="p-compliance">
      <div className="comp-row">
        {COMPLIANCE.map((c) => {
          const Icon = ICONS[c.id];
          return (
            <div className="comp" key={c.id} title={`${c.name}: ${c.score}% · ${c.controls}`}>
              <Ring value={c.score} size={38} stroke={3}><Icon /></Ring>
              <b>{c.name}</b>
              <small>Compliant</small>
            </div>
          );
        })}
      </div>
      <button className="btn wide" onClick={() => go('reports')}>View Compliance Report</button>
    </Panel>
  );
}
