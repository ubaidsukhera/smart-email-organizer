# Opportune frontend (HTML version)

The pages of Opportune as plain HTML, CSS and JavaScript. They run on made-up data
from `js/mock-data.js`, so they work with no server. Open `index.html` in a browser.

## Folder

| Path | What it is |
|---|---|
| `*.html` | One file per page (list below) |
| `css/style.css` | All styling: colours, fonts, layout, phone sizes |
| `js/app.js` | Shared helpers (sidebar, rows, bars, toast) and one function per page |
| `js/mock-data.js` | Made-up opportunities, CV skills and learning links. The backend replaces this later |
| `fonts/` | IBM Plex Sans, IBM Plex Mono and Fraunces, bundled so pages work offline |

## Pages

| File | Page | Becomes in React |
|---|---|---|
| `index.html` | Landing | `pages/Landing.jsx` |
| `connect.html` | What we ask Google for | `pages/Connect.jsx` |
| `sync.html` | First inbox sync | `pages/Sync.jsx` |
| `dashboard.html` | Opportunities list, tabs, search, sort | `pages/Dashboard.jsx` |
| `detail.html` | One opportunity, status and type | `pages/Detail.jsx` |
| `stand.html` | Where you stand | `pages/Stand.jsx` |
| `tracker.html` | Application tracker | `pages/Tracker.jsx` |
| `profile.html` | CV and skills | `pages/Profile.jsx` |
| `settings.html` | Account and delete everything | `pages/Settings.jsx` |

Shared pieces in `app.js` that become React components: the sidebar (`Shell`),
an opportunity row (`OppRow`), the skill bars (`Bars`) and the toast (`Toast`).
