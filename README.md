# CyberShield AI — Enterprise Cybersecurity Command Center (demo)

All numbers, events, hosts, IPs, indicators and "actors" are **simulated** and labelled as such in the UI
and in every generated report. Nothing here detects, blocks or prevents a real attack.

## Run it
- Quick: open `dist/cybershield-ai.html` in a browser (single self-contained file).
- Rebuild: `npm run build` (esbuild) · type-check: `npm run typecheck`

## Pages
Dashboard · Threats · Endpoints · Cloud · Network · Intelligence · Reports · Settings (hash routes: `#/threats` …)

## Notes on this build
Built in an offline sandbox, so these were substituted for the libraries in the brief:
- Tailwind CSS → hand-written CSS design system (`src/styles.css`)
- Recharts → small SVG charts on `d3-shape` (`src/components/ui/charts.tsx`)
- Framer Motion → CSS / SVG animation
- React Router → tiny hash router (`src/hooks/useRoute.ts`)
- Lucide → `react-icons/lu` (the same Lucide icons)
- Vite → esbuild (`build.mjs`)
- World map → stylised dot-matrix drawn from simplified continent outlines (no country borders)
- `src/types/react-shim.d.ts` stands in for `@types/react`; delete it after installing real types.
