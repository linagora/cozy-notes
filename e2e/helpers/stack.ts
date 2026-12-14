import type { APIRequestContext } from '@playwright/test'

import { schemaOrdered } from '../../src/lib/collab/schema'
import { stackExec, type User } from './config'

export const provision = (user: User, label: string): void => {
  stackExec(
    'instances',
    'add',
    user.instance,
    '--email',
    user.email,
    '--public-name',
    label,
    '--passphrase',
    user.passphrase,
    '--locale',
    'en'
  )
  stackExec(
    'apps',
    'install',
    'notes',
    'file:///app/notes',
    '--domain',
    user.instance
  )
  stackExec(
    'features',
    'flags',
    '--domain',
    user.instance,
    JSON.stringify({
      'drive.shared-drive.enabled': true,
      'drive.federated-shared-folder.enabled': true,
    })
  )
}

interface CreateNoteParams {
  request: APIRequestContext
  owner: User
  title: string
  text: string
}

export const createNote = async ({
  request,
  owner,
  title,
  text,
}: CreateNoteParams): Promise<void> => {
  const token = stackExec(
    'instances',
    'token-cli',
    owner.instance,
    'io.cozy.files'
  )
  const response = await request.post(
    `http://127.0.0.1:${process.env.COZY_E2E_STACK_PORT}/notes`,
    {
      headers: {
        Host: owner.instance,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/vnd.api+json',
      },
      data: {
        data: {
          type: 'io.cozy.notes.documents',
          attributes: {
            title,
            schema: schemaOrdered,
            content: {
              type: 'doc',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text }] },
              ],
            },
          },
        },
      },
      failOnStatusCode: true,
    }
  )
  await response.dispose()
}
