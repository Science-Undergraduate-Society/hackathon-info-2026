import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
  const [activeHref, setActiveHref] = useState(links[0].href)
  const scrolled = useScrolledPast(40)
  const headerRef = useRef(null)
  const progressRef = useRef(null)
  const listRef = useRef(null)
  const linkRefs = useRef({})
  const [indicator, setIndicator] = useState({ x: 0, width: 0, ready: false })

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const closeOnOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnOutsideClick)
    }
  }, [menuOpen])

  // Track scroll depth (written straight to the bar's transform so React never
  // re-renders per pixel) and the active section crossing a reading line below
  // the navbar. Comparing document positions handles nested anchors like
  // #who-its-for inside #about and heading-only anchors like #team.
  useEffect(() => {
    const sections = links
      .map((link) => ({ href: link.href, el: document.querySelector(link.href) }))
      .filter((item) => item.el)

    let frame = 0
    let maxScroll = 0
    let readingOffset = 96
    let sectionTops = []

    const measureLayout = () => {
      const scrollY = window.scrollY
      maxScroll = document.documentElement.scrollHeight - window.innerHeight
      readingOffset = Math.max(96, window.innerHeight * 0.35)
      sectionTops = sections.map(({ href, el }) => ({
        href,
        top: el.getBoundingClientRect().top + scrollY,
      }))
    }

    const update = () => {
      frame = 0
      const scrollY = window.scrollY
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }

      if (maxScroll > 0 && scrollY >= maxScroll - 2) {
        setActiveHref(sectionTops[sectionTops.length - 1]?.href ?? links[0].href)
        return
      }

      const readingLine = scrollY + readingOffset
      let current = sectionTops[0]?.href ?? links[0].href
      for (const item of sectionTops) {
        if (item.top <= readingLine) {
          current = item.href
        }
      }
      setActiveHref(current)
    }

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const remeasureAndUpdate = () => {
      measureLayout()
      scheduleUpdate()
    }

    measureLayout()
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', remeasureAndUpdate)
    const resizeObserver = new ResizeObserver(remeasureAndUpdate)
    resizeObserver.observe(document.body)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', remeasureAndUpdate)
      resizeObserver.disconnect()
    }
  }, [])

  // Position the sliding underline beneath the active desktop link's text.
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current
      const active = linkRefs.current[activeHref]
      if (!list || !active) return
      const listRect = list.getBoundingClientRect()
      const linkRect = active.getBoundingClientRect()
      if (!linkRect.width) return
      const style = getComputedStyle(active)
      const padLeft = parseFloat(style.paddingLeft) || 0
      const padRight = parseFloat(style.paddingRight) || 0
      setIndicator({
        x: linkRect.left - listRect.left + padLeft,
        width: Math.max(0, linkRect.width - padLeft - padRight),
        ready: true,
      })
    }

    measure()
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [activeHref])

  return (
    <header ref={headerRef} className={scrolled || menuOpen ? 'nav nav--solid' : 'nav'}>
      <div className="nav__bar">
        {/* Links to the SUS website, as on the 2026 site. */}
        <a className="nav__logo" href="https://www.susubc.ca/" target="_blank" rel="noopener noreferrer">
          <img src="/images/sus-logo.png" width="326" height="80" alt="Science Undergraduate Society" />
        </a>

        <nav aria-label="Sections">
          <ul ref={listRef} id="nav-links" className={menuOpen ? 'nav__links nav__links--open' : 'nav__links'}>
            {links.map((link) => {
              const isActive = activeHref === link.href
              return (
                <li key={link.href}>
                  <a
                    ref={(node) => {
                      linkRefs.current[link.href] = node
                    }}
                    className="nav__link"
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
            <li
              className={indicator.ready ? 'nav__indicator nav__indicator--ready' : 'nav__indicator'}
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translateX(${indicator.x}px)`,
              }}
            />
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
      <div ref={progressRef} className="nav__progress" aria-hidden="true" />
    </header>
  )
}
