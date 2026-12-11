import { useState } from 'react'
import { faq } from '../data/faq.js'
import './FAQ.css'

export default function FAQ() {
  // One answer open at a time, as on the 2026 site.
  const [openIndex, setOpenIndex] = useState(null)

  return (
    <section id="faq" className="faq">
      <h2 className="faq__heading" data-reveal>FAQ</h2>
      <ul className="faq__list" data-reveal>
        {faq.map((item, i) => {
          const isOpen = openIndex === i
          return (
            <li key={item.question} className="faq__item">
              <h3>
                <button
                  type="button"
                  className="faq__question"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${i}`}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  {i + 1}. {item.question}
                  <span className="faq__icon" aria-hidden="true" />
                </button>
              </h3>
              <p id={`faq-answer-${i}`} className="faq__answer" hidden={!isOpen}>
                {item.answer}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
