import { compose } from '../helpers/config'

const globalTeardown = (): void => {
  if (process.env.E2E_PERSIST !== '1') compose('down', '--volumes')
}

export default globalTeardown
