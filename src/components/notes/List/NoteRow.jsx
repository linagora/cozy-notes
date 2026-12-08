import { AppRoutes } from 'constants/routes'
import { DocumentTypes } from 'constants/strings'

import { Icon, FileTypeNote } from '@linagora/twake-icons'
import styles from 'components/notes/List/list.styl'
import {
  generateReturnUrlToNotesIndex,
  getDriveLink,
  getDriveSharingsLink
} from 'lib/utils'
import React, { useState, useCallback, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { translate } from 'twake-i18n'
import { Breakpoints } from 'types/enums'

import { withClient } from 'cozy-client'
import { CozyFile } from 'cozy-doctypes'
import {
  SharedRecipients,
  useNativeFileSharing,
  shareNative
} from 'cozy-sharing'
import ActionsMenu from 'cozy-ui/transpiled/react/ActionsMenu'
import { makeActions } from 'cozy-ui/transpiled/react/ActionsMenu/Actions'
import IconButton from 'cozy-ui/transpiled/react/IconButton'
import Typography from 'cozy-ui/transpiled/react/Typography'
import { TableRow, TableCell } from 'cozy-ui/transpiled/react/deprecated/Table'
import { useAlert } from 'cozy-ui/transpiled/react/providers/Alert'
import useBreakpoints from 'cozy-ui/transpiled/react/providers/Breakpoints'

import { NotePath } from './NotePath'
import { WithBreakpoints } from './WithBreakpoints'
import { deleteNote } from './actions/deleteNote'
import { shareNote } from './actions/shareNote'

const NoteRow = ({ note, f, t, client }) => {
  const { isMobile } = useBreakpoints()
  const location = useLocation()
  const navigate = useNavigate()
  const { filename, extension } = CozyFile.splitFilename(note)
  const [isMenuOpen, setMenuOpen] = useState(false)
  const { showAlert } = useAlert()
  const { isNativeFileSharingAvailable, shareFilesNative } =
    useNativeFileSharing()

  const openMenu = useCallback(
    e => {
      setMenuOpen(true)
      e.stopPropagation()
    },
    [setMenuOpen]
  )

  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen])

  const onDeleteNote = useCallback(async () => {
    try {
      await client.destroy(note)
      setMenuOpen(false)
      showAlert({ message: t('Notes.Delete.deleted'), severity: 'success' })
    } catch (error) {
      showAlert({ message: t('Notes.Delete.failed'), severity: 'error' })
    }
  }, [client, note, t, setMenuOpen, showAlert])

  const onShareNote = () => {
    navigate(AppRoutes.ShareFromList, {
      state: {
        backgroundLocation: location,
        shareModalProps: {
          document: { ...note, name: note.attributes.name },
          documentType: DocumentTypes.Notes,
          sharingDesc: note.attributes.name
        }
      }
    })
  }

  const actions = makeActions([shareNote, shareNative, deleteNote], {
    onDeleteNote,
    isNativeFileSharingAvailable,
    shareFilesNative,
    onShareNote,
    t
  })

  // A note shared as a drive stays on the Cozy of its owner: it has no path
  // here and only its owner can share or delete it
  const isSharedWithMe = !!note.driveId
  const drivePath = useMemo(
    () =>
      isSharedWithMe
        ? getDriveSharingsLink(client)
        : getDriveLink(client, note.dir_id),
    [client, note, isSharedWithMe]
  )
  const path = isSharedWithMe
    ? `/${t('Notes.List.shared_location')}/${note.name}`
    : note.path

  const menuTriggerRef = React.useRef()

  const goToNote = async () => {
    try {
      const url = await generateReturnUrlToNotesIndex(client, note)
      window.location.href = url
    } catch (error) {
      showAlert({ message: t('Error.loading_error_title'), severity: 'error' })
    }
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      goToNote()
    }
  }

  return (
    <>
      <TableRow
        className={`u-c-pointer ${styles.tableRow}`}
        role="button"
        tabIndex="0"
        onKeyDown={handleKeyDown}
        onClick={goToNote}
      >
        <TableCell
          className={`${styles.tableCellName} u-flex u-flex-items-center u-fz-medium`}
        >
          <Icon
            icon={FileTypeNote}
            size={32}
            className="u-mr-1 u-flex-shrink-0"
          />

          {isMobile ? (
            <div
              className="u-flex u-flex-column u-flex-grow-1"
              style={{ minWidth: 0 }}
            >
              <Typography display="inline" noWrap>
                {filename}
              </Typography>
              <NotePath drivePath={drivePath} path={path} noLink />
            </div>
          ) : (
            <div className="u-flex-grow-1">
              <Typography display="inline" noWrap>
                {filename}
              </Typography>
              <span className="u-ellipsis">{extension}</span>
            </div>
          )}
        </TableCell>

        <WithBreakpoints hideOn={Breakpoints.Mobile}>
          <TableCell className={styles.tableCell}>
            {t('Notes.List.at', {
              date: f(note.updated_at, 'dd MMMM'),
              time: f(note.updated_at, 'HH:mm')
            })}
          </TableCell>

          <TableCell
            className={`${styles.tableCell} u-flex-shrink-0`}
            onClick={e => e.stopPropagation()}
          >
            <NotePath drivePath={drivePath} path={path} />
          </TableCell>

          <TableCell className={styles.tableCell}>
            {!isSharedWithMe && (
              <Link
                onClick={e => e.stopPropagation()}
                to={AppRoutes.ShareFromList}
                state={{
                  backgroundLocation: location,
                  shareModalProps: {
                    document: { ...note, name: note.attributes.name },
                    documentType: DocumentTypes.Notes,
                    sharingDesc: note.attributes.name
                  }
                }}
              >
                <SharedRecipients docId={note._id} size={24} />
              </Link>
            )}
          </TableCell>
        </WithBreakpoints>

        <TableCell
          className={styles.tableCell}
          onClick={isMobile && !isSharedWithMe ? openMenu : undefined}
        >
          {!isSharedWithMe && (
            <span ref={menuTriggerRef}>
              <IconButton onClick={!isMobile ? openMenu : undefined}>
                <Icon icon="dots" />
              </IconButton>
            </span>
          )}
        </TableCell>
      </TableRow>
      {isMenuOpen && (
        <ActionsMenu
          open
          ref={menuTriggerRef}
          onClose={closeMenu}
          actions={actions}
          docs={[note]}
          autoClose
        ></ActionsMenu>
      )}
    </>
  )
}

export default translate()(withClient(NoteRow))
