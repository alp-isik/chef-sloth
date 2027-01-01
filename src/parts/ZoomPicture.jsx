// The picture on the page of a recipe. A press shows it over the whole window, and there ZoomStage.jsx zooms it.
// All ways to close it end in the close event of the dialog, so it goes back in the history only once.

import { useEffect, useRef } from 'react'
import { closeDialog, openDialog, useIsDialogOpen } from '../browser/address.js'
import { ZoomInIcon } from './icons.jsx'
import './zoom-picture.css'
import { ZoomStage } from './ZoomStage.jsx'

export function ZoomPicture({ recipe }) {
  const isOpen = useIsDialogOpen('picture')
  const buttonRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) {
      const page = document.documentElement
      page.style.setProperty('--scroll-bar', `${window.innerWidth - page.clientWidth}px`)
      dialog.showModal()
    }
    if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Safari does not give a pressed button the focus, so the browser alone would not bring it back.
  function handleClose() {
    buttonRef.current.focus({ preventScroll: true })
    closeDialog('picture')
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="picture picture-button"
        aria-haspopup="dialog"
        aria-label={`Enlarge the picture of ${recipe.name}`}
        onClick={() => openDialog('picture')}
      >
        <img key={recipe.slug} src={recipe.picture} alt="" />
        <span className="zoom-sign">
          <ZoomInIcon />
        </span>
      </button>
      <dialog
        ref={dialogRef}
        className="picture-dialog"
        aria-label={`Picture of ${recipe.name}`}
        onClose={handleClose}
      >
        <ZoomStage
          key={recipe.slug}
          recipe={recipe}
          isOpen={isOpen}
          onClose={() => dialogRef.current.close()}
        />
      </dialog>
    </>
  )
}
