// The icon and the name of the book, which open the whole list.

import { APP_NAME } from '../names.js'
import { SLOTH_PICTURE } from './icons.jsx'
import { PageLink } from './PageLink.jsx'

export function BookName() {
  return (
    <PageLink slug="" className="book-name">
      <img src={SLOTH_PICTURE} alt="" width="40" height="40" />
      {APP_NAME}
    </PageLink>
  )
}
