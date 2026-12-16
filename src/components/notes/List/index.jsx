import AppTitle from 'components/notes/List/AppTitle'
import List from 'components/notes/List/List'
import styles from 'components/notes/List/list.styl'
import Add, { AddMobile } from 'components/notes/add'
import { useSharedDriveNotes } from 'hooks/useSharedDriveNotes'
import React from 'react'
import { Breakpoints } from 'types/enums'

import { BarRight } from 'cozy-bar'
import { Query, Q } from 'cozy-client'
import Stack from 'cozy-ui/transpiled/react/Stack'

import { WithBreakpoints } from './WithBreakpoints'
import { mergeNotes } from './helpers'

const shouldDisplayAddButton = (fetchStatus, notes) =>
  fetchStatus === 'loaded' && notes.length > 0

const ListView = () => {
  const { notes: sharedNotes, isLoaded: areSharedNotesLoaded } =
    useSharedDriveNotes()
  return (
    <Query query={() => Q('io.cozy.notes')}>
      {({
        data: ownNotes,
        fetchStatus: queryFetchStatus,
        lastFetch,
        hasMore,
        fetchMore
      }) => {
        // Loading the next page must not replace the notes already listed
        const fetchStatus =
          queryFetchStatus === 'loading' && lastFetch
            ? 'loaded'
            : queryFetchStatus
        const notes = mergeNotes(ownNotes, sharedNotes)
        // The shared notes may arrive after the (empty) list of own notes
        const listFetchStatus =
          notes.length === 0 && !areSharedNotesLoaded ? 'loading' : fetchStatus
        return (
          <>
            <Stack>
              <WithBreakpoints hideOn={Breakpoints.Mobile}>
                <div
                  className={
                    notes.length > 0
                      ? `${styles.appHeader} u-flex u-flex-justify-between u-flex-items-center u-mt-1`
                      : ''
                  }
                >
                  {notes.length > 0 && <AppTitle />}

                  {shouldDisplayAddButton(fetchStatus, notes) && <Add />}
                </div>
              </WithBreakpoints>

              <List
                notes={notes}
                fetchStatus={listFetchStatus}
                hasMore={hasMore}
                fetchMore={fetchMore}
              />
            </Stack>

            {shouldDisplayAddButton(fetchStatus, notes) && (
              <WithBreakpoints showOn={Breakpoints.Mobile}>
                <BarRight>
                  <AddMobile />
                </BarRight>
              </WithBreakpoints>
            )}
          </>
        )
      }}
    </Query>
  )
}

export default ListView
