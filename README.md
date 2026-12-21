# Nicole Angela Saputra — Interactive Portfolio 2026

An interactive, fixed-stage scroll storytelling portfolio for **Nicole Angela Saputra** (`@nic0leangela` · Jakarta, Indonesia), blending the tactile hardware-and-stage storytelling engine (3D hero character + laptop zoom, word-by-word illuminated bio with 3D drop stickers, theatrical spotlight podium, pearlescent retro slide projector with volumetric dust beam, Web Audio sound knob, and iPod click-wheel navigator) with Nicole's real PR case studies, storytelling carousels, muse photography, and verified certificates from [`felixsetio88/AngelPortfolio`](https://github.com/felixsetio88/AngelPortfolio).

---

## Viewing Locally

Serve the project directory with any static HTTP server:

```bash
# Option 1: Python 3
python3 -m http.server 8080

# Option 2: Node.js
npx -y serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.

---

## Sections & Interactive Features

1. **`01 · home`** — Custom-generated 3D stylized figure of Nicole (`assets/nicole/hero-nicole.png`) with pointer head-parallax, tap-to-dance musical groove (`#nicole-dance-btn`), and an open silver laptop locking `"hi, i’m nicole,"` inside the screen bezel.
2. **`02 · about me`** — Smooth unified `.world` camera zoom from the laptop bezel to full viewport, word-by-word scroll illumination, 8 click-to-drop 3D stickers that bounce onto the glowing floorline with handwritten `Caveat` captions & quick action pills, and a scroll-driven gravity cascade into Section 03.
3. **`03 · social & stories`** — Dark theatrical stage with a scroll-scrubbed 30-day Instagram reach counter (`87,100` views · `3,448` followers · `+577` new), `@musebyngela` feature card, and a 3-column iridescent podium (`#JagaSatuCerita` Top 10 Finalist, `87.1K` Social & Muse, `RootedInSTEM` 8-slide AI/Space carousel) tracked by an overhead moving spotlight.
4. **`04 · featured work`** — 3D pearlescent retro slide projector casting a volumetric canvas light cone with drifting dust motes onto a 16:10 projection wall across 4 real photo spreads:
   - `01 / 04 · mixmatch market` (15 media partners & brands contacted + verified PR volunteer certificate)
   - `02 / 04 · community & inclusive PR` (Inklusio, Advocares, Know It, LookAtLove, OSIS Humas, ~30 children taught)
   - `03 / 04 · stories & STEM carousels` (`#JagaSatuCerita` 9-slide story + `RootedInSTEM` 8-slide AI in space exploration carousel)
   - `04 / 04 · muse & 100+ certificates` (`@musebyngela` studio/lifestyle/character lookbook + filterable Volunteering & Training certificates)
5. **`05 · say hi`** — Direct contact links for LinkedIn (`linkedin.com/in/nic0leangela`), email (`ncoleangla@gmail.com`), phone (`+62 812 9246 1754`), `@nic0leangela`, and `@musebyngela`.
6. **Interactive Detail Drawer & Lightbox** — Clicking any podium card, projected 16:10 screen, or `open case study / view work ↗` pill opens an in-page reader with swipeable full carousels, role timelines, muse lookbook, filterable certificates, and click-to-zoom full-resolution imagery.
