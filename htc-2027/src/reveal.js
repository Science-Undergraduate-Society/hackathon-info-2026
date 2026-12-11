// Fades elements marked `data-reveal` up into place the first time they
// scroll into view. The hidden starting state (in global.css) only applies
// once this has run, so the page is fully visible if JS fails, and nothing is
// hidden for people who ask for less motion.
export function startReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      }
    },
    // Wait until an element is a little way onto the screen, so the motion is seen.
    { rootMargin: '0px 0px -10% 0px' },
  )

  document.documentElement.classList.add('reveal-ready')
  document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
  return () => observer.disconnect()
}
