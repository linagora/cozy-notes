import { Slugs } from 'constants/strings'

import { useFetchIcons } from 'hooks/useFetchIcons'
import PropTypes from 'prop-types'
import React from 'react'
import { Breakpoints } from 'types/enums'

import { models } from 'cozy-client'
import Divider from 'cozy-ui/transpiled/react/Divider'
import Link from 'cozy-ui/transpiled/react/Link'
import Typography from 'cozy-ui/transpiled/react/Typography'
import AppIcon from 'cozy-ui-plus/dist/AppIcon'
import AppLinker from 'cozy-ui-plus/dist/AppLinker'

import { HeaderNotePath } from './HeaderNotePath'
import styles from './header_menu.styl'
import { WithBreakpoints } from './notes/List/WithBreakpoints'

// Same rule as the stack to name the file after the title (titleToFilename)
const FORBIDDEN_FILENAME_CHARS = /[/:<>"'?*|\\]/g
const DEFAULT_FILENAME_DATE =
  / \d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}(Z|[+-]\d{2}-\d{2})$/

/**
 * The file of a note is renamed some minutes after its title, so the title is
 * shown meanwhile. A file renamed by hand keeps its own name.
 *
 * @param {import('cozy-client/types').IOCozyFile} file - The file of the note
 * @param {string} [title] - The current title of the note
 * @returns {string} The name to display
 */
export const getDisplayedName = (file, title) => {
  const { filename } = models.file.splitFilename(file)
  const savedTitle = file.metadata?.title
  const isNamedAfterTitle = savedTitle
    ? savedTitle.replace(FORBIDDEN_FILENAME_CHARS, '-') === filename
    : DEFAULT_FILENAME_DATE.test(filename)
  return title && isNamedAfterTitle ? title : filename
}

/**
 * HeaderMenu component.
 *
 * @component
 * @param {string} props.homeHref - The home href.
 * @param {ReactNode} props.leftComponent - The left component.
 * @param {ReactNode} props.rightComponent - The right component.
 * @param {boolean} props.isPublic - Indicates if the component is public.
 * @param {boolean} props.hasBackButton - Indicates if the component has a back button.
 * @param {import('cozy-client/types').IOCozyFile} props.file - The file associated with the editor.
 * @param {string} [props.title] - The current title of the note.
 * @param {ReactNode} props.bannerComponent - The banner component.
 */
const HeaderMenu = ({
  homeHref,
  leftComponent,
  rightComponent,
  isPublic,
  hasBackButton,
  file,
  title,
  bannerComponent
}) => {
  const { fetchHomeIcon, fetchNoteIcon } = useFetchIcons()
  const displayedName = getDisplayedName(file, title)

  return (
    <header className={styles['header']}>
      <div
        className={`${styles['header-menu']} ${
          isPublic ? styles['public-view'] : ''
        }`}
      >
        <WithBreakpoints hideOn={Breakpoints.Mobile}>
          <AppLinker app={{ slug: Slugs.Home }} href={homeHref}>
            {({ href }) => (
              <Link
                {...(!isPublic && { href })}
                className={styles['home-link']}
              >
                <AppIcon
                  app={Slugs.Home}
                  alt={Slugs.Home}
                  fetchIcon={fetchHomeIcon}
                />
              </Link>
            )}
          </AppLinker>

          <Divider
            orientation="vertical"
            className={`u-ml-1 u-mt-half u-mb-half ${
              hasBackButton ? '' : 'u-mr-1'
            }`}
            flexItem
          />
        </WithBreakpoints>

        {leftComponent}

        <div className={styles['file-infos']}>
          <WithBreakpoints hideOn={Breakpoints.Mobile}>
            <AppIcon
              app={file.attributes.cozyMetadata.createdByApp}
              className={styles['app-icon']}
              fetchIcon={fetchNoteIcon}
            />
          </WithBreakpoints>

          <div>
            <Typography>
              <strong>{displayedName}</strong>
            </Typography>

            {!isPublic && <HeaderNotePath file={file} />}
          </div>
        </div>

        {rightComponent}
      </div>
      {bannerComponent}
    </header>
  )
}

HeaderMenu.propTypes = {
  homeHref: PropTypes.string,
  leftComponent: PropTypes.node,
  rightComponent: PropTypes.node,
  isPublic: PropTypes.bool,
  file: PropTypes.object.isRequired,
  title: PropTypes.string,
  bannerComponent: PropTypes.node
}

export default HeaderMenu
