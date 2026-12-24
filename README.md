# Mini 4WD Lab

**A bright, practical Tamiya Mini 4WD tuning bench and field guide — now starring a real Mini 4WD and speaking 12 languages.** Pick a motor, gear ratio and tire set, and see the theoretical top speed and wheel RPM immediately. Then search the workshop, compare gear ratios and read the method behind the number.

[**Open the live site →**](https://daniel-tsang-hk.github.io/mini4WD/)

![Mini 4WD Lab — Measured. Engineered. Faster. A tuned Mini 4WD racing car beside the live tuning readout.](assets/img/og-card.png)

## What is inside

- **A real Mini 4WD hero** — the comic illustration has been replaced by a full-colour photograph of a tuned Tamiya Mini 4WD racing car with carbon-fibre plates, red fittings and pink tires.
- **Tune bench** — 15 Tamiya preset motors (single-shaft standard and double-shaft PRO), 8 gear ratios and 5 official tire sets; Open Class also accepts a custom measured 22–35 mm tire diameter. Results update live for motor RPM, wheel RPM, theoretical speed in km/h or mph, and a **Battery voltage** slider from 2.4 V to 3.2 V.
- **Always-visible custom motor RPM** — a dedicated custom RPM field is shown under the Motor selector even when a preset motor is active. It **defaults to the official midpoint of the selected preset motor's published range** (for example 17,200–21,200 rpm → 19,200 rpm) and is the active 3.0 V reference used by the Theoretical output. Following a preset change, chassis auto-pairing, quick setup or library motor load the field is reset to the new motor's midpoint. Typing a valid value switches the bench to *Custom motor*. It accepts **1,000–60,000 rpm at 3.0 V** and may exceed Tamiya's published theoretical limit, for modified or broken-in motors; RPM scales proportionally with battery voltage. This field is deliberately independent of the official motor list in both classes.
- **Official competition classes** — the first bench step offers **Open Class** and **Stock Class / B-Max**. Choosing **Open Class** sets the chassis default to **MS** (with its compatible PRO motor); choosing **Stock Class / B-Max** sets it to **FM-A** (with a compatible standard motor). A custom motor is preserved across the switch. Explicit chassis values in a shared URL are respected; a URL that supplies only an incompatible motor still falls back to a chassis matching that motor's shaft layout. Preset motor eligibility follows Tamiya's official list: Ultra-Dash and Plasma-Dash are locked. Stock/B-Max follows the same published motor list and tire dimensions (Tamiya's FAQ confirms Dash motors are allowed); its difference is the tighter modification rules, which are explained in the class brief. Stock/B-Max allows only the five official tire sets — the custom-diameter option is removed there and reserved for Open Class. Event organisers can still vary local rules.
- **Chassis-aware motor and gear filter** — choose from 21 Tamiya chassis. MS, MA and ME are PRO double-shaft chassis; the standard single-shaft options include FM-A, AR, Super XX, Super-II, VZ, VS and earlier chassis families. Motors are locked to the matching shaft layout, and the eight gear ratios are filtered against Tamiya's official Gear Ratio Matching List for the selected chassis. Switching chassis automatically repairs an incompatible motor or gear and explains what changed. Library, search, quick-setup and shared-URL loads enforce the same rules.
- **High-resolution gear photographs** — the 3.5:1 gear family is now shown with crisp **512 × 512** transparent WebP cutouts: G17/G18, PRO G21/G22 and the 15132/15187 colour variants, made from official Tamiya product photos (the two special colour sets are recoloured from the high-resolution G17/G18 cutouts). Six more official-photo upgrades cover G6, G10, G11, G20, G23 and G24. The Parts cabinet still shows all 21 sections, real motor photos, ratings and colour variants; seven older chart-derived cutouts remain at 224 px.
- **Gear performance stars and chart advice** — the supplied ROXAS Mini 4WD reference chart is added as a 1–5 star comparison for **Acceleration, Speed and Climbing**, split into single-shaft and dual-shaft tables. Each gear tile gets a chart-derived short tag; the new **Gear advice** panel shows the current gear's stars, a course-use recommendation and clickable *Best all-round / Top speed / Accel + climbing* picks for the current chassis. Parts-cabinet gear cards carry the same stars and advice. The single-shaft chart row labelled 4.1:1 is mapped to the app's 4.0:1 gear set. These are comparative chart guidance, not official Tamiya ratings.
- **12 languages with automatic adaptation** — English, 日本語, 繁體中文, 简体中文, 한국어, ไทย, Tiếng Việt, Bahasa Indonesia, Bahasa Melayu, Filipino, हिन्दी and বাংলা. The page follows `navigator.languages` on first visit, remembers the visitor's choice, accepts `?lang=ja`-style shared links, and includes the same globe chooser beside search on desktop and mobile.
- **Real responsive interface** — layouts are tuned for PC, tablet and phones down to 320 px: a full desktop nav, compact tablet header, the same globe language pill beside search on every screen, a two-column mobile chooser and a photo hero that reflows without horizontal scrolling.
- **Carbon-black accents on a fresh light canvas** — the photo sits in a carbon-dark machined bezel with a moving optical scan; a slow orbital ring sits behind it, the telemetry ticker is a black band with gold type and a travelling glint, and the active ratio row turns into a dark instrument readout. The rest of the page keeps its sun-yellow, tangerine and cream workshop palette.
- **Interactive motion** — pointer-driven parallax on the hero photo and floating readouts, a click/tap “rev” burst with speed streaks and card wobble, animated number count-up and gauge movement, a light sweep across the result card on each change, a scroll-progress hairline, staggered reveals, hover sheen, a soft result-card pulse, a crossfade when switching language (View Transitions where available) and an animated mobile menu. All motion respects `prefers-reduced-motion`.
- **Track planner — a reference-style 2D track editor, finished in 3D** — the top-nav “Track planner” / 軌道規劃 page has been rebuilt around the practical editing model of **96lou.com/4wd/**: a narrow left tool rail, a large coordinate grid, radio tool selectors with keycaps, click-to-stamp assembly and a live length/piece HUD. **3 軌道** and **5 軌道** remain separate modes, with **9** and **14** named pieces respectively. Every toolbar thumbnail is an original top-down, lane-accurate drawing (three or five parallel lanes, never a single ribbon), and the 3D view is now reserved for the **Finish · 3D view** step. There the completed model can be rotated, zoomed and saved as one self-contained offline HTML file.
- **Ratio sweep** — one click compares the current motor and tire across every gear ratio on Tamiya's official matching list.
- **Professional search** — `Ctrl K`, `Cmd K` or `/` opens a keyboard-navigable palette covering motors, gears, tires, item numbers, characteristics and field notes. Search works in the selected language too; try `15542`, `super hard`, `PRO`, `3.5`, `sponge`, `rules`, `ギア比` or `tier`.
- **Parts cabinet in position 02** — right after the tune bench, before the math and field notes (which move to 03 and 04). It is a filterable library with official item numbers, real Tamiya motor photos and gear illustrations, specs and a *Use* button that loads a permitted part into the bench. Non-official motors and gears that do not fit the current chassis are visibly locked.
- **Chassis tab in the Parts cabinet** — all 21 chassis have a card with the official Tamiya chassis photo, single-shaft/PRO layout, front/midship/rear motor position, length, width, wheelbase, weight, ground clearance and approved gear ratios. *Use this chassis* applies it in the tune bench, auto-pairs a compatible motor and repairs the gear to a legal ratio; the selected chassis is highlighted and its button is disabled. Cards and data are available in all 12 languages.
- **Field notes** — guides to gearing, motor families and chassis compatibility, tire diameter and compounds, plus worked mathematics and assumptions.
- **Shareable setups** — every change is written into the page URL, including the class, chassis, motor, gear and language. **Copy setup** copies a human-readable summary and a link to the exact combination. Edited or legacy URLs with illegal parts are repaired to a compliant configuration on load.
- **Bright, warm and dependency-free** — the sun-yellow, tangerine, coral and cream design is built with plain HTML, CSS and JavaScript. No framework, no build step, no tracking and no backend. Translation catalogues are bundled as static JSON, so the site never calls a translation service at runtime.

## Track lab: 2D plan editor + finished 3D viewer

- **Reference model** — the interface and assembly workflow now follow 96lou.com/4wd/: left-hand radio list with numbered keycaps, compact utility buttons, coordinate readout, large white drafting grid, and click-to-place editing instead of the earlier drag-and-drop cards/presets/inspector. All code and tile artwork are original to this project; no third-party scripts or sprite images are bundled.

- **Lane modes and tools** — choose **3-lane** (9 tools: Straight, Corner, Lane changer, Wave, Start, Hump bridge, 20° slope, Single-side jump, Rainbow / 80° lane changer) or **5-lane** (14 tools: Straight ¼, ½, ¾ and full; 45° corner, 90° corner, Digital curve and R2100 curve; Lane changer; Burning changer; Wave; Slope ½; Slope full; Bank). The toolbar and every icon switch with the lane mode. Tool buttons are grouped by the reference shortcut numbers; pressing the same number again cycles variants.

- **Lane-accurate original icons** — tile artwork is drawn procedurally with Canvas 2D from lane width, port vertices and piece family. Each thumbnail has a dark drafting background so the **three** or **five** parallel lanes and curves are clearly countable even at 40 px. The lane toggle has its own three-bar and five-bar track glyphs, plus full text labels.

- **Assembly method** — select a tool, move over the canvas to see a semi-transparent snapped ghost, then click/tap to stamp. A small cyan ring marks a connector aligned within 12 px of an existing endpoint. A placed piece can be edited through the reference tools: **Q / Move** picks a piece up and the next click drops it; **W / Delete** removes the clicked piece; **E / Change colour** cycles colour variants. The click/tap-to-place flow works with mouse, pen and touch.

- **Keyboard workflow** — `1…9` choose or cycle track pieces, `Z` / `X` or the mouse wheel rotate the ghost in 45° steps, `Q` `W` `E` select Move/Delete/Color, `R` / `Backspace` undo the last edit, `N` / `M` / `-` / `+` shrink or enlarge the drafting area, and `Esc` cancels a move or closes dialogs. The Shortcut keys dialog documents them all.

- **Drafting canvas** — blank 100 px graph-paper grid (1 grid square = 1 m²), coordinate readout, piece counters and live track length at bottom-left. Buttons provide Clear track and Auto-fit area. The editor starts blank rather than loading an old drag-and-drop preset.

- **Finish · 3D view** — only after the plan is built, the teal finish button opens a dark technical 3D review. Drag to orbit, wheel/buttons to zoom, Reset view, Auto-rotate, keyboard arrows. 3D is the finished-track view, not an editing canvas. The conversion maps ordinary straights/corners into the silver cell-based 3D vocabulary; longer straight-like runs expand into consecutive cells, while specialised pieces (slopes, wave, rainbow changer etc.) are stylised solid interpretations of the 2D plan.

- **Offline HTML** — **Export HTML** in the finished view downloads one self-contained `.html` with the 3D model, orbit/zoom/auto-rotate controls and reset, with no network requests. The tested Traditional Chinese file was about 32 KB.

│   ├── js/track-i18n.js       82 track-editor interface strings in 12 languages

- **Scope** — the tile family names and shortcut flow follow the reference editor, but the underlying art and geometry are simplified original drawings, not official Tamiya CAD or pixel-identical copies. The 3D stage is an illustrative conversion, not a physics or clearance simulator.

## How the number is calculated

The always-visible **Motor RPM at 3.0 V** field is the working 3.0 V reference for every motor (preset or custom):

```text
motor RPM(v) = Motor RPM at 3.0 V field × v ÷ 3.0

wheel RPM    = motor RPM ÷ gear ratio
speed (km/h) = wheel RPM × π × tire diameter (mm) × 0.00006
speed (mph)  = speed (km/h) × 0.621371
```

For a preset motor the field starts at the official midpoint of its published range: Hyper-Dash 3 (17,200–21,200 rpm) gives 19,200 rpm, so the output at 3.0 V is 19,200 rpm. Editing the field immediately updates the output, and typing a value selects *Custom motor*. The field accepts 1,000–60,000 rpm; a modified or broken-in motor may exceed its published rating. The chassis and gear-fit rules are unaffected.

The result card's voltage bar is now a true **2.4–3.2 V voltage scale**. Its marker is placed linearly by the selected battery voltage (2.4 V = left edge, 3.0 V = 75%, 3.2 V = right edge). The dark band is the rated 2.4–3.0 V region and the lighter end is the extrapolated 3.0–3.2 V region. The footnote names the selected voltage explicitly rather than describing a dashed marker.

The slider can simulate up to 3.2 V by scaling the same 3.0 V field reference proportionally. For the default Hyper-Dash 3 midpoint (19,200 rpm), 3.2 V gives 20,480 rpm. Every result above 3.0 V is labelled as an extrapolation, with an over-voltage warning. This is **not** a Tamiya rating; actual motors may heat up or be damaged, and official race rules may not allow it.

This is a steady-state, rigid-wheel, no-slip estimate using the editable 3.0 V RPM reference (defaulting to the selected preset motor's official midpoint). It does **not** model acceleration, battery sag, drivetrain losses, motor heat, tire slip or track layout. It is a comparison tool, not a lap-time prediction.

## Data and sources

Figures were compiled in December 2026 from official Tamiya material:

- [Mini 4WD Setup Guide](https://www.tamiya.com/english/mini4wd/setupguide/setupguide.htm) — tuning principles for gearing, motors, tires and setup.
- [Official Mini 4WD Motor Comparison Guide](https://d7z22c0gz59ng.cloudfront.net/cms/images/stories/mini4eventinfo/guide/motorguide_en.jpg) — RPM, torque and current ranges, standard vs PRO and open-class notes.
- [Official Mini 4WD Race Regulations](https://www.tamiya.com/english/mini4wd/regulation.htm) — machine, motor and tire rules (English page revised December 2025).
- [Stock Class Regulations](https://www.tamiya.com/english/mini4wd/regulation_stockclass.html) and the [Stock Class FAQ](https://tamiya.cn/stock-class-faq/) — stock modification rules; the FAQ confirms Dash motors are allowed. Basic-MAX GP / B-Max uses the same stock-style modification framework.
- [Official Japanese Race Regulations](https://www.tamiya.com/japan/mini4wd/regulation.html) and the [English regulations](https://www.tamiya.com/english/mini4wd/regulation.htm) — allowed motor list and Official Regulations baseline.
- [Gear Ratio Matching List](https://d7z22c0gz59ng.cloudfront.net/cms/japan/mini4wd/mini4_regulation/2023_en_gr_table.pdf) and the [official gear matching page](https://tamiya.com/japan/mini4wd/regulation_gear.html) — official gear ratios, chassis compatibility and counter/spur gear colour codes.
- [Mini 4WD Chassis & Compatible Parts Catalogs](https://tamiya.com/english/cms/mini4wd_chassis_select.html) — chassis families and motor layouts used by the chassis selector (ME, MA, MS are double-shaft PRO; the standard chassis are single-shaft).
- Individual official product pages for item numbers [15477](https://www.tamiya.com/english/products/15477/index.html), [15484](https://www.tamiya.com/english/products/15484/index.html), [15485](https://www.tamiya.com/english/products/15485/index.html), [15486](https://www.tamiya.com/english/products/15486/index.html) and their siblings; and tire sets [15541](https://www.tamiya.com/english/products/15541/index.html), [15542](https://www.tamiya.com/english/products/15542/index.html), [15534](https://www.tamiya.com/english/products/15534/index.html), [15544](https://www.tamiya.com/english/products/15544/index.html) and [15546](https://www.tamiya.com/english/products/15546/index.html).

The rule filter models the parts represented by this calculator: competition class, chassis/motor shaft layout, the official motor list for preset motors, the always-available custom RPM override (1,000–60,000), chassis-specific gear ratios and tire diameter (Stock/B-Max official sets only). It does not check every scrutineering item (body licensing, width, wheelbase, weight, rollers, mass dampers, modifications or event-specific permits). Always check the current official page, the gear-fit chart for your chassis and your event's rules. Tire figures are the nominal outer diameters named in Tamiya's product titles. Actual fitted diameter and legal width depend on wheels, modifications and class. Tire product names, compounds and shapes remain in Tamiya's English product wording; their explanatory notes and all interface copy are localised.

The 15 motor product photos in `assets/img/motors/` come from Tamiya's official product pages and are used for part identification only; all rights remain with Tamiya. Fourteen gear assets in `assets/img/gears/` are now **512 × 512 px** transparent WebP cutouts made from official Tamiya product photographs: G17/G18 (Items [15432](https://www.tamiya.com/english/products/15432/index.html) and [15434](https://www.tamiya.com/english/products/15434/index.html)), G21 (Item [15349](https://www.tamiya.com/english/products/15349/index.html)), G22 (Item [10311](https://www.tamiya.com/english/products/10311/index.html)), G23 (Item [15429](https://www.tamiya.com/english/products/15429/index.html)), G24 (Item [15434](https://www.tamiya.com/english/products/15434/index.html)), G6/G10 (Item [10303](https://www.tamiya.com/english/products/10303/index.html)), G11 (Item [10328](https://www.tamiya.com/english/products/10328/index.html)) and G20 (Item [10329](https://www.tamiya.com/english/products/10329/index.html)). The other seven transparent cutouts (G14, G19, G9, G5, G3, G7, G4) remain the 224 px illustrations from the supplied ROXAS Mini 4WD reference chart. The 15132 mustard pair and 15187 light-grey pair are recoloured from the new high-resolution G17/G18 cutouts using the catalogue's original gear colour codes; they are identification illustrations, not official photographs of those two sets. All rights remain with Tamiya and the original chart creator.

The star ratings for Acceleration, Speed and Climbing were transcribed from the ROXAS Mini 4WD reference chart supplied for this update: single-shaft 3.5 → 1/5/1, 3.7 → 2/4/2, 4.1 → 3/3/3, 4.2 → 4/2/4, 5.0 → 5/1/5; dual-shaft 3.5 → 1/5/1, 3.7 → 3/3/3, 4.0 → 5/1/5. The single-shaft 4.1 row is applied to the catalogue's 4.0:1 set. These are subjective comparative ratings from that reference chart, not official Tamiya measurements or lap-time guarantees. The chart is not embedded as a whole; its star data and remaining chart-derived cutouts are integrated into the site's own interface and labelled as the reference source in the Gear advice panel. Rights to the supplied chart artwork remain with its original creator.

The 21 chassis photos and dimension figures in the Chassis tab come from Tamiya's [Mini 4WD Chassis & Compatible Parts Catalogs](https://tamiya.com/english/cms/mini4wd_chassis_select.html). The catalogue notes that its figures use particular tyres, rollers and alkaline batteries and can change with setup. Dimensions shown are length, width, wheelbase, weight and ground clearance as published there; approved ratios use the existing gear-fit mapping. Card summaries were written for this project from the official descriptions.

### Translation notes

The 12 interface catalogues live in [`assets/i18n`](assets/i18n). Headlines and key terminology for 繁體中文, 简体中文 and 日本語 were curated by hand; other copy was translated in batches and bundled into static files. Brand names, motor model names, item numbers, gear ratios and standard engineering abbreviations are kept consistent for cross-language workshop use. If a catalogue is unavailable, the interface falls back to English. Corrections to translations are welcome as issues or pull requests.

**Mini 4WD Lab is an independent fan-made project. It is not affiliated with or endorsed by Tamiya Inc. Tamiya and Mini 4WD are trademarks of Tamiya Inc.** The interface, layout, interactive graphics and code in this repository are original to this project.

## Project structure

```text
.
├── index.html                 Main tuning bench, field guide and parts cabinet
├── track.html                 Reference-style 2D Mini 4WD track editor with final 3D review and offline export
├── assets/
│   ├── css/styles.css         Warm editorial design, motion system and responsive layout
│   ├── css/track.css          Tool rail, lane tiles, drafting canvas, shortcut dialog, responsive editor and 3D finish view
│   ├── js/data.js             Motors, gear ratios, tire sets, field-guide copy and sources
│   ├── js/app.js              Calculator, URL state, search, library, i18n runtime and interactions
│   ├── js/track-core.js       Silver Canvas 3D renderer for the finished model (also embedded in exports)
│   ├── js/track-tiles.js      2D tile catalogue, endpoint vertices, lane-accurate procedural tile artwork and thumbnails
│   ├── js/track.js            Plan editor state, snapping, keyboard, move/delete/colour, undo, 3D conversion, exporter
│   ├── js/track-i18n.js       82 track-editor interface strings in 12 languages
│   ├── js/i18n.js             Language metadata, browser detection and English UI dictionary
│   ├── i18n/                  Twelve static locale catalogues (en, ja, zh-Hant, zh-Hans, ko, th, vi, id, ms, fil, hi, bn)
│   ├── fonts/                 Self-hosted Barlow Condensed, Manrope and DM Mono (OFL)
│   ├── img/                   Real Mini 4WD hero photo, official motor and chassis photos, high-resolution gear cutouts in img/gears/, app icons and 1200×630 social card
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
- Validated HTML (W3C Nu checker: 0 messages), built-in JavaScript syntax checks, automated Chromium interaction checks at 1440, 1024, 768, 390 and 320 px, plus axe-core accessibility audits. The rebuilt 2D editor was checked at 1440×1100, 1024×900, 768×1000, 390×844 and 320×700: real mouse stamping and connector snap, number-key tool cycling, wheel rotation, move/delete/colour/undo, 3D orbit/zoom/auto-rotate, offline file opened from `file://` with zero network requests, and axe-core audits on the blank editor, shortcut dialog, populated editor, finish view and exported file (0 violations).
- Tested with Chromium 159 on Windows; uses modern CSS (`:has`, `color-mix` not required), native `<dialog>`, Unicode property regexes and View Transitions with graceful fallback in browsers that lack them.

## License

Code, layout and original interactive graphics: [MIT](LICENSE). Bundled fonts are distributed under the SIL Open Font License 1.1; licence texts are in [assets/fonts](assets/fonts).

Tamiya product names and specifications remain the property of Tamiya Inc. and are referenced for informational purposes.
