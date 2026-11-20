# Progress tracker

The build is split into checkpoints. Each one is small enough for one person to finish in one sitting, and either of us can take any of them. They are in the order they should be done, because later ones depend on earlier ones. How we hand work over is in [11-workflow.md](11-workflow.md).

Tick a checkpoint only when its "done when" line is true, and add a line to the handoff log in the same pull request.

## Current status

**Last completed:** CP-18
**Next:** CP-19. CP-01 (GitHub board and issues) is still open and does not block development.

The nine-page React port runs on mock data. Google Cloud and Atlas setup must be verified before the server scaffold.

## Checkpoints

### Stage 0: setup

- [ ] **CP-01 Branches and GitHub.** Both working branches match `main`. Create the labels, one milestone per stage, a project board, and one issue per checkpoint. Turn on a rule that `main` needs a pull request, if GitHub allows it. *Done when:* the board lists every checkpoint.
- [x] **CP-02 Google Cloud.** Project, Gmail API enabled, consent screen in Testing mode with test users, and an OAuth client whose redirect URIs are `http://localhost:5173/auth/google/callback` (later also the live one). *Done when:* the client ID and secret are in your own `server/.env`, and nothing secret is committed.
- [x] **CP-03 MongoDB Atlas.** Free cluster, a database user, network access open to all addresses (Render has no fixed address). *Done when:* both of us can connect with Compass or `mongosh`.

### Stage 1: React port on mock data (phase 1)

- [x] **CP-04 Client scaffold.** `client/` with Vite, React and React Router. `vite.config.js` forwards `/api` and `/auth` to port 3000. Copy `style.css` and the fonts unchanged, add `constants.js`, and set up a route for each of the 9 pages with a placeholder. *Done when:* `npm run dev` opens every route.
- [x] **CP-05 Shell, Toast and mock API.** `Shell`, `Toast`, and `api.js` returning data from `mock-data.js` in the shapes of [05-api.md](05-api.md). *Done when:* the sidebar shows on a page and a toast can be triggered from it.
- [x] **CP-06 OppRow and Bars.** *Done when:* both render sample data and look like the prototype.
- [x] **CP-07 Dashboard.** Tabs including For you, search, sort, closing soon line, deadlines chart. Filtering happens in the browser, as in the prototype. *Done when:* it matches the prototype side by side.
- [x] **CP-08 Detail page.** Facts, skills, status and type controls, apply and original-email buttons. *Done when:* it matches the prototype and the toasts appear.
- [x] **CP-09 Tracker page.** *Done when:* a status change moves the item between columns.
- [x] **CP-10 Where you stand page.** Month filter, skill bars, coverage line, gaps. *Done when:* it matches the prototype.
- [x] **CP-11 Profile page.** CV upload control and editable skills. The "What you are looking for" box is left out (see [08-decisions.md](08-decisions.md)). *Done when:* adding and removing a skill updates the page.
- [x] **CP-12 Settings page.** Delete confirmation dialog. *Done when:* cancel and confirm both behave as in the prototype.
- [x] **CP-13 Landing, Connect and Sync pages.** *Done when:* the flow from landing to dashboard works on mock data.
- [x] **CP-14 Port check.** Compare every page with the prototype at desktop and phone width, and turn the prototype's inline styles into classes added at the end of `style.css`. *Done when:* no visible difference remains.

### Stage 2: server skeleton (phase 2)

- [x] **CP-15 Server scaffold.** `server/` with Express, Mongoose connected to Atlas, `index.js`, `.env.example` (names only), and `npm run dev` using `node --watch --env-file=.env`. *Done when:* the server starts and connects.
- [x] **CP-16 Models.** User, Opportunity, Cv and SenderRule as in [04-architecture.md](04-architecture.md), with their unique indexes. *Done when:* a test script saves a document and a duplicate `userId` + `gmailId` is rejected.
- [x] **CP-17 Sessions and sign-in check.** `express-session` with `connect-mongo`, a `requireAuth` check, and `GET /api/me` returning 401 when signed out. The client handles the 401 cleanly. *Done when:* a signed-out visit to `/dashboard` goes to the landing page without an error.

### Stage 3: Google sign-in (phase 3)

- [x] **CP-18 Token encryption.** `crypto.js` with AES-256-GCM. *Done when:* a round trip returns the original text and a wrong key fails.
- [ ] **CP-19 Google sign-in.** `google.js`, `/auth/google` with `prompt=consent` while developing, the callback, user save, session start, cancel handling, logout. *Done when:* a test user signs in, appears in Atlas with an encrypted token, lands on `/sync`, and only `gmail.readonly` was requested.
- [ ] **CP-20 Real user in the client.** The Connect button goes to `/auth/google`, the Shell shows the real name and last sync time, logout works. *Done when:* sign in and sign out work from the browser.

