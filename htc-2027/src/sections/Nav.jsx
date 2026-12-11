import { useEffect, useState } from 'react'
import { useScrolledPast } from '../useScrolledPast.js'
import './Nav.css'

// The 2026 site's navbar links, minus Winners (there are none for 2027 yet).
const links = [
  { label: 'Home', href: '#top' },
  { label: 'About', href: '#about' },
  { label: 'Who It’s For', href: '#who-its-for' },
  { label: 'What to Expect', href: '#what-to-expect' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Team', href: '#team' },
  { label: 'Sponsors', href: '#sponsors' },
]

export default function Nav() {
  // The menu button and dropdown are only shown on narrow screens.
  const [menuOpen, setMenuOpen] = useState(false)
  const scrolled = useScrolledPast(40)

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <header className={scrolled || menuOpen ? 'nav nav--solid' : 'nav'}>
      <div className="nav__bar">
        {/* Links to the SUS website, as on the 2026 site. */}
        <a className="nav__logo" href="https://www.susubc.ca/" target="_blank" rel="noopener noreferrer">
          <img src="/images/sus-logo.png" width="326" height="80" alt="Science Undergraduate Society" />
        </a>

        <nav aria-label="Sections">
          <ul id="nav-links" className={menuOpen ? 'nav__links nav__links--open' : 'nav__links'}>
            {links.map((link) => (
              <li key={link.href}>
                <a className="nav__link" href={link.href} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Last, so it sits at the right end of the bar on narrow screens. */}
        <button
          type="button"
          className="nav__toggle"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="nav__toggle-bars" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
