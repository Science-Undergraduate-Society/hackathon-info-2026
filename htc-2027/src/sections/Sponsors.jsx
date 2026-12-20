import { inKindSponsors, sponsors } from '../data/sponsors.js'
import './Sponsors.css'

function SponsorTile({ sponsor }) {
  return (
    <a
      className={sponsor.white ? 'sponsors__tile sponsors__tile--white-logo' : 'sponsors__tile'}
      href={sponsor.url}
      target="_blank"
      rel="noopener noreferrer"
      style={sponsor.height ? { '--logo-height': `${sponsor.height / 16}rem` } : undefined}
    >
      <img src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" />
    </a>
  )
}

// The 2026 site's sponsors section: main sponsors, then smaller in-kind ones.
export default function Sponsors() {
  return (
    <section id="sponsors" className="sponsors">
      <h2 className="sponsors__heading" data-reveal>
        Past Sponsors
      </h2>
      <ul className="sponsors__list sponsors__list--main">
        {sponsors.map((sponsor, i) => (
          <li key={sponsor.name} data-reveal style={{ '--reveal-order': i }}>
            <SponsorTile sponsor={sponsor} />
          </li>
        ))}
      </ul>

      <h3 className="sponsors__subheading" data-reveal>
        Past In-Kind Sponsors
      </h3>
      <ul className="sponsors__list sponsors__list--in-kind">
        {inKindSponsors.map((sponsor, i) => (
          <li key={sponsor.name} data-reveal style={{ '--reveal-order': i }}>
            <SponsorTile sponsor={sponsor} />
          </li>
        ))}
      </ul>
    </section>
  )
}
