import type { Page } from '@playwright/test'

import type { User } from '../helpers/config'

export class InvitationPage {
  readonly #page: Page

  constructor(page: Page) {
    this.#page = page
  }

  async accept(link: URL, recipient: User): Promise<void> {
    await this.#page.goto(link.href)
    await this.#page.locator('select[name=domain]').selectOption('')
    await this.#page
      .locator('input[name=slug]')
      .fill(`http://${recipient.instance}`)
    await this.#page.locator('button[type=submit]').click()
    if (new URL(this.#page.url()).pathname === '/auth/authorize/sharing') {
      await this.#page
        .locator('form[action="/auth/authorize/sharing"] button[type=submit]')
        .click()
    }
  }
}
