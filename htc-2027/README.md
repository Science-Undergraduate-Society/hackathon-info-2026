# HTC 2027

Vite + React (JavaScript).

```bash
npm install
npm run dev
```

- `src/sections/`: one file per section. The navbar, schedule, sponsors and back-to-top button are carried over from the 2026 site and aren't in the Figma design.
- `src/data/`: section content as plain data (FAQ, schedule, sponsors, team). The schedule and sponsors are 2026's placeholders: replace them before launch.
- `src/styles/variables.css`: shared colours, fonts and spacing (colours and font are from the Figma design; the rest are placeholders)
- `public/images/`: artwork cropped from a flattened PNG export of the Figma file, plus the footer logo, icons, SUS logo and sponsor logos from the 2026 site. The export has text and cards baked in, so `hero.jpg` and `canyon.jpg` had them painted out, and `map.png` and `coral.png` were cut out of their backgrounds. Swap in proper exports from the designer when they exist. The `mascot-*.png` creatures are cut from the designer's separate artwork files; where they sit on the page isn't in the Figma design yet.
