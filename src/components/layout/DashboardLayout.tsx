import type { ReactNode } from 'react';
import type { Route } from '../../hooks/useRoute';
import { TopNavigation } from './TopNavigation';

export function DashboardLayout({ route, children }: { route: Route; children?: ReactNode }) {
  return (
    <>
      <div className="soc-backdrop" aria-hidden="true" />
      <div className="app-frame">
        <div className="app-shell">
          <TopNavigation route={route} />
          <main className={`app-main route-${route}`}>{children}</main>
        </div>
      </div>
    </>
  );
}
