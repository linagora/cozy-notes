import { test, expect, stamp } from '../helpers/fixtures'
import { shareNoteByEmail } from '../helpers/sharing'

test('Bob accepts the emailed invitation and opens the note from his Notes list', async ({
  request,
  aliceNotes,
  bobNotes,
}) => {
  const name = `Shared note ${stamp()}`
  const text = 'The owner wrote the first line.'
  await shareNoteByEmail({
    request,
    owner: aliceNotes,
    recipient: bobNotes,
    name,
    text,
  })

  await bobNotes.openSharedNote(name)
  await bobNotes.expectTitle(name)
  await expect(bobNotes.editor).toHaveText(text)
})
