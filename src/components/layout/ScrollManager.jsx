import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Starts each page at the top, or at the section named in the URL. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))

    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])

  return null
}
