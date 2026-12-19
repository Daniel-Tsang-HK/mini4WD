# Mini 4WD Lab

**A bright, practical Tamiya Mini 4WD tuning bench and field guide.** Pick a motor, gear ratio and tire set, and see the theoretical top speed and wheel RPM immediately. Then search the workshop, compare gear ratios and read the method behind the number.

[**Open the live site →**](https://daniel-tsang-hk.github.io/mini4WD/)

![Mini 4WD Lab — Tiny car. Serious physics.](assets/img/og-card.png)

## What is inside

- **Tune bench** — 15 Tamiya motors (single-shaft standard and double-shaft PRO), 8 gear ratios and 5 official tire sets, plus a custom RPM and a custom 22–35 mm tire diameter. Results update live for motor RPM, wheel RPM, theoretical speed in km/h or mph, and the 2.4–3.0 V voltage window.
- **Ratio sweep** — one click compares the current motor and tire across every gear ratio on Tamiya's official matching list.
- **Professional search** — `Ctrl K`, `Cmd K` or `/` opens a keyboard-navigable palette covering motors, gears, tires, item numbers, characteristics and field notes. Try `15542`, `super hard`, `PRO`, `3.5`, `sponge`, `rules` or `tier`.
- **Parts cabinet** — a filterable library with official item numbers, specs and a *Use* button that loads the part straight into the bench.
- **Field notes** — clear guides to gearing, motor families and chassis compatibility, tire diameter and compounds, plus worked mathematics and assumptions.
- **Shareable setups** — every change is written into the page URL. **Copy setup** copies a human-readable summary and a link to the exact combination.
- **Bright, warm and responsive** — an original "pit-lane poster" design in sun yellow, tangerine, coral and cream, built with plain HTML, CSS and JavaScript. No framework, no build step, no tracking and no backend.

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
- Individual official product pages for item numbers [15477](https://www.tamiya.com/english/products/15477/index.html), [15484](https://www.tamiya.com/english/products/15484/index.html), [15485](https://www.tamiya.com/english/products/15485/index.html), [15486](https://www.tamiya.com/english/products/15486/index.html) and their siblings; and tire sets [15541](https://www.tamiya.com/english/products/15541/index.html), [15542](https://www.tamiya.com/english/products/15542/index.html), [15534](https://www.tamiya.com/english/products/15534/index.html), [15544](https://www.tamiya.com/english/products/15544/index.html) and [15546](https://www.tamiya.com/english/products/15546/index.html).

Product specifications, names and race rules can change. Some later product pages show revised figures; the app follows the ranges printed in Tamiya's official motor comparison guide. Always check the current official page, the gear-fit chart for your chassis and your event's rules. Tire figures are the nominal outer diameters named in Tamiya's product titles. Actual fitted diameter and legal width depend on wheels, modifications and class.

**Mini 4WD Lab is an independent fan-made project. It is not affiliated with or endorsed by Tamiya Inc. Tamiya and Mini 4WD are trademarks of Tamiya Inc.** The interface, illustrations and code in this repository are original to this project.

## Project structure

```text
.
├── index.html                 Single-page site and inline original SVG car illustration
├── assets/
│   ├── css/styles.css         Warm editorial design system and responsive layout
│   ├── js/data.js             Motors, gear ratios, tire sets, field-guide copy and sources
│   ├── js/app.js              Calculator, URL state, search, library, tabs and interactions
│   ├── fonts/                 Self-hosted Barlow Condensed, Manrope and DM Mono (OFL)
│   ├── img/                   App icons and the 1200×630 social card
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

Then open [http://localhost:8000](http://localhost:8000). A local web server is recommended so the shareable URL and clipboard features behave like production. Opening `index.html` directly also works for the calculator.

## Accessibility and performance notes

- Self-hosted fonts, no third-party scripts, no cookies, no analytics and no network requests after the page loads.
- Light-only bright palette with high-contrast ink text; tested against WCAG AA contrast targets.
- Semantic landmarks and headings, a skip link, visible `:focus-visible` rings, native radios/details/dialog, ARIA status announcements and reduced-motion support.
- Responsive layouts at desktop, tablet and 320 px phone widths, with no horizontal scrolling.
- Validated HTML (W3C Nu checker: 0 messages), tested in Chromium at 1440, 1024, 768, 390 and 320 px, and audited with axe-core (0 violations on desktop and mobile, including the open search dialog).

## License

Code and original artwork: [MIT](LICENSE). Bundled fonts are distributed under the SIL Open Font License 1.1; licence texts are in [assets/fonts](assets/fonts). Tamiya product names and specifications remain the property of Tamiya Inc. and are referenced for informational purposes.
