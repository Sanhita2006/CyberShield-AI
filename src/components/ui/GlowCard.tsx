import type { ReactNode } from 'react';

export function GlowCard({ className = '', children, onClick }: { className?: string; children?: ReactNode; onClick?: () => void }) {
  return (
    <div className={`glow-card ${className}`} onClick={onClick} role={onClick ? 'button' : undefined}>
      {children}
    </div>
  );
}
