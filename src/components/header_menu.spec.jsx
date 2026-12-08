import { getDisplayedName } from './header_menu'

const DEFAULT_NAME = 'New note 2026-12-08T13-37-19+01-00'

const makeFile = (name, savedTitle) => ({
  type: 'file',
  name,
  metadata: { title: savedTitle }
})

describe('getDisplayedName', () => {
  it('shows the title while the file still has its first name', () => {
    const file = makeFile(`${DEFAULT_NAME}.cozy-note`, '')
    expect(getDisplayedName(file, 'My title')).toBe('My title')
  })

  it('shows the new title before the file is renamed', () => {
    const file = makeFile('Old title.cozy-note', 'Old title')
    expect(getDisplayedName(file, 'New title')).toBe('New title')
  })

  it('shows the new title when the saved one has a forbidden character', () => {
    const file = makeFile('L-été.cozy-note', "L'été")
    expect(getDisplayedName(file, 'New title')).toBe('New title')
  })

  it('keeps the name of a file renamed by hand', () => {
    const file = makeFile('Renamed in Drive.cozy-note', 'Old title')
    expect(getDisplayedName(file, 'New title')).toBe('Renamed in Drive')
  })

  it('keeps the name of a file whose saved title is empty', () => {
    const file = makeFile('A.cozy-note', '')
    expect(getDisplayedName(file, 'New title')).toBe('A')
  })

  it('shows the file name of a note without title', () => {
    const file = makeFile(`${DEFAULT_NAME}.cozy-note`, '')
    expect(getDisplayedName(file, '')).toBe(DEFAULT_NAME)
  })
})
