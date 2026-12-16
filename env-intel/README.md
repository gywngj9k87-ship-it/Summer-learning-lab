# Environmental Intelligence dashboard

Internal OW dashboard: weekly pulse, pitch radar, global 8x7 gap grid, national views for 8 markets,
macro driver flows and scenario reading. Static HTML, no build step, no dependencies.

- `index.html` + `assets/`: source. Open `index.html` directly in a browser.
- `assets/data.js`: ratings, cases, pitches, pulse, drivers, scenarios, sources (edit weekly).
- `assets/owid.js`: Our World in Data extract (`scripts/extract_owid.py`).
- `assets/geo.js`: map paths from Natural Earth via world-atlas (`scripts/geo.mjs`).
- `dist/index.html`: single-file bundle for hosting (`python3 scripts/bundle.py`).

Design system: tokens.css and components.css from the project design system.
Ratings are provisional OW judgement from public sources; every number shows its source and year.
