import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children?: ReactNode;
}

/** Glass-style dashboard panel with thin blue border, used by every section. */
export function Panel({ title, subtitle, right, className = '', bodyClassName = '', children }: PanelProps) {
  return (
    <section className={`panel ${className}`}>
      <header className="panel-head">
        <div className="panel-titles">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {right && <div className="panel-right">{right}</div>}
      </header>
      <div className={`panel-body ${bodyClassName}`}>{children}</div>
    </section>
  );
}
