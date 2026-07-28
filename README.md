# Playable Portfolio (React + TypeScript + Vite)

A Mario-style platformer portfolio: run the character, jump to bump the `?` boxes
above each station to open a section, collect coins, and reach the flagpole to finish.

## Run it
```bash
npm install
npm run dev
```
Then open the URL Vite prints (usually http://localhost:5173).

## Build
```bash
npm run build      # outputs to dist/
npm run preview
```

## Where to edit
- `src/App.tsx` — the game + all section content (About, Work, Projects, Education, Contact).
  - `SECTS` array = the sections/stations. `FLAG_X` = flagpole position.
  - Replace the placeholders `[ Your Name ]`, `[email]`, `[linkedin-url]`, `[github-url]`.
- `src/styles.css` — all styling / theme tokens (top `:root`).
- `public/travelhelper.jpg`, `public/lyssa.jpg` — project screenshots (swap in your own).

## Controls
- Desktop: ← → run, ↑ / space jump. Bump a `?` box to open its section.
- Mobile: on-screen ◀ ▲ ▶ buttons.
- ☰ Sections menu jumps straight to any section; Esc closes panels.

## Notes
- The game loop is imperative (as game loops should be) and lives in a `useEffect`
  driving refs via `requestAnimationFrame`; React renders the HUD, stations, coins,
  and the section panels declaratively.
- Reduced-motion and keyboard access are respected.
