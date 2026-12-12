import { Component } from 'react';
import { AppStateProvider } from './state/AppState';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { useRoute } from './hooks/useRoute';
import type { Route } from './hooks/useRoute';
import Dashboard from './pages/Dashboard';
import Threats from './pages/Threats';
import Endpoints from './pages/Endpoints';
import Cloud from './pages/Cloud';
import Network from './pages/Network';
import Intelligence from './pages/Intelligence';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

const PAGES: Record<Route, () => any> = {
  dashboard: Dashboard, threats: Threats, endpoints: Endpoints, cloud: Cloud,
  network: Network, intelligence: Intelligence, reports: Reports, settings: Settings,
};

function Shell() {
  const route = useRoute();
  const Page = PAGES[route];
  return (
    <DashboardLayout route={route}>
      <Page />
    </DashboardLayout>
  );
}

/** Error state: a crash in one page never leaves the user with a blank screen. */
class ErrorBoundary extends (Component as any) {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="fatal">
          <h2>Something went wrong</h2>
          <p>{this.state.error.message}</p>
          <button className="btn" onClick={() => { window.location.hash = '/dashboard'; this.setState({ error: null }); }}>Back to dashboard</button>
        </div>
      );
    }
    return this.props.children;
  }
}

const Boundary: any = ErrorBoundary;

export default function App() {
  return (
    <Boundary>
      <AppStateProvider>
        <Shell />
      </AppStateProvider>
    </Boundary>
  );
}
