const { test, expect } = require('@playwright/test')

const password = 'cozy'
const originalText = 'The owner wrote the first line.'

function instance(user) {
  return `http://${user}.localhost:18084`
}

function notes(user) {
  return `http://notes.${user}.localhost:18084/`
}

function title(page) {
  return page.getByPlaceholder('Write your title')
}

function editor(page) {
  return page.locator('.ProseMirror[contenteditable=true]')
}

function noteRow(page, name) {
  return page
    .getByRole('button')
    .filter({ has: page.getByText(name, { exact: true }) })
}

async function login(page, user) {
  await page.goto(notes(user))
  const passphrase = page.locator('input[type=password]')
  await passphrase.fill(password)
  await passphrase.press('Enter')
  await expect(
    page.getByText('Add a note', { exact: true }).first()
  ).toBeVisible()
}

async function returnToList(page, user) {
  await page.locator(`a[href="${notes(user)}"]`).click()
  await expect(
    page.getByText('Add a note', { exact: true }).first()
  ).toBeVisible()
}

async function invitationLink(request, email, noteName) {
  const mailbox = 'http://127.0.0.1:18025/api/v1'
  const query = new URLSearchParams({ query: `to:${email} "${noteName}"` })
  let invitation
  await expect(async () => {
    const search = await request.get(`${mailbox}/search?${query}`)
    expect(search.ok()).toBe(true)
    const { messages } = await search.json()
    expect(messages).toHaveLength(1)
    const message = await request.get(`${mailbox}/message/${messages[0].ID}`)
    expect(message.ok()).toBe(true)
    const { Text: body } = await message.json()
    expect(body).toContain(noteName)
    const link = body.match(/https?:\/\/[^\s<>]+\/sharings\/[^\s<>]+/)
    expect(link, 'invitation URL in the delivered message').toBeTruthy()
    invitation = new URL(link[0])
    expect(invitation.origin).toBe(instance('alice'))
    expect(invitation.pathname).toMatch(/^\/sharings\/[^/]+\/discovery$/)
  }).toPass({ timeout: 20_000 })
  return invitation.href
}

async function shareNote(owner, recipient, user, request) {
  const name = `Shared note for ${user}`
  const email = `${user}@notes.example.test`
  await Promise.all([login(owner, 'alice'), login(recipient, user)])
  await owner.getByText('Add a note', { exact: true }).first().click()
  await title(owner).fill(name)
  await editor(owner).fill(originalText)
  await expect(owner.getByText(/Up to date/).first()).toBeVisible()
  await returnToList(owner, 'alice')
  await noteRow(owner, name).click()
  await owner.getByRole('button', { name: 'Share', exact: true }).click()
  const dialog = owner.getByRole('dialog')
  await dialog.getByPlaceholder('Add contacts').fill(email)
  await owner.getByText(email, { exact: false }).last().click()
  await expect(dialog.getByText('Editor', { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Done' }).click()

  await recipient.goto(await invitationLink(request, email, name))
  await recipient.locator('select[name=domain]').selectOption('')
  await recipient.locator('input[name=slug]').fill(instance(user))
  await recipient.locator('button[type=submit]').click()
  if (new URL(recipient.url()).pathname === '/auth/authorize/sharing') {
    await recipient
      .locator('form[action="/auth/authorize/sharing"] button[type=submit]')
      .click()
  }
  await recipient.goto(notes(user))
  const sharedNote = noteRow(recipient, name)
  await expect(sharedNote.getByRole('link')).toHaveAttribute(
    'href',
    /#\/sharings$/
  )
  await sharedNote.click()
  return name
}

async function checkTitle(page, name) {
  await expect(title(page)).toHaveValue(name)
  await expect(page.locator('strong').filter({ hasText: name })).toHaveText(
    name
  )
  await expect(page).toHaveTitle(new RegExp(name))
}

async function append(page, text) {
  await editor(page).press('ControlOrMeta+End')
  await page.keyboard.insertText(' ' + text)
}

async function documentText(page) {
  return editor(page).evaluate((element) => {
    const copy = element.cloneNode(true)
    // Each editor renders the other participant's cursor inside the document.
    copy
      .querySelectorAll('.ProseMirror-widget')
      .forEach((cursor) => cursor.remove())
    return copy.textContent
  })
}

const sharingTest = test.extend({
  recipient: async ({ browser }, use) => {
    const page = await browser.newPage()
    try {
      await use(page)
    } finally {
      await page.close()
    }
  },
})

sharingTest(
  'recipient accepts the emailed invitation and opens the note from Notes',
  async ({ page, recipient, request }) => {
    const name = await shareNote(page, recipient, 'bob', request)
    await checkTitle(recipient, name)
    await expect(editor(recipient)).toHaveText(originalText)
  }
)

sharingTest(
  'both editors receive renames and concurrent edits and can reopen the saved note',
  async ({ page, recipient, request }) => {
    await shareNote(page, recipient, 'charlie', request)
    const editors = [page, recipient]
    for (const [author, name] of [
      [page, 'Renamed by Alice'],
      [recipient, 'Renamed by Charlie'],
    ]) {
      await title(author).fill(name)
      for (const participant of editors) await checkTitle(participant, name)
    }

    await append(page, 'Alice edited.')
    await expect(editor(recipient)).toContainText('Alice edited.')
    await append(recipient, 'Charlie edited.')
    await expect(editor(page)).toContainText('Charlie edited.')
    await Promise.all([
      append(page, 'Alice concurrent.'),
      append(recipient, 'Charlie concurrent.'),
    ])
    for (const participant of editors) {
      await expect(editor(participant)).toContainText('Alice concurrent.')
      await expect(editor(participant)).toContainText('Charlie concurrent.')
      await expect(participant.getByText(/Up to date/).first()).toBeVisible()
    }
    const saved = await documentText(page)
    for (const text of [originalText, 'Alice edited.', 'Charlie edited.']) {
      expect(saved).toContain(text)
    }
    await expect.poll(() => documentText(recipient)).toBe(saved)

    for (const [participant, user] of [
      [recipient, 'charlie'],
      [page, 'alice'],
    ]) {
      await returnToList(participant, user)
      await noteRow(participant, 'Renamed by Charlie').click()
      await checkTitle(participant, 'Renamed by Charlie')
      await expect.poll(() => documentText(participant)).toBe(saved)
    }
  }
)
