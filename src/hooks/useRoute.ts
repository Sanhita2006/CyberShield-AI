import { useEffect, useState } from 'react';

export const ROUTES = ['dashboard', 'threats', 'endpoints', 'cloud', 'network', 'intelligence', 'reports', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

function read(): Route {
  const h = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return (ROUTES as readonly string[]).includes(h) ? (h as Route) : 'dashboard';
}

/** Tiny hash router: #/threats, #/cloud, ... (works from file:// too). */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (r: Route) => { window.location.hash = `/${r}`; };