### Stage 4: fetch and store mail (phase 4)

- [ ] **CP-21 Gmail fetch.** List message IDs with the search query, then fetch messages in small batches. *Done when:* a script prints the count for your own inbox and logs no email text.
- [ ] **CP-22 Sync route.** `POST /api/sync` stores sender, subject, date and a snippet of about 200 characters, skips duplicates, updates `lastSyncAt`, and returns 401 "Google sign-in expired" on an expired token. *Done when:* the first sync stores mail and a second adds nothing.
- [ ] **CP-23 Dev reset.** A development-only way to clear your own opportunities and `lastSyncAt`, so the next sync re-reads 6 months. Needed because only snippets are stored. *Done when:* reset then sync gives the same list again.
- [ ] **CP-24 Sync progress.** The user record holds the current stage and counts, `GET /api/sync/status` returns them, and the Sync page polls every 2 seconds. *Done when:* the Sync page shows real steps.
- [ ] **CP-25 Real list.** `GET /api/opportunities` returns all open items and `GET /api/opportunities/:id` returns one. The client uses them in place of the mock data. *Done when:* a real inbox shows on the dashboard and detail page.
- [ ] **CP-26 Labelled set.** A local script exports subject and sender of stored mail, and we label 100 emails by hand. *Done when:* `local/labelled.csv` has 100 rows and `git status` shows nothing from `local/`.

### Stage 5: sorting (phase 5)

- [ ] **CP-27 Sorting rules.** `sort.js` with keyword rules and a sender-rule check, run during sync. *Done when:* every stored opportunity has a category.
- [ ] **CP-28 Sorting score.** A local script scores the rules against the labelled set, and we tune until it passes. *Done when:* the script reports at least 75% correct.

### Stage 6: extraction (phase 6)

- [ ] **CP-29 Deadlines.** `extract.js` finds the deadline with `chrono-node` near words like "deadline" and "apply by". *Done when:* at least 60% right on labelled emails that state one.
- [ ] **CP-30 Organisation and links.** Organisation from the sender, apply link from the first link near "apply" or "register", and the Gmail link built with `authuser`. *Done when:* the detail page shows them and the original email opens.
- [ ] **CP-31 Skills.** `skills.js` with the skill list and one free resource each, and skills saved on every opportunity. *Done when:* a spot check of 10 emails finds sensible skills.

### Stage 7: Where you stand and CV (phase 7)

- [ ] **CP-32 Monthly counts.** `GET /api/stand` returns skill counts per month, and the page uses it. *Done when:* counts match a hand count on 20 emails.
- [ ] **CP-33 CV upload.** `POST /api/cv` with `multer` and `pdf-parse`, skills found from the text, and `GET /api/cv`. *Done when:* a PDF upload shows its skills on the Profile page.
- [ ] **CP-34 Edit CV skills.** `PUT /api/cv/skills` and the Profile page wired to it. *Done when:* edits persist after a reload.
- [ ] **CP-35 Coverage and gaps.** Coverage share and gap list with a resource each in `/api/stand`. *Done when:* the page shows a coverage figure and every gap has a named free resource.
- [ ] **CP-36 For you.** The For you tab and rows use the real CV skills. *Done when:* changing a CV skill changes the For you order.

### Stage 8: tracker, corrections and delete (phase 8)

- [ ] **CP-37 Status.** `PATCH /api/opportunities/:id` for status, Detail and Tracker wired, with toasts. *Done when:* a status change survives a reload and appears on the tracker.
- [ ] **CP-38 Category correction.** `PATCH` with a category saves a sender rule, and sync uses it. *Done when:* a corrected sender's next email gets the corrected type.
- [ ] **CP-39 Dashboard check.** Search, type tabs, sort and closing soon work together on real data, with empty and error states. *Done when:* all four work together.
- [ ] **CP-40 Delete everything.** `DELETE /api/account` removes the user, opportunities, CV, rules and session, and revokes the Google token. *Done when:* Atlas holds nothing for that user.
- [ ] **CP-41 Expired Google token.** A 401 from Google sends the user to `/connect` with a plain message. *Done when:* revoking access in the Google account, then pressing Refresh, behaves as described.

### Stage 9: deploy and trial (phase 9)

