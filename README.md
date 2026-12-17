<p align="center">
  <img src="public/logo.png" alt="Muchineko Logo" width="96" />
</p>

<h1 align="center">むちねこ — Muchineko</h1>

<p align="center">
  <strong>Bauhaus Rooftop Cat Runner built with Next.js App Router, JavaScript, JSX &amp; HTML5 Canvas</strong>
</p>

<p align="center">
  <img src="public/banner.png" alt="Muchineko Showcase Banner" width="100%" />
</p>

---

## Cat Sprite Set

Hand-crafted transparent sprite frames driving Muchineko's animations across rooftops, leaps, and title showcase:

| Sit (Title / Idle) | Stand (Stride) | Walk (Stride) | Bound (Gather / Drop) | Leap (Jump) |
| :---: | :---: | :---: | :---: | :---: |
| <img src="public/sprites/cat-sit.png" alt="Sitting Cat" width="110" /> | <img src="public/sprites/cat-stand.png" alt="Standing Cat" width="110" /> | <img src="public/sprites/cat-walk.png" alt="Walking Cat" width="110" /> | <img src="public/sprites/cat-bound.png" alt="Bounding Cat" width="110" /> | <img src="public/sprites/cat-jump.png" alt="Jumping Cat" width="110" /> |

---

## Features

- **10 Handcrafted Stages**: Escalating rooftop courses from *Morning Rooftops* to *Grand Cat Feast*, featuring cantilevered Bauhaus skybridges, clocktowers, billboards, and star ratings.
- **Set-Piece Endless Mode**: Procedural rooftop generator cycling through five architectural set-pieces (billboard sprints, dual-deck skybridges, staircases, twin towers, and penthouses) with `×2` kibble combos, `250m` milestone bonuses, and dusk progression.
- **Global & Personal Leaderboard**: Built-in `GET` / `POST /api/leaderboard` endpoint with nickname submission, score validation, and `localStorage` personal best tracking across Endless and Stage boards.
- **Bilingual UI (`EN` / `日本語`)**: English by default with instant switching between English and Japanese, plus varied uplifting messages on every fall.
- **Synthesized Web Audio SFX**: Zero-dependency procedural jump, kibble crunch, cat-can chime, and landing audio with mute toggle.
- **SEO & Production Ready**: Next.js App Router metadata, Open Graph social image (`/opengraph-image`), JSON-LD `VideoGame` schema, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, rounded-edge `favicon.ico`, error boundary, and security headers.

---

## Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Jump (hold briefly for higher arcs) | `Space` / `↑` / `W` / Left-click | Tap &amp; hold canvas |
| Pause / Resume | `P` / `Esc` | Top-right `\|\|` button |

---

## Tech Stack & Project Structure

- **Framework**: Next.js 15 (App Router, JavaScript + JSX)
- **Rendering & Physics**: HTML5 Canvas 2D (`devicePixelRatio` scaling, fixed `60Hz` physics loop, transparent sprite animation)
- **Testing**: Vitest

```text
muchineko/
├── app/
│   ├── api/leaderboard/route.js   # GET & POST leaderboard API
│   ├── error.jsx                  # App Router error boundary
│   ├── favicon.ico                # Rounded-edge multi-size favicon
│   ├── globals.css                # Bauhaus styles, HUD, and overlays
│   ├── icon.png / apple-icon.png  # App icons
│   ├── layout.jsx                 # SEO metadata, fonts, JSON-LD
│   ├── manifest.js                # Web app manifest
│   ├── opengraph-image.jsx        # Dynamic 1200x630 OG card
│   ├── page.jsx                   # Entry route
│   ├── robots.js                  # /robots.txt
│   └── sitemap.js                 # /sitemap.xml
├── components/
│   └── MuchinekoGame.jsx          # Client game shell, HUD, modals, leaderboard UI
├── lib/
│   ├── site.js                    # Canonical site URL helper
│   └── game/
│       ├── audio.js               # Procedural Web Audio synthesizer
│       ├── constants.js           # Bauhaus palette & physics constants
│       ├── engine.js              # Fixed-timestep game loop & state machine
│       ├── i18n.js                # EN / JP copy & rotating joyful fail messages
│       ├── leaderboard.js         # Sanitization, validation & JSON/memory store
│       ├── levels.js              # 10 stages & set-piece EndlessGenerator
│       ├── physics.js             # Platforming collision, coyote time, jump buffer
│       ├── renderer.js            # HiDPI Canvas 2D city, skybridges & cat sprite renderer
│       └── storage.js             # localStorage persistence
├── public/
│   ├── banner.png                 # Showcase banner
│   ├── logo.png                   # Rounded mug-cat brand logo
│   └── sprites/
│       ├── cat-bound.png          # Bounding / tucked drop frame
│       ├── cat-jump.png           # Full soaring leap frame
│       ├── cat-sit.png            # Seated idle / title showcase frame
│       ├── cat-stand.png          # Standing run frame
│       └── cat-walk.png           # Stepping run stride frame
└── tests/
    └── game.test.js               # Physics, stages, endless & leaderboard tests
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create optimized production build |
| `npm start` | Start Next.js production server |
| `npm test` | Run Vitest unit tests |

### Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL for SEO metadata, `sitemap.xml`, and `robots.txt` | `https://muchineko.vercel.app` (or `VERCEL_URL`) |
