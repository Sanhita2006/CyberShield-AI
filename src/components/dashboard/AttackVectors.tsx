import { Panel } from '../ui/Panel';
import { HBar } from '../ui/charts';
import { useApp } from '../../state/AppState';
import type { AttackKind } from '../../types';

const ROWS: { kind: AttackKind; label: string; from: string; to: string }[] = [
  { kind: 'malware', label: 'Malware', from: '#a30d27', to: '#ff304f' },
  { kind: 'phishing', label: 'Phishing', from: '#a6411a', to: '#ff6a2c' },
  { kind: 'exploit', label: 'Exploits', from: '#a8641a', to: '#ffa42e' },
  { kind: 'unauthorized', label: 'Unauthorized Access', from: '#a87a1a', to: '#ffb347' },
  { kind: 'other', label: 'Other', from: '#0a7a62', to: '#00d6a0' },
];

export function AttackVectors() {
  const { vectors } = useApp();
  const total = Object.values(vectors).reduce((a, b) => a + b, 0);
  return (
    <Panel title="TOP ATTACK VECTORS" subtitle="Distribution by Vector" className="p-vectors">
      <ul className="vectors">
        {ROWS.map((r) => {
          const pct = (vectors[r.kind] / total) * 100;
          return (
            <li key={r.kind}>
              <span className="v-label">{r.label}</span>
              <HBar pct={pct * 2.4} from={r.from} to={r.to} height={4} />
              <b>{pct.toFixed(1)}%</b>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
