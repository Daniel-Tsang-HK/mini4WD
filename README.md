# Mini 4WD Lab

**A bright, practical Tamiya Mini 4WD tuning bench and field guide — now starring a real Mini 4WD and speaking 12 languages.** Pick a motor, gear ratio and tire set, and see the theoretical top speed and wheel RPM immediately. Then search the workshop, compare gear ratios and read the method behind the number.

[**Open the live site →**](https://daniel-tsang-hk.github.io/mini4WD/)

![Mini 4WD Lab — Measured. Engineered. Faster. A tuned Mini 4WD racing car beside the live tuning readout.](assets/img/og-card.png)

## What is inside

- **A real Mini 4WD hero** — the comic illustration has been replaced by a full-colour photograph of a tuned Tamiya Mini 4WD racing car with carbon-fibre plates, red fittings and pink tires.
- **Tune bench** — 15 Tamiya motors (single-shaft standard and double-shaft PRO), 8 gear ratios and 5 official tire sets, plus a custom RPM and a custom 22–35 mm tire diameter. Results update live for motor RPM, wheel RPM, theoretical speed in km/h or mph, and the 2.4–3.0 V voltage window.
- **Chassis-aware motor filter** — choose from 21 Tamiya chassis in the new Chassis step. MS, MA and ME are PRO double-shaft chassis; the standard single-shaft options include FM-A, AR, Super XX, Super-II, VZ, VS and the earlier chassis families. The motor list is locked to the matching shaft layout, switching chassis automatically pairs a compatible motor, and library, search, quick-setup and shared-URL loads all enforce the same rule. A custom motor follows the selected chassis's shaft type.
- **12 languages with automatic adaptation** — English, 日本語, 繁體中文, 简体中文, 한국어, ไทย, Tiếng Việt, Bahasa Indonesia, Bahasa Melayu, Filipino, हिन्दी and বাংলা. The page follows `navigator.languages` on first visit, remembers the visitor's choice, accepts `?lang=ja`-style shared links, and includes the same globe chooser beside search on desktop and mobile.
- **Real responsive interface** — layouts are tuned for PC, tablet and phones down to 320 px: a full desktop nav, compact tablet header, mobile menu with its own language button, two-column mobile chooser and a photo hero that reflows without horizontal scrolling.
- **Carbon-black accents on a fresh light canvas** — the photo sits in a carbon-dark machined bezel with a moving optical scan; a slow orbital ring sits behind it, the telemetry ticker is a black band with gold type and a travelling glint, and the active ratio row turns into a dark instrument readout. The rest of the page keeps its sun-yellow, tangerine and cream workshop palette.
- **Interactive motion** — pointer-driven parallax on the hero photo and floating readouts, a click/tap “rev” burst with speed streaks and card wobble, animated number count-up and gauge movement, a light sweep across the result card on each change, a scroll-progress hairline, staggered reveals, hover sheen, a soft result-card pulse, a crossfade when switching language (View Transitions where available) and an animated mobile menu. All motion respects `prefers-reduced-motion`.
- **Ratio sweep** — one click compares the current motor and tire across every gear ratio on Tamiya's official matching list.
- **Professional search** — `Ctrl K`, `Cmd K` or `/` opens a keyboard-navigable palette covering motors, gears, tires, item numbers, characteristics and field notes. Search works in the selected language too; try `15542`, `super hard`, `PRO`, `3.5`, `sponge`, `rules`, `ギア比` or `tier`.
- **Parts cabinet** — a filterable library with official item numbers, specs and a *Use* button that loads the part straight into the bench.
- **Field notes** — guides to gearing, motor families and chassis compatibility, tire diameter and compounds, plus worked mathematics and assumptions.
- **Shareable setups** — every change is written into the page URL, including the chassis, motor and language. **Copy setup** copies a human-readable summary and a link to the exact combination.
- **Bright, warm and dependency-free** — the sun-yellow, tangerine, coral and cream design is built with plain HTML, CSS and JavaScript. No framework, no build step, no tracking and no backend. Translation catalogues are bundled as static JSON, so the site never calls a translation service at runtime.

## How the number is calculated

For preset motors, RPM is linearly interpolated between Tamiya's published 2.4 V and 3.0 V figures:

```text
motor RPM(v) = rpm₂.₄ + (rpm₃.₀ − rpm₂.₄) × (v − 2.4) ÷ 0.6

wheel RPM    = motor RPM ÷ gear ratio
speed (km/h) = wheel RPM × π × tire diameter (mm) × 0.00006
speed (mph)  = speed (km/h) × 0.621371
```

Custom motors are scaled proportionally from their rated RPM at 3.0 V.

This is a steady-state, rigid-wheel, no-slip estimate using the motor's published RPM at recommended load. It does **not** model acceleration, battery sag, drivetrain losses, motor heat, tire slip or track layout. It is a comparison tool, not a lap-time prediction.

## Data and sources

Figures were compiled in December 2026 from official Tamiya material:

- [Mini 4WD Setup Guide](https://www.tamiya.com/english/mini4wd/setupguide/setupguide.htm) — tuning principles for gearing, motors, tires and setup.
- [Official Mini 4WD Motor Comparison Guide](https://d7z22c0gz59ng.cloudfront.net/cms/images/stories/mini4eventinfo/guide/motorguide_en.jpg) — RPM, torque and current ranges, standard vs PRO and open-class notes.
- [Official Mini 4WD Race Regulations](https://www.tamiya.com/english/mini4wd/regulation.htm) — machine, motor and tire rules (English page revised December 2025).
- [Gear Ratio Matching List](https://d7z22c0gz59ng.cloudfront.net/cms/japan/mini4wd/mini4_regulation/2023_en_gr_table.pdf) — official gear ratios and chassis compatibility.
- [Mini 4WD Chassis & Compatible Parts Catalogs](https://tamiya.com/english/cms/mini4wd_chassis_select.html) — chassis families and motor layouts used by the chassis selector (ME, MA, MS are double-shaft PRO; the standard chassis are single-shaft).
- Individual official product pages for item numbers [15477](https://www.tamiya.com/english/products/15477/index.html), [15484](https://www.tamiya.com/english/products/15484/index.html), [15485](https://www.tamiya.com/english/products/15485/index.html), [15486](https://www.tamiya.com/english/products/15486/index.html) and their siblings; and tire sets [15541](https://www.tamiya.com/english/products/15541/index.html), [15542](https://www.tamiya.com/english/products/15542/index.html), [15534](https://www.tamiya.com/english/products/15534/index.html), [15544](https://www.tamiya.com/english/products/15544/index.html) and [15546](https://www.tamiya.com/english/products/15546/index.html).

Product specifications, names and race rules can change. Some later product pages show revised figures; the app follows the ranges printed in Tamiya's official motor comparison guide. Always check the current official page, the gear-fit chart for your chassis and your event's rules. Tire figures are the nominal outer diameters named in Tamiya's product titles. Actual fitted diameter and legal width depend on wheels, modifications and class. Tire product names, compounds and shapes remain in Tamiya's English product wording; their explanatory notes and all interface copy are localised.

### Translation notes

The 12 interface catalogues live in [`assets/i18n`](assets/i18n). Headlines and key terminology for 繁體中文, 简体中文 and 日本語 were curated by hand; other copy was translated in batches and bundled into static files. Brand names, motor model names, item numbers, gear ratios and standard engineering abbreviations are kept consistent for cross-language workshop use. If a catalogue is unavailable, the interface falls back to English. Corrections to translations are welcome as issues or pull requests.

**Mini 4WD Lab is an independent fan-made project. It is not affiliated with or endorsed by Tamiya Inc. Tamiya and Mini 4WD are trademarks of Tamiya Inc.** The interface, layout, interactive graphics and code in this repository are original to this project.

## Project structure

```text
.
├── index.html                 Single-page site with real-photo hero
├── assets/
│   ├── css/styles.css         Warm editorial design, motion system and responsive layout
│   ├── js/data.js             Motors, gear ratios, tire sets, field-guide copy and sources
│   ├── js/app.js              Calculator, URL state, search, library, i18n runtime and interactions
│   ├── js/i18n.js             Language metadata, browser detection and English UI dictionary
│   ├── i18n/                  Twelve static locale catalogues (en, ja, zh-Hant, zh-Hans, ko, th, vi, id, ms, fil, hi, bn)
│   ├── fonts/                 Self-hosted Barlow Condensed, Manrope and DM Mono (OFL)
│   ├── img/                   Real Mini 4WD hero photo, app icons and 1200×630 social card
│   └── favicon.svg
├── site.webmanifest           Installable web-app metadata
├── robots.txt · sitemap.xml
└── .nojekyll                  Serve files as-is on GitHub Pages
```

## Run locally

There is no install step. From the repository root:

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). A local web server is recommended so the bundled language catalogues, shareable URLs and clipboard features behave like production. Opening `index.html` directly still shows the calculator in English, but browsers block local JSON catalogue fetches from `file://` URLs.

## Accessibility, compatibility and testing

- Self-hosted fonts, no third-party scripts, no cookies and no analytics. Clicking external source links is the only third-party navigation.
- Light-only bright palette with high-contrast ink text; tested against WCAG AA contrast targets including worst-case gradient stops.
- Semantic landmarks and headings, a skip link, visible `:focus-visible` rings, native radios/details/dialog, ARIA status announcements, translated ARIA labels and full `prefers-reduced-motion` support.
- Language selection follows browser preferences, can be saved in `localStorage`, survives reloads and is encoded in share links (`?lang=...`). `zh-HK`/`zh-TW` resolve to 繁體中文; `zh-CN`/`zh-SG` to 简体中文; `tl` to Filipino.
- Validated HTML (W3C Nu checker: 0 messages), built-in JavaScript syntax checks, automated Chromium interaction checks at 1440, 1024, 768, 390 and 320 px, plus axe-core accessibility audits.
- Tested with Chromium 159 on Windows; uses modern CSS (`:has`, `color-mix` not required), native `<dialog>`, Unicode property regexes and View Transitions with graceful fallback in browsers that lack them.

## License

Code, layout and original interactive graphics: [MIT](LICENSE). Bundled fonts are distributed under the SIL Open Font License 1.1; licence texts are in [assets/fonts](assets/fonts).

Tamiya product names and specifications remain the property of Tamiya Inc. and are referenced for informational purposes.
