import type { APIRequestContext } from '@playwright/test'

import { expect } from './fixtures'
import { createNote } from './stack'
import { InvitationPage } from '../pages/InvitationPage'
import type { NotesPage } from '../pages/NotesPage'
import type { User } from './config'

interface ReadInvitationParams {
  request: APIRequestContext
  owner: User
  recipient: User
  name: string
}

const readInvitation = async ({
  request,
  owner,
  recipient,
  name,
}: ReadInvitationParams): Promise<URL> => {
  const mailbox = `${process.env.E2E_MAILPIT_URL}/api/v1`
  const params = { query: `to:${recipient.email} "${name}"` }
  let messageId = ''
  await expect(async () => {
    const response = await request.get(`${mailbox}/search`, {
      params,
      failOnStatusCode: true,
    })
    const { messages } = await response.json()
    expect(messages).toHaveLength(1)
    messageId = messages[0].ID
  }).toPass({ timeout: 20_000 })
  const message = await request.get(`${mailbox}/message/${messageId}`, {
    failOnStatusCode: true,
  })
  const { Text: body } = await message.json()
  expect(body).toContain(name)
  const link = body.match(/https?:\/\/[^\s<>]+\/sharings\/[^\s<>]+/)?.[0]
  expect(link, 'invitation URL in the delivered message').toBeTruthy()
  const invitation = new URL(link)
  expect(invitation.origin).toBe(`http://${owner.instance}`)
  expect(invitation.pathname).toMatch(/^\/sharings\/[^/]+\/discovery$/)
  return invitation
}

interface ShareNoteByEmailParams {
  request: APIRequestContext
  owner: NotesPage
  recipient: NotesPage
  name: string
  text: string
}

export const shareNoteByEmail = async ({
  request,
  owner,
  recipient,
  name,
  text,
}: ShareNoteByEmailParams): Promise<void> => {
  await createNote({ request, owner: owner.user, title: name, text })
  await owner.goToList()
  await owner.row(name).click()
  const modal = await owner.share()
  await modal.inviteEditor(recipient.user.email)
  const link = await readInvitation({
    request,
    owner: owner.user,
    recipient: recipient.user,
    name,
  })
  await new InvitationPage(recipient.page).accept(link, recipient.user)
}
