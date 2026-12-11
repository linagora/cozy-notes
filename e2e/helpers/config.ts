import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

export const ROOT = resolve(__dirname, '../..')
const worktree = createHash('sha256').update(ROOT).digest('hex').slice(0, 10)
const projectName = process.env.E2E_PROJECT_NAME || `notes-e2e-${worktree}`

export function compose(...args: string[]): string {
  return execFileSync(
    'docker',
    ['compose', '-p', projectName, '-f', 'docker-compose.e2e.yml', ...args],
    { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }
  ).trim()
}

export function stackExec(...args: string[]): string {
  return compose('exec', '-T', 'stack', 'cozy-stack', ...args)
}

export interface User {
  instance: string
  appUrl: string
  email: string
  passphrase: string
}

function user(label: string): User {
  const slug = `${label}-${process.env.E2E_RUN_ID}-${
    process.env.TEST_WORKER_INDEX || 0
  }`
  const host = `${slug}.notes.localhost:${process.env.COZY_E2E_STACK_PORT}`
  return {
    instance: host,
    appUrl: `http://notes.${host}/`,
    email: `${slug}@notes.example.test`,
    passphrase: 'cozy',
  }
}

export const USERS = {
  alice: user('alice'),
  bob: user('bob'),
  charlie: user('charlie'),
}
export type UserLabel = keyof typeof USERS
