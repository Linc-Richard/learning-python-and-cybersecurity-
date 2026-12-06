// PythonNexus release pipeline.
//
//   node scripts/release.mjs
//
// Gate: smoke suite -> python release tests -> production build -> launcher
// smoke from the assembled bundle -> manifest.json. Assemblies the portable
// release folder at release/PythonNexus and the manifest at release/manifest.json.
//
// Portions of the assembled bundle ship as "el-only" (this is single-platform
// delivery; the installer works per-user without admin rights).

import { createServer } from 'vite'
import { rmSync, cpSync, mkdirSync, writeFileSync, readdirSync, statSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawnSync, execFileSync } from 'node:child_process'
import { join, resolve, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import net from 'node:net'
import os from 'node:os'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const release = join(root, 'release')
const bundle = join(release, 'PythonNexus')
const APP_VERSION = '1.0.0'

const py = process.env.PYTHON || 'python'

function freePort() {
  return new Promise((yep) => {
    const srv = net.createServer()
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => yep(port))
    })
  })
}

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', ...opts })
  if (res.status !== 0) {
    console.error(`[release] command failed: ${cmd} ${args.join(' ')}`)
    console.error(res.stdout || res.stderr)
    process.exit(res.status === null ? 1 : res.status)
  }
  return res.stdout
}

function sha256OfFile(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex')
}

function walk(dir, base) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p, base))
    else out.push(relative(base, p))
  }
  return out
}

function listDirs(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      out.push(p, ...listDirs(p))
    }
  }
  return out
}

async function main() {
  console.log('[release] running frontend smoke suite…')
  execFileSync(process.execPath, ['scripts/smoke.mjs'], { cwd: root, stdio: 'inherit' })

  console.log('[release] running python release tests…')
  run(py, ['tests/release_test.py'])

  console.log('[release] building frontend (npm run build)…')
  run('cmd.exe', ['/d', '/s', '/c', 'npm.cmd run build'])

  console.log('[release] assembling portable bundle…')
  rmSync(bundle, { recursive: true, force: true })
  mkdirSync(bundle)

  cpSync(join(root, 'dist'), join(bundle, 'web'), { recursive: true })
  mkdirSync(join(bundle, 'desktop'))
  for (const f of ['paths.py', 'service_manager.py', 'win_utils.py', 'launcher.py', 'check_environment.py']) {
    cpSync(join(root, 'desktop', f), join(bundle, 'desktop', f))
  }
  writeFileSync(join(bundle, 'desktop', 'portable.flag'), 'portable data root rev 1\n')
  mkdirSync(join(bundle, 'python_service'))
  cpSync(join(root, 'python_service', 'server.py'), join(bundle, 'python_service', 'server.py'))
  writeFileSync(join(bundle, 'README.txt'),
    `PythonNexus ${APP_VERSION} (portable)\n\n` +
    'Run it by double-clicking desktop\\launcher.py (associate .py with Python) or:\n' +
    '    python desktop\\launcher.py\n' +
    'A portable.flag next to the app keeps all its data inside desktop\\data_root.\n' +
    'For a normal install use release\\scripts\\install.py .\n')

  // End-to-end gate: run the launcher smoke from the ASSEMBLED bundle using a
  // transient data dir, so we prove the shipped files (not the repo) work.
  console.log('[release] launcher smoke from assembled bundle…')
  const tempData = join(os.tmpdir(), `pnx-release-smoke-${Date.now()}`)
  const srvPort = await freePort()
  const webPort = await freePort()
  const smoke = spawnSync(py, [
    join(bundle, 'desktop', 'launcher.py'), '--smoke',
    '--port', String(srvPort), '--web-port', String(webPort),
  ], {
    cwd: bundle,
    encoding: 'utf8',
    env: { ...process.env, PYTHONNEXUS_DATA_DIR: tempData },
    timeout: 120000,
  })
  const smokeOut = `${smoke.stdout || ''}${smoke.stderr || ''}`
  if (smoke.status !== 0 || !/SMOKE_OK/.test(smokeOut)) {
    console.error('[release] assembled-bundle smoke FAILED:')
    console.error(smokeOut)
    process.exit(1)
  }
  rmSync(tempData, { recursive: true, force: true })
  // Clean transient bytecode the smoke run compiled before we hash the bundle.
  for (const rel of walk(bundle, bundle)) {
    if (/__pycache__|\.pyc$|\.pyo$/.test(rel)) rmSync(join(bundle, rel), { recursive: true, force: true })
  }
  for (const d of listDirs(bundle)) {
    if (d.endsWith('__pycache__')) rmSync(d, { recursive: true, force: true })
  }
  console.log('[release] bundled launcher SMOKE_OK')

  // Manifest with hashes.
  const files = walk(bundle, bundle).map((p) => join(bundle, p))
  const manifest = {
    app: 'PythonNexus',
    version: APP_VERSION,
    platform: process.platform,
    generatedAt: new Date().toISOString(),
    bundle: relative(root, bundle),
    fileCount: files.length,
    files: files.map((p) => ({
      path: relative(bundle, p).replace(/\\/g, '/'),
      bytes: statSync(p).size,
      sha256: sha256OfFile(p),
    })),
  }
  writeFileSync(join(release, 'manifest.json'), JSON.stringify(manifest, null, 2))
  console.log(`[release] wrote release/manifest.json (${manifest.fileCount} files).`)
  console.log('[release] done. Bundle at: ', relative(root, bundle))
}

main().catch((err) => {
  console.error('[release] FAILED:', err)
  process.exit(1)
})