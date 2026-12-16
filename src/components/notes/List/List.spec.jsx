import { fireEvent, render } from '@testing-library/react'
import React from 'react'
import { AppLike } from 'test/AppLike'

import List from './List'

jest.mock('components/notes/List/NoteRow', () => {
  const MockNoteRow = ({ note }) => (
    <tr>
      <td>{note.name}</td>
    </tr>
  )
  return MockNoteRow
})

describe('List', () => {
  const setup = props =>
    render(
      <AppLike>
        <List
          notes={[{ _id: '1', name: 'A note' }]}
          fetchStatus="loaded"
          {...props}
        />
      </AppLike>
    )

  it('loads the next notes from the Load more button', () => {
    const fetchMore = jest.fn()
    const { getByText } = setup({ hasMore: true, fetchMore })

    fireEvent.click(getByText('Load more'))
    expect(fetchMore).toHaveBeenCalled()
  })

  it('has no Load more button on the last page', () => {
    const { getByText, queryByText } = setup({ hasMore: false })

    expect(getByText('A note')).toBeInTheDocument()
    expect(queryByText('Load more')).toBeNull()
  })
})
