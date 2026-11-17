# Design system

The source of truth is `frontend-prototype/css/style.css`. When porting to React, copy that file and the fonts unchanged. The only change allowed is adding small classes at the end to replace the prototype's inline styles. This page explains the rules behind it so new screens fit in.

## Tone

Calm, organised and trustworthy, because the app reads a student's mail. Blue does most of the work. The warm accent only appears on deadlines that are close, so it keeps its meaning.

## Colour

The palette is "Coastal Vibes", taken from the trending palettes on [coolors.co](https://coolors.co/palettes/trending). We use its five colours as they are and add an off-white background plus two greys.

| Name | Hex | Used for |
|---|---|---|
| Dusk Blue | `#3D5A80` | Primary: buttons, links, the selected tab |
| Powder Blue | `#98C1D9` | Chart bars for skills missing from the CV, focus rings |
| Light Cyan | `#E0FBFC` | The selected item in the sidebar and month filter, nothing else |
| Burnt Peach | `#EE6C4D` | Deadlines within a week. As small text use `#A53F22` so it stays readable |
| Jet Black | `#293241` | All body text |
| Off-white | `#F7FAFC` | Page background |
| Muted | `#5B6575` | Secondary text |
| Line | `#DCE3EA` | Borders |

Type tags use five pale tints so a long list stays quiet. The lowest text contrast in the app is 5.62:1, above the WCAG AA minimum of 4.5:1. Check contrast before adding any new colour pairing.

## Type

| Font | Used for |
|---|---|
| Fraunces 600 | The "opportune" wordmark only |
| IBM Plex Sans | Everything else. Headings at 600, body and controls at 400 and 500, 15px body |
| IBM Plex Mono | Dates, deadlines and counts, so digits line up |

Fonts are bundled in `fonts/` as woff2 files. Do not load them from Google Fonts.

## Layout

- A 240px sidebar on desktop, a top bar on phones.
- Lists and panels sit on white with a 1px border on the off-white page.
- 6px corners, 1px borders, no shadows.
- Opportunities are rows in one list, like an inbox. Each row shows type tag, title, organisation and deadline.

## Components

| Component | What it does |
|---|---|
| Shell | Sidebar or top bar, plus the page area |
| OppRow | One opportunity row |
| Bars | A simple horizontal bar chart for skill counts |
| Toast | A small message at the bottom that confirms a saved change, then fades |
| Buttons | Solid Dusk Blue for the main action, ghost for secondary, outlined red for danger so it never looks like the main action |

## Copy

- Plain sentences that say what happens: "Delete everything", "Replace CV", "4 days left".
- The brand lines appear only as text on the landing page: "Never miss an opportunity.", "Filter your mail. Apply from one place." and "You miss all the shots you don't take." Do not repeat them inside the app.
- Empty states say what to do next, in one line.

## Things we leave out

Gradients, glassmorphism, large shadows, pill-shaped buttons, small uppercase labels above headings, grids of metric cards, charts with made-up numbers, emoji in the interface, and decorative copy. If a new screen needs something not covered here, copy the closest existing pattern before inventing a new one.
