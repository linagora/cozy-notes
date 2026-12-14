import { expect, type Locator, type Page } from '@playwright/test'
import escapeRegExp from 'lodash/escapeRegExp'

import type { User } from '../helpers/config'
import { t } from '../helpers/i18n'
import { ShareModalPage } from './ShareModalPage'

export class NotesPage {
  constructor(readonly page: Page, readonly user: User) {}

  get title(): Locator {
    return this.page.getByPlaceholder(t('Notes.Editor.title_placeholder'))
  }
  get editor(): Locator {
    return this.page.locator('.ProseMirror[contenteditable=true]')
  }

  async goToList(): Promise<void> {
    await this.page.goto(this.user.appUrl)
  }

  row(name: string): Locator {
    return this.page
      .getByRole('button')
      .filter({ has: this.page.getByText(name, { exact: true }) })
  }

  async returnToList(): Promise<void> {
    await this.page.locator(`a[href="${this.user.appUrl}"]`).click()
    await expect(
      this.page.getByText(t('Notes.Add.add_note'), { exact: true }).first()
    ).toBeVisible()
  }

  async share(): Promise<ShareModalPage> {
    await this.page
      .getByRole('button', {
        name: t('cozy-sharing:Notes.share.cta'),
        exact: true,
      })
      .click()
    return new ShareModalPage(this.page)
  }

  async openSharedNote(name: string): Promise<void> {
    await this.goToList()
    const row = this.row(name)
    await expect(row.getByRole('link')).toHaveAttribute('href', /#\/sharings$/)
    await row.click()
  }

  async expectTitle(name: string): Promise<void> {
    await expect(this.title).toHaveValue(name)
    await expect(
      this.page.locator('strong').filter({ hasText: name })
    ).toHaveText(name)
    await expect(this.page).toHaveTitle(new RegExp(escapeRegExp(name)))
  }

  async append(text: string): Promise<void> {
    await this.editor.press('ControlOrMeta+End')
    await this.page.keyboard.insertText(' ' + text)
  }

  async expectSaved(): Promise<void> {
    await expect(
      this.page.getByText(t('Notes.SavingIndicator.saved.default'), {
        exact: true,
      })
    ).toBeVisible()
  }

  async documentText(): Promise<string> {
    return this.editor.evaluate((element) => {
      const copy = element.cloneNode(true) as HTMLElement
      // The other participant's cursor is a widget inside the editor.
      copy
        .querySelectorAll('.ProseMirror-widget')
        .forEach((cursor) => cursor.remove())
      return copy.textContent ?? ''
    })
  }
}
