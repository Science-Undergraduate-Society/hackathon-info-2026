import { team } from '../data/team.js'
import './Team.css'

export default function Team() {
  // The list is rendered twice so the scrolling row can loop without a gap:
  // the animation moves it left by exactly one copy, then starts over.
  const clams = [...team, ...team]

  return (
    <section className="team">
      <img className="team__reef" src="/images/reef.jpg" width="1440" height="1030" loading="lazy" decoding="async" alt="" />
      <img className="team__seal" src="/images/mascot-seal.png" width="560" height="491" loading="lazy" decoding="async" alt="" />
      <img className="team__orca" src="/images/mascot-orca.png" width="420" height="540" loading="lazy" decoding="async" alt="" />
      <div id="team" className="team__intro">
        <h2 className="team__heading" data-reveal>
          Meet the Team
        </h2>
        <p className="team__text" data-reveal>
          These are the organizers behind the hackathon!
        </p>
      </div>
      <div className="team__row">
        <ul className="team__track" style={{ '--count': team.length }}>
          {clams.map((member, i) => {
            const isCopy = i >= team.length
            return (
              <li
                key={i}
                className={isCopy ? 'clam clam--copy' : 'clam'}
                aria-hidden={isCopy || undefined}
                tabIndex={isCopy ? -1 : 0}
              >
                <img className="clam__shell" src="/images/clam.png" decoding="async" alt="" />
                <img className="clam__photo" src={member.photo} decoding="async" alt="" />
                <p className="clam__caption">
                  {member.name}
                  <br />
                  {member.role}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
