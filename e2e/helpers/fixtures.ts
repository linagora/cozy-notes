import { test as base, expect } from '@playwright/test'
import type {
  Browser,
  BrowserContextOptions,
  Page,
  TestInfo,
} from '@playwright/test'

import { USERS, type UserLabel } from './config'
import { provision } from './stack'
import { NotesPage } from '../pages/NotesPage'

interface Fixtures {
  alicePage: Page
  bobPage: Page
  charliePage: Page
  aliceNotes: NotesPage
  bobNotes: NotesPage
  charlieNotes: NotesPage
}

// Each worker (including a retry) gets fresh instances and unknown contacts.
const provisioned = new Set<UserLabel>()
function userPageFixture(label: UserLabel) {
  return async (
    {
      browser,
      contextOptions,
    }: { browser: Browser; contextOptions: BrowserContextOptions },
    use: (page: Page) => Promise<void>,
    testInfo: TestInfo
  ): Promise<void> => {
    const user = USERS[label]
    if (!provisioned.has(label)) {
      provision(user, label)
      provisioned.add(label)
    }
    const context = await browser.newContext(contextOptions)
    const errors: string[] = []
    try {
      const page = await context.newPage()
      page.on('pageerror', (err) => errors.push(err.stack ?? err.message))
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      await page.goto(user.appUrl)
      const password = page.locator('input[type=password]')
      await password.fill(user.passphrase)
      await password.press('Enter')
      await page.waitForURL(user.appUrl)
      await use(page)
    } finally {
      if (errors.length && testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach(`${label}-errors.log`, {
          body: errors.join('\n'),
          contentType: 'text/plain',
        })
      }
      await context.close()
    }
  }
}

export const test = base.extend<Fixtures>({
  alicePage: userPageFixture('alice'),
  bobPage: userPageFixture('bob'),
  charliePage: userPageFixture('charlie'),
  aliceNotes: async ({ alicePage }, use) => {
    await use(new NotesPage(alicePage, USERS.alice))
  },
  bobNotes: async ({ bobPage }, use) => {
    await use(new NotesPage(bobPage, USERS.bob))
  },
  charlieNotes: async ({ charliePage }, use) => {
    await use(new NotesPage(charliePage, USERS.charlie))
  },
})

export { expect }
let stampCounter = 0
export const stamp = (): string =>
  `${Date.now()}-${process.pid}-${++stampCounter}`
