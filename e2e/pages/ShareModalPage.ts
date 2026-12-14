import { expect, type Page } from '@playwright/test'

import { t } from '../helpers/i18n'

export class ShareModalPage {
  readonly #page: Page

  constructor(page: Page) {
    this.#page = page
  }

  async inviteEditor(email: string): Promise<void> {
    const dialog = this.#page.getByRole('dialog')
    await dialog
      .getByPlaceholder(
        t('cozy-sharing:Files.share.shareByEmail.emailPlaceholder')
      )
      .fill(email)
    await this.#page.getByText(email, { exact: false }).last().click()
    await expect(
      dialog.getByText(t('cozy-sharing:Share.type.two-way'), { exact: true })
    ).toBeVisible()
    await dialog
      .getByRole('button', { name: t('cozy-sharing:FederatedFolder.share') })
      .click()
  }
}
