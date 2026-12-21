# play with vivian — Portfolio Recreation

A clean, self-contained, production-ready HTML, Vanilla CSS, and ES6 JavaScript recreation of [`https://playwithvivian.com/portfolio`](https://playwithvivian.com/portfolio), built from scratch to match the original's fixed-stage scroll storytelling architecture, visual design system, typography, iridescent surfaces, and micro-interactions across desktop and mobile.

---

## Viewing Locally

Because the site uses standard static files (`index.html`, `styles.css`, `script.js`, and `assets/placeholders/*`), you can serve the folder with any static HTTP server:

```bash
# Option 1: Python 3 (built-in)
python3 -m http.server 8080

# Option 2: Node.js
npx -y serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.

---

## Project Structure

```text
playwithvivian-portfolio/
├── index.html                  # Semantic HTML5 markup for all 5 layers & persistent hardware chrome
├── styles.css                  # Design tokens, iridescent foil/pearl shaders, & responsive breakpoints
├── script.js                   # Scroll timeline, laptop zoom, sticker physics, iPod click wheel, & Web Audio
├── README.md                   # Local setup guide, placeholder manifest, & implementation notes
└── assets/
    └── placeholders/           # Sized & cropped stand-in imagery ready to swap with real assets
        ├── avatar-vivian.jpg
        ├── hero-character.png
        ├── reel-higgsfield.jpg
        ├── reel-storytelling.jpg
        ├── reel-travel.jpg
        ├── reel-tech.jpg
        ├── slide-01-koipond.jpg
        ├── slide-02-photobooth.jpg
        ├── slide-03-globe.jpg
        ├── slide-04-joiebeauty.jpg
        └── slide-projector.png
```

---

## Placeholder Assets to Swap In

All photographic and 3D character artwork is isolated in `assets/placeholders/` at the exact aspect ratios of the original site:

| File | Dimensions (Aspect) | Used In | Original Asset to Swap In |
| :--- | :--- | :--- | :--- |
| `assets/placeholders/hero-character.png` | `900 × 1203` (`~3:4` transparent PNG) | `01 · home` center figure | Vivian's 3D hero character portrait / head-turn sequence (`pack/hero/turn/*.webp`) |
| `assets/placeholders/avatar-vivian.jpg` | `256 × 256` (`1:1`) | `02 · about me` & `05 · say hi` | Vivian's circular inline avatar badge |
| `assets/placeholders/reel-higgsfield.jpg` | `540 × 960` (`9:16`) | `03 · my videos` brand collab | Higgsfield brand collab reel cover/loop (`123K` views) |
| `assets/placeholders/reel-storytelling.jpg` | `540 × 960` (`9:16`) | `03 · my videos` left podium | `STORYTELLING` reel cover/video (`490K` views) |
| `assets/placeholders/reel-travel.jpg` | `540 × 960` (`9:16`) | `03 · my videos` center podium | `TRAVEL` reel cover/video (`727K` views) |
| `assets/placeholders/reel-tech.jpg` | `540 × 960` (`9:16`) | `03 · my videos` right podium | `TECH` reel cover/video (`434K` views) |
| `assets/placeholders/slide-projector.png` | `600 × 446` (`~4:3` transparent PNG) | `04 · things i've built` | Photorealistic 3D pearlescent retro slide projector (`pack/objects/slide-projector.webp`) |
| `assets/placeholders/slide-01-koipond.jpg` | `1280 × 800` (`16:10`) | `04 · things i've built` (`01 / 04`) | Screenshot of `playwithvivian.com` interactive koi pond |
| `assets/placeholders/slide-02-photobooth.jpg` | `1280 × 800` (`16:10`) | `04 · things i've built` (`02 / 04`) | Screenshot of `playwithvivian.com/photobooth` |
| `assets/placeholders/slide-03-globe.jpg` | `1280 × 800` (`16:10`) | `04 · things i've built` (`03 / 04`) | Screenshot of `playwithvivian.com/where-ive-been` |
| `assets/placeholders/slide-04-joiebeauty.jpg` | `1280 × 800` (`16:10`) | `04 · things i've built` (`04 / 04`) | Screenshot of `joiebeauty.co` storefront |

---

## Approximations & Clean-Room Notes

- **3D Sprite Sequences vs. Single Portrait + Motion Rig**: The original loads multi-frame `.webp` sprite packs for Vivian's head turn, tap-to-dance sequence, and the trailing Samoyed cursor dog. Here, Vivian's portrait uses pointer-tracked CSS parallax + a keyframed groove animation (`#vivian-dance-btn`), and the trailing Samoyed companion is built as a crisp inline SVG sprite with running and tail-wagging idle states.
- **Hardware Objects & Inline 3D Stickers**: The brushed chrome sound knob, pearlescent iPod Mini/Classic navigator, retro slide projector, and 7 inline bio stickers (Opera House, AI sparkles, `</>` floral keycap, Canva charm, pink compact mirror, camera, pink toggle) are authored in clean vector SVG + layered CSS gradients rather than raster `.webp` cutouts so they render crisply at any pixel density.
- **Audio**: Toggling the top-right `sound off / sound on` knob synthesizes a gentle ambient pad and tactile UI clicks (iPod wheel ticks, sticker drops, projector latch clacks) via the Web Audio API with zero external audio dependencies.
- **Webfonts**: Loads `Inter`, `Instrument Serif`, `Geist Mono`, and `Caveat` from Google Fonts (matching the original's self-hosted WOFF2 families).
