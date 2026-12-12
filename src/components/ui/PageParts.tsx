import type { ReactNode } from 'react';

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {children && <div className="tools">{children}</div>}
    </div>
  );
}

export function Kpi({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'red' | 'green' | 'amber' }) {
  return (
    <div className="kpi">
      <small>{label}</small>
      <b className={tone ?? ''}>{value}</b>
      {note && <span>{note}</span>}
    </div>
  );
}
