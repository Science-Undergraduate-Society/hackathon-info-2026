import './WhatToExpect.css'

// The six stops, in the order the dashed trail visits them. Each is a cut-out
// of the circle already painted on the map, laid exactly over it, so it can
// light up without changing the resting picture. Its label is real text in
// the site's font, centred where the design painted it (`labelX`, `labelY`).
// Positions and widths are percentages of the 1440 x 982 map image.
const stops = [
  { name: 'support', left: 21.319, top: 24.644, width: 8.611, label: 'Support for \n All Skill Levels', labelX: 25.57, labelY: 21.258 },
  { name: 'workshops', left: 40.556, top: 28.004, width: 8.681, label: 'Workshops', labelX: 45.59, labelY: 42.719 },
  { name: 'swag', left: 22.083, top: 55.601, width: 8.333, label: 'Free Swag', labelX: 26.2, labelY: 54.016 },
  { name: 'food', left: 34.792, top: 67.719, width: 8.194, label: 'Free Food \n & Drinks', labelX: 38.993, labelY: 82.79 },
  { name: 'prizes', left: 61.944, top: 24.847, width: 8.819, label: 'Prizes & Industry\nConnections', labelX: 67.014, labelY: 19.959 },
  { name: 'fun', left: 69.028, top: 62.22, width: 8.542, label: 'Fun and Community!', labelX: 74.028, labelY: 77.393 },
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
        <img
          className="expect__map-art"
          src="/images/map.png"
          width="1440"
          height="982"
          loading="lazy"
          decoding="async"
          alt="A treasure map of the weekend"
        />
        {stops.map((stop, i) => (
          <img
            key={stop.name}
            className="expect__stop"
            src={`/images/stop-${stop.name}.png`}
            loading="lazy"
            decoding="async"
            alt=""
            style={{
              left: `${stop.left}%`,
              top: `${stop.top}%`,
              width: `${stop.width}%`,
              '--stop-order': i,
            }}
          />
        ))}
        <ul>
          {stops.map((stop) => (
            <li
              key={stop.name}
              className="expect__label"
              style={{ left: `${stop.labelX}%`, top: `${stop.labelY}%` }}
            >
              {stop.label}
            </li>
          ))}
        </ul>
        <img className="expect__seahorse" src="/images/mascot-seahorse.png" width="298" height="564" loading="lazy" decoding="async" alt="" />
        <img className="expect__pufferfish" src="/images/mascot-pufferfish.png" width="480" height="312" loading="lazy" decoding="async" alt="" />
      </div>
    </section>
  )
}
