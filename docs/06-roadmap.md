# Roadmap

A path from the prototype to a working app. Phases are in a sensible order, but treat this as the current plan, not a contract. If something turns out easier, harder or unnecessary, change the plan, write down why in [08-decisions.md](08-decisions.md), and carry on. Each phase ends with the app in a working state, so work can pause at any phase boundary.

The phases are cut into checkpoints in [10-progress-tracker.md](10-progress-tracker.md), which is what we actually work from. Each checkpoint is done by one person in one sitting, and either of us can take the next one.

## Phase 0: setup

- Create the Google Cloud project, enable the Gmail API, set up the OAuth consent screen in Testing mode and add test users.
- Create a free MongoDB Atlas cluster and a database user.
- Add `.gitignore` entries for `node_modules`, `.env`, `client/dist` and `local/`.

Done when: both team members can reach Atlas and see the OAuth client in Google Cloud.

## Phase 1: React port on mock data

- Create `client/` with Vite and React Router.
- Copy `style.css` and the fonts unchanged.
- Build Shell, OppRow, Bars and Toast first, then port each page from `frontend-prototype/`.
- Keep state in React for now, with `mock-data.js` as the data source.

Done when: every prototype page works in React and looks the same side by side.

Watch out: do not redesign while porting. Fix differences, not taste.

## Phase 2: server skeleton and models

- Create `server/` with Express, connect Mongoose, add the four models.
- Add sessions with `connect-mongo`.
- Add the Vite proxy so the client can call `/api`.

Done when: `GET /api/me` returns 401 when signed out, and the client shows that cleanly.

## Phase 3: Google sign-in

- `GET /auth/google` and the callback, refresh token encryption, session start.
- `GET /api/me` returns the real user. Logout works.

Done when: a test user signs in, appears in Atlas with an encrypted token, and lands on `/sync`.

Watch out: Google only returns a refresh token on the first consent. Use `prompt=consent` while developing.

## Phase 4: fetch and store mail

- `POST /api/sync` with the search query, batched message fetches and duplicate protection.
- Store snippet and basic fields only (from, subject, date). Category can be `other` for now.
- Connect the Sync and Dashboard pages to the real API.

Done when: a real inbox produces a real list on the dashboard, and a second sync adds nothing new.

Progress is reported through `GET /api/sync/status`, which the Sync page polls (see [08-decisions.md](08-decisions.md)).

## Phase 5: sorting

The full plan, with the reasons and the alternatives we rejected, is in [12-sorting-plan.md](12-sorting-plan.md).

- Make sync safe against a failed message fetch (CP-25a).
- Export our stored mail, look at the counts, label at least 200 emails by hand (at least 30 per opportunity type) and lock about 30% as a test set, all kept in `local/`, which git ignores (CP-26).
- Compare rules only, TF-IDF with logistic regression and static embeddings with logistic regression in a Colab notebook (CP-26a).
- Build `sort.js` as layers: sender rules, keyword rules, the chosen model, and a "Maybe" flag (CP-27).
- Score it on the test set (CP-28) and measure memory and time (CP-28a).

Done when: macro-F1 is at least 0.75 and recall is at least 0.70 for each opportunity type on the test set.

Decide at CP-26 and CP-26a: whether we have enough examples, and whether the model beats rules alone. Record both in `08-decisions.md`.

## Phase 6: extraction

Before extraction, sync becomes two passes (CP-28b): headers first, and the full text only for emails sorted as opportunities.

- Deadline with `chrono-node`, looking near words like "deadline", "apply by", "last date".
- Organisation from the sender name or domain, apply link as the first link near "apply" or "register".
- Skills by matching against the list in `skills.js`.
- Connect the Detail page.

Done when: deadlines are right in at least 60% of labelled emails that state one.

## Phase 7: Where you stand and CV

- `GET /api/stand` with monthly counts.
- CV upload with `multer` and `pdf-parse`, skill editing, coverage and gaps with resources.
- Match ranking for the dashboard's `match` sort.

Done when: counts match a hand count on 20 emails, and gaps show a resource each.

## Phase 8: tracker, corrections and delete

- Status changes from Detail and Tracker, with toasts.
- Category correction that saves a sender rule.
- Delete everything, with Google token revoke.

Done when: deleting an account leaves nothing for that user in any collection.

## Phase 9: deploy and trial

- Deploy to Render, set environment variables, add the Render callback URL in Google Cloud.
- Run a short trial with a few test users and fix what they trip over.

Done when: test users can sign in on the live site and see their own opportunities.
