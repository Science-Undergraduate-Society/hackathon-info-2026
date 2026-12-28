# HTC 2027

Vite + React (JavaScript).

```bash
npm install
npm run dev
```

- `src/sections/`: one file per section. The navbar, schedule, sponsors and back-to-top button are carried over from the 2026 site and aren't in the Figma design.
- `src/data/`: section content as plain data (FAQ, schedule, sponsors, team). The schedule and sponsors are 2026's placeholders: replace them before launch.
- `src/styles/variables.css`: shared colours, fonts and spacing (colours are from the Figma design; fonts use the native system sans-serif stack, `system-ui, -apple-system, 'Segoe UI', sans-serif`; the rest are placeholders)
- `public/images/`: artwork cropped from a flattened PNG export of the Figma file, plus the footer logo, icons, SUS logo and sponsor logos from the 2026 site. The export has text and cards baked in, so `hero.jpg` had them painted out, and `map.png` and `coral.png` were cut out of their backgrounds. `map.png` also had its six labels painted out; they are real text on the page, in the site's font. Swap in proper exports from the designer when they exist. The otter, turtle, jellyfish, seal and orca (`mascot-*.png`) are cut from the designer's separate artwork files; where they sit on the page isn't in the Figma design yet. The octopus, seahorse, pufferfish and fish (`mascot-octopus.png`, `mascot-seahorse.png`, `mascot-pufferfish.png`, `mascot-fish.png`) were generated with Gemini on a flat magenta background, then keyed out of it; they're stand-ins until the designer approves or redraws them. `canyon.jpg` is the canyon layer behind the "Who is Hack the Coast For?" cards ("Footer_ 1"), exported straight from Figma without the cards (1440 × 1113) and cropped to rows 104 to 1033, the part the old export's crop covered. `canyon.jpg` and `reef.jpg` were recoloured so the water only darkens on the way down the page (the canyon's darkest layer, #081736, lifted to What to Expect's starting colour, #084063, with its top colour kept and every colour in between moved in proportion, channel by channel; the reef's glow darkened row by row, starting from the FAQ's last colour). `htc-logo.png` is the Hack the Coast logo: its shape from the design files, painted the dark blue of the title's outline (#1c367d) to match the hero's presenter line and date.
- `public/favicon.png` and `public/apple-touch-icon.png`: the logo in the coral gradient of the Figma "HackTheCoast Coral Logo" (pink to 40% of its height, #d57d60 at 70%, #387c94 at the bottom), as the tab and home-screen icons.
