import { useEffect, useState } from 'react'

// True once the page has scrolled more than `offset` pixels. The navbar uses
// it to darken, and the back-to-top button to appear.
export function useScrolledPast(offset) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    const update = () => setPast(window.scrollY > offset)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [offset])

  return past
}