- [ ] **CP-42 Production build.** Express serves `client/dist` with a fallback to `index.html`, sets `trust proxy` and secure cookies in production. *Done when:* `npm run build` then starting the server serves the whole app on one address.
- [ ] **CP-43 Render deploy.** Service set up, environment variables set, live callback URL added in Google Cloud. *Done when:* a test user signs in on the live site.
- [ ] **CP-44 Privacy pass.** Check scope, no tokens or email text in logs, every query filters by `userId`, `.env` not in git, delete verified. *Done when:* each item is ticked in the handoff note.
- [ ] **CP-45 Phone pass.** Every page on a real phone, live. *Done when:* nothing overflows or is unreadable.
- [ ] **CP-46 Trial.** Add classmates as test users, collect feedback, fix the top problems. *Done when:* a few classmates have used it and the main problems they hit are fixed.
- [ ] **CP-47 Wrap-up.** Docs and README match the code, the live link is in the README, `frontend-prototype/` is removed, and the repo is tagged `v1.0`. *Done when:* a fresh clone follows the README and runs.

If time runs short, cut in this order: CP-36 (For you), CP-35 resources, CP-38 (category correction). Everything else is needed for the app to work.

## Handoff log

Newest first. One entry per finished checkpoint: the date, the checkpoint, what is left or surprising, and what the next person should check first.

