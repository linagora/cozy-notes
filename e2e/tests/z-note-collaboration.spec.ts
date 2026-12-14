import { test, expect, stamp } from '../helpers/fixtures'
import { shareNoteByEmail } from '../helpers/sharing'

test('Alice and Charlie see each other’s renames and concurrent edits after reopening', async ({
  request,
  aliceNotes,
  charlieNotes,
}) => {
  const name = `Collaborative note ${stamp()}`
  const original = 'The owner wrote the first line.'
  await shareNoteByEmail({
    request,
    owner: aliceNotes,
    recipient: charlieNotes,
    name,
    text: original,
  })
  await charlieNotes.openSharedNote(name)
  const participants = [aliceNotes, charlieNotes]
  const finalTitle = `${name} by Charlie`

  for (const [author, renamed] of [
    [aliceNotes, `${name} by Alice`],
    [charlieNotes, finalTitle],
  ] as const) {
    await author.title.fill(renamed)
    for (const notes of participants) await notes.expectTitle(renamed)
  }

  await aliceNotes.append('Alice edited.')
  await expect(charlieNotes.editor).toContainText('Alice edited.')
  await charlieNotes.append('Charlie edited.')
  await expect(aliceNotes.editor).toContainText('Charlie edited.')
  await Promise.all([
    aliceNotes.append('Alice concurrent.'),
    charlieNotes.append('Charlie concurrent.'),
  ])
  for (const notes of participants) {
    await expect(notes.editor).toContainText('Alice concurrent.')
    await expect(notes.editor).toContainText('Charlie concurrent.')
    await notes.expectSaved()
  }
  const saved = await aliceNotes.documentText()
  for (const text of [original, 'Alice edited.', 'Charlie edited.'])
    expect(saved).toContain(text)
  await expect.poll(() => charlieNotes.documentText()).toBe(saved)

  for (const notes of participants) {
    await notes.returnToList()
    await notes.row(finalTitle).click()
    await notes.expectTitle(finalTitle)
    await expect.poll(() => notes.documentText()).toBe(saved)
  }
})
