import { useScrolledPast } from '../useScrolledPast.js'
import './BackToTop.css'

// A button back up to the hero once the page has scrolled 300px, as on the
// 2026 site. It's a link to #top, so it works without JavaScript and scrolls
// smoothly unless the visitor asks for less motion (see global.css).
export default function BackToTop() {
  const visible = useScrolledPast(300)
  if (!visible) return null

  return (
    <a className="back-to-top" href="#top" aria-label="Back to top">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 15l6-6 6 6" />
      </svg>
    </a>
  )
}
