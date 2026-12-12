import type { Severity } from '../../types';
import { SEVERITY_LABEL } from '../../utils/format';

export function StatusBadge({ severity, className = '' }: { severity: Severity; className?: string }) {
  return <span className={`sev-badge sev-${severity} ${className}`}>{SEVERITY_LABEL[severity]}</span>;
}

export function StatusDot({ ok = true, title }: { ok?: boolean; title?: string }) {
  return <span className={`status-dot ${ok ? 'ok' : 'bad'}`} title={title} aria-label={title} />;
}

export function Chip({ children, tone = 'blue' }: { children?: any; tone?: 'blue' | 'green' | 'red' | 'amber' }) {
  return <span className={`chip chip-${tone}`}>{children}</span>;
}
