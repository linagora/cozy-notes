import { fetchSharedDriveNotes } from './useSharedDriveNotes'

const noteDrive = {
  _id: 'drive-note',
  active: true,
  drive_root_type: 'file',
  rules: [{ mime: 'text/vnd.cozy.note+markdown', values: ['note-id'] }]
}

const setup = (drives, statById) => {
  const collection = jest.fn(doctype =>
    doctype === 'io.cozy.sharings'
      ? { fetchSharedDrives: async () => ({ data: drives }) }
      : { statById }
  )
  return { collection }
}

describe('fetchSharedDriveNotes', () => {
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('returns the notes received as file drives, with their drive', async () => {
    const statById = jest.fn(async id => ({ data: { _id: id, name: 'A' } }))
    const client = setup(
      [
        noteDrive,
        { ...noteDrive, _id: 'mine', owner: true },
        { ...noteDrive, _id: 'pending', active: false },
        { ...noteDrive, _id: 'folder', drive_root_type: 'directory' },
        { ...noteDrive, _id: 'pdf', rules: [{ mime: 'application/pdf' }] }
      ],
      statById
    )

    expect(await fetchSharedDriveNotes(client)).toEqual([
      { _id: 'note-id', name: 'A', driveId: 'drive-note' }
    ])
    expect(client.collection).toHaveBeenCalledWith('io.cozy.files', {
      driveId: 'drive-note'
    })
    expect(statById).toHaveBeenCalledTimes(1)
  })

  it('skips a trashed note and a note whose owner does not answer', async () => {
    const statById = jest
      .fn()
      .mockResolvedValueOnce({ data: { _id: 'a', trashed: true } })
      .mockRejectedValueOnce(new Error('502'))
      .mockResolvedValueOnce({ data: { _id: 'c' } })
    const client = setup(
      [noteDrive, { ...noteDrive, _id: 'down' }, { ...noteDrive, _id: 'ok' }],
      statById
    )

    expect(await fetchSharedDriveNotes(client)).toEqual([
      { _id: 'c', driveId: 'ok' }
    ])
  })
})
