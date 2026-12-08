import { useEffect, useState } from 'react'

import { useClient } from 'cozy-client'

const NOTE_MIME = 'text/vnd.cozy.note+markdown'

export const isReceivedNoteDrive = sharing =>
  !sharing.owner &&
  sharing.active &&
  sharing.drive_root_type === 'file' &&
  sharing.rules?.[0]?.mime === NOTE_MIME

/**
 * Fetch the notes that other people shared with the user as shared drives.
 * These notes stay on the Cozy of their owner, so the stack does not list
 * them with the notes of the user.
 *
 * @param {import('cozy-client/types').CozyClient} client
 * @returns {Promise<object[]>} io.cozy.files documents with a `driveId`
 */
export const fetchSharedDriveNotes = async client => {
  const { data: drives } = await client
    .collection('io.cozy.sharings')
    .fetchSharedDrives()

  const notes = await Promise.all(
    drives.filter(isReceivedNoteDrive).map(async sharing => {
      try {
        const { data } = await client
          .collection('io.cozy.files', { driveId: sharing._id })
          .statById(sharing.rules[0].values[0])
        return data.trashed ? null : { ...data, driveId: sharing._id }
      } catch (error) {
        // The Cozy of the owner may be unreachable: the other notes are still listed
        // eslint-disable-next-line no-console
        console.warn(`Cannot fetch the note of the drive ${sharing._id}`, error)
        return null
      }
    })
  )
  return notes.filter(Boolean)
}

export const useSharedDriveNotes = () => {
  const client = useClient()
  const [notes, setNotes] = useState([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let isMounted = true
    const fetchNotes = async () => {
      try {
        const fetchedNotes = await fetchSharedDriveNotes(client)
        if (isMounted) setNotes(fetchedNotes)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('Cannot fetch the notes shared as drives', error)
      } finally {
        if (isMounted) setIsLoaded(true)
      }
    }
    fetchNotes()
    return () => {
      isMounted = false
    }
  }, [client])

  return { notes, isLoaded }
}
