import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
mkdirSync('data', { recursive: true })
const env = {
  ...process.env,
  LITTLEVERSE_DATA: mkdtempSync(resolve('data/test-')),
  NEW_OWNER_PASSWORD: process.env.LV_TEST_PASSWORD,
  PUBLIC_ORIGIN: 'http://127.0.0.1:3100',
  RESEND_API_KEY: '',
}
execFileSync(process.execPath, ['scripts/owner.mjs'], { env })
const app = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', '3100', '-H', '127.0.0.1'],
  { env, stdio: 'inherit' }
)
process.on('SIGTERM', () => app.kill('SIGTERM'))
app.on('exit', (code) => process.exit(code || 0))
