/**
 * Runs a TypeScript script from scripts/ by bundling it with the esbuild that
 * ships inside vite — no extra dependency, no ts-node.
 *
 *   node scripts/run-ts.mjs scripts/calibrate.mts
 */
import { build } from 'esbuild'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const entry = process.argv[2]
if (!entry) {
  console.error('usage: node scripts/run-ts.mjs <script.mts>')
  process.exit(1)
}
const outDir = path.resolve('node_modules/.cache/izakaya')
mkdirSync(outDir, { recursive: true })
const outfile = path.join(outDir, path.basename(entry).replace(/\.mts$/, '.mjs'))
await build({
  entryPoints: [entry],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
  logLevel: 'error',
})
await import(pathToFileURL(outfile).href)
