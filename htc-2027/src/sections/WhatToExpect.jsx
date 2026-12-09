import './WhatToExpect.css'

// The map's labels are part of the artwork, so the alt text repeats them.
export default function WhatToExpect() {
  return (
    <section className="expect">
      <img
        className="expect__map"
        src="/images/map.jpg"
        width="1439"
        height="1490"
        loading="lazy"
        alt="Treasure map of what to expect: support for all skill levels, workshops, free swag, free food and drinks, prizes and industry connections, and fun and community!"
      />
    </section>
  )
}
