// Bundles the app with esbuild and writes:
//   dist/index.html + dist/app.js + dist/app.css   (normal build)
//   dist/cybershield-ai.html                       (single self-contained file, opens by double-click)
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');
mkdirSync('dist', { recursive: true });

const options = {
  entryPoints: { app: 'src/main.tsx' },
  bundle: true,
  outdir: 'dist',
  format: 'iife',
  target: 'es2020',
  jsx: 'automatic',
  minify: !watch,
  sourcemap: watch,
  loader: { '.css': 'css', '.jpg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl' },
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
  logLevel: 'info',
};

const shell = (head, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>CyberShield AI — Enterprise Threat Intelligence Command Center</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z' fill='%23051225' stroke='%2300d9ff' stroke-width='2'/%3E%3C/svg%3E" />
${head}
</head>
<body>
<div id="root"></div>
${body}
</body>
</html>
`;

async function writeHtml() {
  const js = readFileSync('dist/app.js', 'utf8').replace(/<\/script>/g, '<\\/script>');
  const css = readFileSync('dist/app.css', 'utf8');
  writeFileSync('dist/index.html', shell('<link rel="stylesheet" href="app.css" />', '<script src="app.js"></script>'));
  writeFileSync('dist/cybershield-ai.html', shell(`<style>${css}</style>`, `<script>${js}</script>`));
}

if (watch) {
  const ctx = await context({ ...options, plugins: [{ name: 'html', setup(b) { b.onEnd(writeHtml); } }] });
  await ctx.watch();
} else {
  await build(options);
  await writeHtml();
}
