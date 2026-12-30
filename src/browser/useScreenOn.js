// Keeps the screen of the phone on while the page is open (the Screen Wake Lock API).
// Returns "on", "off" when the screen can turn off, or "" while it is not known yet.

import { useEffect, useState } from 'react'

// The browser offers it only on https and on localhost.
const CAN_STAY_ON = 'wakeLock' in navigator

// Calls `onChange` with "on" or "off" each time it changes. Returns a function that lets the screen turn off again.
export function keepScreenOn(onChange) {
  let lock = null
  let isClosed = false

  // The browser drops the lock when the page is hidden, so it is asked again on return.
  async function keepOn() {
    if (document.visibilityState !== 'visible') {
      return
    }
    try {
      const newLock = await navigator.wakeLock.request('screen')
      if (isClosed) {
        newLock.release()
        return
      }
      lock = newLock
      newLock.addEventListener('release', () => handleRelease(newLock))
      onChange('on')
    } catch {
      // The phone can say no, such as when the battery is low.
      if (!isClosed) {
        onChange('off')
      }
    }
  }

  // The phone can also take it back while somebody cooks. An old lock does not count, and on a hidden page
  // nobody reads the line.
  function handleRelease(released) {
    if (!isClosed && released === lock && document.visibilityState === 'visible') {
      onChange('off')
    }
  }

  keepOn()
  document.addEventListener('visibilitychange', keepOn)
  return () => {
    isClosed = true
    document.removeEventListener('visibilitychange', keepOn)
    lock?.release()
  }
}

export function useScreenOn() {
  const [state, setState] = useState(CAN_STAY_ON ? '' : 'off')

  useEffect(() => (CAN_STAY_ON ? keepScreenOn(setState) : undefined), [])

  return state
}
