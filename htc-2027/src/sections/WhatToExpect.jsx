import './WhatToExpect.css'

// The six stops, in the order the dashed trail visits them. Each is a cut-out
// of the circle already painted on the map, laid exactly over it, so it can
// light up without changing the resting picture. Positions and widths are
// percentages of the 1440 x 982 map image.
const stops = [
  { name: 'support', left: 21.319, top: 24.644, width: 8.611 },
  { name: 'workshops', left: 40.556, top: 28.004, width: 8.681 },
  { name: 'swag', left: 22.083, top: 55.601, width: 8.333 },
  { name: 'food', left: 34.792, top: 67.719, width: 8.194 },
  { name: 'prizes', left: 61.944, top: 24.847, width: 8.819 },
  { name: 'fun', left: 69.028, top: 62.22, width: 8.542 },
]

export default function WhatToExpect() {
  return (
    <section id="what-to-expect" className="expect">
      <h2 className="expect__heading" data-reveal>
        What to Expect
      </h2>
      <p className="expect__intro" data-reveal>
        A weekend at Hack the Coast comes with a lot more than just building projects:
      </p>
      <div className="expect__map" data-reveal>
        {/* The map's labels are part of the artwork, so the alt text repeats them. */}
        <img
          className="expect__map-art"
          src="/images/map.png"
          width="1440"
          height="982"
          loading="lazy"
          alt="Treasure map of what to expect: support for all skill levels, workshops, free swag, free food and drinks, prizes and industry connections, and fun and community!"
        />
        {stops.map((stop, i) => (
          <img
            key={stop.name}
            className="expect__stop"
            src={`/images/stop-${stop.name}.png`}
            loading="lazy"
            alt=""
            style={{
              left: `${stop.left}%`,
              top: `${stop.top}%`,
              width: `${stop.width}%`,
              '--stop-order': i,
            }}
          />
        ))}
      </div>
    </section>
  )
}
