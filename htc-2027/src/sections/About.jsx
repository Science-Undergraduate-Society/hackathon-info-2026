import { audiences } from '../data/audiences.js'
import './About.css'

// Tilts a card toward the pointer. The box is cached on pointerenter so
// moving across the card never forces a layout read per frame.
const cardBoxes = new WeakMap()

function cacheBox(event) {
  cardBoxes.set(event.currentTarget, {
    box: event.currentTarget.getBoundingClientRect(),
    scrollY: window.scrollY,
  })
}

function clearBox(event) {
  cardBoxes.delete(event.currentTarget)
}

function tilt(event) {
  const card = event.currentTarget
  const scrollY = window.scrollY
  let cached = cardBoxes.get(card)
  if (!cached || cached.scrollY !== scrollY) {
    cached = { box: card.getBoundingClientRect(), scrollY }
    cardBoxes.set(card, cached)
  }
  const { box } = cached
  const x = (event.clientX - box.left) / box.width - 0.5
  const y = (event.clientY - box.top) / box.height - 0.5
  card.style.setProperty('--tilt-x', `${(y * -10).toFixed(2)}deg`)
  card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`)
}

// The three teal blocks under the hero share one background (a gradient that
// ends in the reef canyon), so they live in one section.
export default function About() {
  return (
    <section id="about" className="about">
      <div className="about__dive" data-reveal="children">
        <h2 className="about__heading">Dive into Hack the Coast</h2>
        <p>
          Join us in-person February 27-28, 2027, for an incredible weekend of ideas, creativity, and
          collaboration. Maybe you’ll code your first app, sketch a new design, solve a big challenge,
          or just try something completely new.
        </p>
        <p>
          Hackathons aren’t about being the “best coder in the room.” They’re about learning,
          experimenting, and creating together. Bring your curiosity and we’ll provide the rest.
        </p>
        <img className="about__otter" src="/images/mascot-otter.png" width="660" height="492" loading="lazy" decoding="async" alt="" />
        <img className="about__fish" src="/images/mascot-fish.png" width="489" height="312" loading="lazy" decoding="async" alt="" />
      </div>

      <div className="about__what">
        <div className="about__what-text" data-reveal="children">
          <h2 className="about__heading">
            So... what <em>is</em> Hack the Coast?
          </h2>
          <p>
            Hack the Coast is UBC Science’s flagship hackathon, built to connect disciplines, spark
            ideas, and give everyone a chance to explore what’s possible.
          </p>
          <p>
            Think of it as a 24 hour playground for ideas. You’ll form a team, dream up a project, and
            bring it to life: whether it’s an app, a game, a website, or something no one’s seen
            before.
            <br />
            Along the way, you’ll learn from mentors, attend workshops, meet incredible people, and get
            a LOT of free swag.
          </p>
          <p>
            Hosted by the Science Undergraduate Society, Hack the Coast is a free, inclusive, and
            community-driven experience that welcomes you as you are.
          </p>
        </div>
        <img className="about__coral" data-reveal src="/images/coral.png" width="380" height="595" decoding="async" alt="" />
      </div>

      <div id="who-its-for" className="about__who">
        <img className="about__turtle" src="/images/mascot-turtle.png" width="500" height="329" loading="lazy" decoding="async" alt="" />
        <h2 className="about__heading" data-reveal>
          Who is Hack the Coast For?
        </h2>
        <p data-reveal>
          This hackathon is for everyone: first-timers, veterans, and the simply curious. You don’t
          need experience, just the excitement to jump in.
        </p>
        <p data-reveal>
          We aim to create an environment where experienced hackers can challenge themselves, and
          first-timers feel supported through mentorship and workshops. You’ll get support,
          mentorship, and the freedom to take on a role that fits you. No gatekeeping, no experience
          required, and no cost to participate.
        </p>
        <ul className="about__cards">
          {audiences.map((card, i) => (
            // --reveal-order staggers the cards so they arrive in a wave. The
            // reveal moves the <li> and the tilt moves the card inside it.
            <li key={card.title} data-reveal style={{ '--reveal-order': i }}>
              <div className="card" onPointerEnter={cacheBox} onPointerMove={tilt} onPointerLeave={clearBox}>
                <div className="card__header">
                  <img className="card__icon" src={card.icon} decoding="async" alt="" />
                  <h3 className="card__title">{card.title}</h3>
                </div>
                <p className="card__text">{card.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <img
        className="about__jellyfish"
        data-reveal
        src="/images/mascot-jellyfish.png"
        width="360"
        height="450"
        loading="lazy"
        decoding="async"
        alt=""
      />
      <img className="about__octopus" src="/images/mascot-octopus.png" width="600" height="428" loading="lazy" decoding="async" alt="" />
    </section>
  )
}
