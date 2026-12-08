export const mergeNotes = (ownNotes, sharedNotes) =>
  [...ownNotes, ...sharedNotes].sort(
    (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
  )