- 2026-11-20: CP-18 done. `server/lib/crypto.js` has `encrypt(text)` and `decrypt(payload)` using AES-256-GCM with `TOKEN_KEY` (64 hex characters, checked on every call). The output is `iv:tag:data` in hex, with a fresh random iv each time. `node scripts/check-crypto.js` (needs no `.env`) checks: round trip, different output each time, token not visible, wrong key rejected, changed data rejected, bad key length rejected. All passed.
- 2026-11-20: CP-17 done. `index.js` now sets up `express-session` with `connect-mongo` (needs `SESSION_SECRET` in `.env`), `requireAuth` guards everything under `/api` except `/api/health`, and `GET /api/me` is in `routes/account.js`. On the client, `Shell` calls the real `getSignedInUser()` and goes to the landing page on a 401; if the server is not running the page stays as it is. Checked with stand-ins for the database: signed out gives 401 on every `/api` route, a signed-in session gets the shape in `docs/05-api.md`, a deleted user gives 401, a database failure gives a generic 500 with no error text; and the Shell goes to the landing page on 401, shows the name and "Not synced yet", and survives a server error. Then checked by running both servers against Atlas: `/api/health` gives `{"ok":true}`, `/api/me` gives `{"error":"Not signed in"}`, and `/dashboard` in the browser goes to the landing page. The session itself is only written once someone signs in (CP-19). Pages other than `Shell` still use the mock `getMe` until CP-20, and the Sync preview still works. The "Synced X ago" text uses the fixed mock date until the real API replaces `today()`.
- 2026-11-20: CP-16 done. User, Opportunity, Cv and SenderRule are in `server/models/` with the fields of this document and the unique indexes (`userId` + `gmailId`, `userId` on Cv, `userId` + `fromDomain`, `googleId`). The two lists they share (categories, statuses) are in `server/lib/constants.js`. Checked without a database: all four indexes are declared unique, defaults, required fields, and the enum checks for category and status. Then run against Atlas with `node --env-file=.env scripts/check-models.js`: one of each saved, and a second copy of each was rejected by the database (`userId` + `gmailId`, Cv `userId`, `userId` + `fromDomain`, `googleId`). The script removes its test documents.
- 2026-11-20: CP-15 handoff verified on the second local checkout. The server connected to Atlas using the private local configuration and GET /api/health returned {"ok":true}. Missing and invalid MongoDB settings both exited with safe messages. Startup no longer logs the database exception. Next: CP-16 (Models), including a test that rejects a duplicate userId and gmailId.
- 2026-11-20: CP-15 done. `server/` has `index.js` (Express with `GET /api/health`, then connects to MongoDB and listens on `PORT`, default 3000), `package.json` (`npm run dev` uses `node --watch --env-file=.env`, `npm start` for production) and `.env.example` with all the variable names. Only `express` and `mongoose` are installed; the other server libraries are added in the checkpoint that first uses them. Checked: with no `MONGODB_URI` it stops with a clear message, with an unreachable database it stops with the reason, and with the connection step stubbed the server listens and `/api/health` answers `{"ok":true}`. Run against Atlas by one of us: it printed "connected to MongoDB" and the CP-03 box is ticked. Each person still has to check their own copy: copy `.env.example` to `.env`, paste `MONGODB_URI`, run `npm install` then `npm run dev` in `server/`, and expect "connected to MongoDB". The Atlas cluster, database user and open network access (CP-03) are set up. Next: CP-16 (Models).
- 2026-11-19: CP-02 done. A Google Cloud project exists with the Gmail API enabled and the consent screen set to External in Testing mode. Four test users are added. The only scope is `gmail.readonly`. The OAuth client is a Web application with the redirect URI `http://localhost:5173/auth/google/callback`. The client ID and secret are not in the repo: whoever created them passes them privately, and each person puts them in their own `.env` (names are in `.env.example` from CP-15). The first secret was replaced with a new one and the old one was deleted. CP-03 (Atlas) is set up (cluster, database user, access from all addresses) but not ticked yet: the connection is first tested when the server starts in CP-15. Next: CP-15 once CP-03 is confirmed.
- 2026-11-18: CP-14 done for the mock port. Compared all nine pages with the prototype at 390px and 1200px using the local browser preview. The agreed Profile interests box remains omitted; Sync labels its sample data and uses the sample count rather than the prototype's fabricated inbox count. No other layout differences were observed in the checked views. Replaced the dynamic inline chart width with an SVG width attribute and appended CSS; the original stylesheet prefix and five fonts match the prototype. Browser checks covered dashboard empty search, missing opportunity, tracker move and restore, skill add and remove, detail toast, settings dialog cancel, and the CP-13 mock flow and deletion toast. Mock API checks covered list, missing item, empty month, tracker and skills; the build and `git diff --check` passed. Error injection, real Gmail/Atlas, and real account deletion were not tested. A local prototype Vite cache was generated and remains untracked. Next: verify CP-01–CP-03, then CP-15.
- 2026-11-18: CP-13 done. The mock Landing → Connect → Sync → Dashboard flow and the `?deleted=1` toast were observed in the browser; a cancelled sign-in message was also checked. Compared Landing, Connect and Sync with their prototypes at 390px and 1200px. Sync identifies the data as a preview and uses the sample list count rather than the prototype's fabricated inbox count; real Gmail progress belongs to CP-24. `npm run build` and `git diff --check` passed. The timer cleanup is present in code but leaving Sync before the redirect was not successfully exercised. Next: CP-14, including the remaining pages' desktop/phone comparisons.
- 2026-11-18: CP-13 verification update. The mock Landing → Connect → Sync → Dashboard flow reached a populated Dashboard in the browser, and opening `/?deleted=1` displayed the confirmation toast. Desktop and phone comparisons against the prototype have not been completed. The dynamic inline bar width in `Bars.jsx` was replaced by an SVG width attribute and appended CSS; the build, proportions and empty-chart checks passed, and the Where you stand chart was compared against the prototype at 390px. Both checkpoints remain open; check the three CP-13 pages at both widths before ticking CP-13, then compare the remaining pages for CP-14.
- 2026-11-18: CP-13 implementation ready; verification pending. Landing now includes the prototype's sections, sample rows and skill bars, and a toast for `?deleted=1`. Connect links to the mock Sync page and shows a plain cancelled-sign-in message. Sync loads the sample account and opportunity count, clearly says no Gmail messages are being read, and links or automatically moves to Dashboard after 4.2 seconds; its timer is cleared when leaving. Static inline styles became six classes appended to the original CSS. Passed the production build, server-rendered content/link/loading/cancellation checks, original-CSS preservation and `git diff --check`. Computer Use stopped browser verification because it could not verify that the current browser URL was allowed. Before ticking CP-13, check Landing → Connect → Sync → Dashboard, leaving Sync before its timer finishes, Settings → confirm → the deleted toast, and all three pages against the prototype at desktop and phone widths. CP-14 and real Google/Gmail/backend work remain open. No new dependencies or API changes.
- 2026-11-18: CP-12 done. Settings shows the connected account (from `getMe()`), what we keep and never keep, and Delete everything. The dialog opens on the button, Cancel closes it with the toast "Nothing was deleted", and Delete calls `deleteAccount()` then goes to `/?deleted=1` (the Landing page, CP-13, should show the "everything was deleted" note for that). Checked against `settings.html` in a simulated browser: open, cancel, open again all identical, and confirm lands on the landing route. Next: CP-13 (Landing, Connect and Sync).
- 2026-11-18: CP-11 done. Profile shows the CV file name and upload date, a Replace CV control (PDF only, mock re-reads the CV and gives its skills back), removable skill tags and an add-a-skill form that ignores empty or duplicate entries. The "What you are looking for" box is left out, as decided. Checked against `profile.html` (with that box removed from the prototype side) over remove, add, duplicate add and upload: identical markup and toast text at every step. Next: CP-12 (Settings).
- 2026-11-18: CP-10 done. Where you stand has the month buttons, the coverage line, the top 10 skill bars, the legend and the top 4 gaps with a learning link or the "projects and societies" line. It asks `getStand(month)` each time a month is chosen. Checked against `stand.html` across all 7 buttons: identical at every step. The legend colours moved from inline styles to `.legend i.have` and `.legend i.miss`. Next: CP-11 (Profile).
- 2026-11-18: CP-09 done. Tracker has the four columns with counts; changing the select moves the item (or removes it) and shows the same toasts as the prototype. Checked against `tracker.html` over 4 moves and a removal: identical. Next: CP-10 (Where you stand).
- 2026-11-18: CP-08 done. Detail shows the title, organisation, both buttons with their toasts, the snippet, skills split into on-CV and not-yet, the facts box, and the status and type controls. `STATUS_LABELS` was added to `constants.js`, and small helper classes (`.flush`, `.narrow`, `.cvbox`, `.addform`, `.actions`, `.note`, `.full`, `.next`) were added at the end of `style.css` in place of the prototype's inline styles. Checked against `detail.html` for three opportunities (with a deadline, without one, and with a type change) plus status changes: identical. A missing id shows a plain "could not find" line. Next: CP-09 (Tracker).
- 2026-11-18: CP-07 done. The Dashboard page has the seven tabs with counts, search, sort, the closing-soon line, the deadlines chart and the empty message, with all filtering done in the browser on the list loaded once. It also shows "Loading…" and a plain error line, which the prototype did not have. Checked by loading the prototype's `dashboard.html` and the React page side by side in a simulated browser and running the same 16 steps on both (each tab, a search, a search with no results, newest first, For you with newest first): the page HTML was identical at every step. The search box width moved from an inline style to `#q` at the end of `style.css`. Not yet seen in a real browser. If there is no CV yet, For you is empty, which is the intended behaviour. Next: CP-08 (Detail page).
- 2026-11-18: CP-06 done. `OppRow` (props `opp` and `mySkills`), `Bars` (rows of `{ label, value, mine }`) and a small `Due` component for the "4 days left" text, which the Detail page will reuse. `daysLeft` and `fmt` are now in `dates.js`, and `CATEGORY_LABELS` in `constants.js`. Checked by rendering all 24 mock opportunities with the prototype's own `row()` and the React `OppRow` and comparing the HTML: identical except the `data-discover` attribute React Router adds to links. `Bars` matched the prototype's `bars()` too. The Dashboard page now shows 5 rows and a sample bar so the pieces can be seen in the browser; CP-07 replaces that. Not yet seen in a real browser. After `npm install` on Windows the `node_modules` in the shared folder no longer works on the Linux side, so run builds and checks on your own machine. Next: CP-07 (Dashboard).
- 2026-11-17: CP-05 done. `Shell` (sidebar, name, "Synced X ago", Refresh), `Toast` (call `toast('text')` from `toast.js`) and a mock `api.js` with the shapes of `docs/05-api.md` (state is in memory, so it resets on reload). `mock-data.js` is the prototype's data as an ES module. All six app pages are wrapped in `Shell` with a placeholder heading. Checked in a simulated browser (jsdom): the sidebar and active link render, the name and sync time load, Refresh shows the toast and it hides after 2.4 s. Not yet looked at in a real browser. `GET /api/stand` gained an `emails` field, since the page says how many emails the counts come from. `daysLeft` and `fmt` are not written yet; add them to `dates.js` in CP-06. Next: CP-06 (OppRow and Bars).
- 2026-11-17: CP-04 done. `client/` builds, and all 9 routes render their placeholder heading (checked by rendering each route from Node; not yet opened in a browser, so run `npm run dev` in `client/` and glance at them). Fonts live in `client/src/fonts/` so `style.css` stays byte-for-byte identical to the prototype's. `client/src/components/` is empty on purpose. Next: CP-05 (Shell, Toast, mock `api.js`).
- 2026-11-17: Before CP-01. Docs, code standards, tracker and repo files are in place. Start at CP-01.

## Decisions made during the build

Add a line here when a choice is made while building, and a full entry in [08-decisions.md](08-decisions.md) if it changes the plan.

## Notes

Workarounds, patterns and anything that differs from the other docs.
