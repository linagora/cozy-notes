import { compose } from '../helpers/config'

export default function globalTeardown(): void {
  if (process.env.E2E_PERSIST !== '1') compose('down', '--volumes')
}
