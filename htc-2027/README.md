# HTC 2027

Vite + React (JavaScript).

```bash
npm install
npm run dev
```

- `src/sections/`: one file per section. The navbar, schedule, sponsors and back-to-top button are carried over from the 2026 site and aren't in the Figma design.
- `src/data/`: section content as plain data (FAQ, schedule, sponsors, team). The schedule and sponsors are 2026's placeholders: replace them before launch.
- `src/styles/variables.css`: shared colours, fonts and spacing (colours are from the Figma design; the font, Fredoka, is a Google Font close to the round lettering on the Hack the Coast card art and replaces the design's Figtree everywhere; the rest are placeholders)
- `public/images/`: artwork cropped from a flattened PNG export of the Figma file, plus the footer logo, icons, SUS logo and sponsor logos from the 2026 site. The export has text and cards baked in, so `hero.jpg` and `canyon.jpg` had them painted out, and `map.png` and `coral.png` were cut out of their backgrounds. `map.png` also had its six labels painted out; they are real text on the page, in the site's font. Swap in proper exports from the designer when they exist. The `mascot-*.png` creatures are cut from the designer's separate artwork files; where they sit on the page isn't in the Figma design yet. `canyon.jpg` and `reef.jpg` were recoloured from the export so the water only darkens on the way down the page (the canyon's darkest layers lightened toward its top colour; the reef's glow darkened row by row, starting from the FAQ's last colour). `htc-logo.png` is the Hack the Coast logo: its shape from the design files, painted the dark blue of the title's outline (#1c367d) to match the hero's presenter line and date.
- `public/favicon.png` and `public/apple-touch-icon.png`: the logo in the coral gradient of the Figma "HackTheCoast Coral Logo" (pink to 40% of its height, #d57d60 at 70%, #387c94 at the bottom), as the tab and home-screen icons.
