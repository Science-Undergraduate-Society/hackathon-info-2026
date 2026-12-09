import { socials } from '../data/socials.js'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <img className="footer__logo" src="/images/white-logo.png" alt="UBC Science Undergraduate Society" />
      <ul className="footer__socials">
        {socials.map((social) => (
          <li key={social.label}>
            <a href={social.href}>
              <img className="footer__icon" src={social.icon} alt={social.label} />
            </a>
          </li>
        ))}
      </ul>
      <p className="footer__copyright">Copyright © 2026 UBC Science Undergraduate Society</p>
    </footer>
  )
}
