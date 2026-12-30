// Sets the title of the tab. After a page change in the app it also puts the focus on the heading,
// so the keyboard and a screen reader start at the new page. Who types in the search keeps typing.

import { useEffect, useRef } from 'react'
import { APP_NAME } from '../names.js'
import { hasMoved } from './address.js'

export function usePageStart(title) {
  const headingRef = useRef(null)

  useEffect(() => {
    document.title = title ? `${title} - ${APP_NAME}` : APP_NAME
  }, [title])

  useEffect(() => {
    if (hasMoved() && document.activeElement?.type !== 'search') {
      headingRef.current?.focus({ preventScroll: true })
    }
  }, [])

  return headingRef
}
