import { mergeNotes } from './helpers'

describe('mergeNotes', () => {
  it('orders the notes of both lists by date, most recent first', () => {
    const own = [
      { _id: 'own-new', updated_at: '2026-12-08T10:00:00Z' },
      { _id: 'own-old', updated_at: '2026-12-08T08:00:00Z' }
    ]
    // 07:30 UTC, although it sorts last as a string
    const shared = [{ _id: 'shared', updated_at: '2026-12-08T09:30:00+02:00' }]

    expect(mergeNotes(own, shared).map(note => note._id)).toEqual([
      'own-new',
      'own-old',
      'shared'
    ])
  })
})
