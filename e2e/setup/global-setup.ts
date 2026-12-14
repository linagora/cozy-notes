import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'

import { compose, ROOT } from '../helpers/config'

const freePort = async (): Promise<number> => {
  const server = createServer()
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as AddressInfo).port
      server.close((error) => (error ? reject(error) : resolve(port)))
    })
  })
}

const globalSetup = async (): Promise<void> => {
  if (!existsSync(join(ROOT, 'build/manifest.webapp'))) {
    execFileSync('yarn', ['build'], { cwd: ROOT, stdio: 'inherit' })
  }
  const persist = process.env.E2E_PERSIST === '1'
  if (!persist || process.env.E2E_RESET === '1') compose('down', '--volumes')

  // Reuse the published stack port when attaching to a persistent runtime.
  const existingPort = compose(
    'ps',
    '--format',
    '{{range .Publishers}}{{if .PublishedPort}}{{.PublishedPort}}{{end}}{{end}}',
    'coredns'
  )
  process.env.COZY_E2E_STACK_PORT = String(
    existingPort || process.env.COZY_E2E_STACK_PORT || (await freePort())
  )
  process.env.E2E_RUN_ID = randomBytes(5).toString('hex')
  try {
    compose('up', '-d', '--no-recreate', '--wait', '--wait-timeout', '120')
    process.env.E2E_MAILPIT_URL = 'http://' + compose('port', 'mailpit', '8025')
  } catch (error) {
    if (!persist) compose('down', '--volumes')
    throw error
  }
}

export default globalSetup
