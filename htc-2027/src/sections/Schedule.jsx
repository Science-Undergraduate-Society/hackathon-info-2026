import { useState } from 'react'
import { schedule } from '../data/schedule.js'
import './Schedule.css'

// The 2026 site's schedule section. There, each day was a closed dropdown;
// here a tab per day shows one day's events straight away.
export default function Schedule() {
  const [dayIndex, setDayIndex] = useState(0)

  // Left and right arrows move between the tabs, as screen reader users
  // expect of tabs.
  function moveWithArrows(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    const next = (dayIndex + step + schedule.length) % schedule.length
    setDayIndex(next)
    document.getElementById(`schedule-tab-${next}`).focus()
  }

  return (
    <section id="schedule" className="schedule">
      <h2 className="schedule__heading" data-reveal>
        Event Schedule
      </h2>
      <p className="schedule__intro" data-reveal>
        Your complete guide to 24 hours of hacking, workshops, and fun activities!
      </p>

      <div className="schedule__body" data-reveal>
        <div className="schedule__tabs" role="tablist" aria-label="Day" onKeyDown={moveWithArrows}>
          {schedule.map((day, i) => (
            <button
              key={day.date}
              id={`schedule-tab-${i}`}
              type="button"
              role="tab"
              className="schedule__tab"
              aria-selected={i === dayIndex}
              aria-controls="schedule-panel"
              tabIndex={i === dayIndex ? 0 : -1}
              onClick={() => setDayIndex(i)}
            >
              {day.day}, {day.date}
            </button>
          ))}
        </div>

        {/* The key remounts the panel on a new day, which replays its fade-in. */}
        <div
          key={dayIndex}
          id="schedule-panel"
          className="schedule__panel"
          role="tabpanel"
          aria-labelledby={`schedule-tab-${dayIndex}`}
        >
          <ol className="schedule__events">
            {schedule[dayIndex].events.map((event) => (
              <li key={event.time + event.title} className="schedule__event">
                <p className="schedule__time">{event.time}</p>
                <div>
                  <h3 className="schedule__title">{event.title}</h3>
                  <p className="schedule__place">{event.location}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
