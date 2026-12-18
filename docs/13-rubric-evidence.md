# Opportune: evidence against the project rubrics

Status date: 2026-12-14. This file is the working evidence for the report and the presentation. Every number below was produced by running the code, not estimated.

## 1. Where we stand, criterion by criterion

| Rubric part | Marks | Status | What is missing |
|---|---|---|---|
| A. Review and refine the idea | 3 | Done. `02-features.md` lists FR-1 to FR-12 and the changes made after testing the prototype. | Put the "what changed and why" list in the report. |
| B. Front end | 9 | Done. 9 pages, semantic HTML, one external stylesheet, labels, aria, focus styles, 3 breakpoints. | Screenshots (desktop and mobile) for the report. Check a tablet width. |
| C. Dynamic features | 10 | Done. Sign-in, Gmail sync, sorting, extraction, filters, tracker, CV upload, delete everything. All backed by MongoDB. | Schema diagram and 3 request/response examples in the report (section 5). |
| D. Version control | 3 | Works, but history is uneven. | Tag `v1.0`. Contribution table must match `git shortlog` (section 7). |
| E. Report | 5 | Not started. | 4 to 6 page PDF. Outline in section 9. |
| Deployment | 4 | Live on Render with Atlas. | Render still builds from Ubaid's branch. Switch it to `main`. |
| Architecture and protocols | 6 | Documented in `04-architecture.md`. | Diagram and request lifecycle (section 4). |
| Security | 5 | Implemented and now tested. | Present threats and measures (section 6). |
| Performance and accessibility | 4 | Static audit done. | Lighthouse run on the live site (section 8). |
| Testing | 5 | 70 automated tests pass. | Put the results table in the report. |
| Demo and Q&A | 6 | Not rehearsed. | Every member must be able to explain front end and server. |

## 2. Automated tests (actual results)

Run from `server/` with `npm test`. Result on 2026-12-14: **70 tests, 70 passed, 0 failed**.

The tests run the real Express routes and validation code. MongoDB is replaced by a small in-memory stand-in (`test/helpers.js`) and Google's token-revoke call is stubbed, so no account, network or database is needed. They do not test Gmail itself or the real Atlas database; those were checked by hand on the live site (section 3).

| Area | What is checked |
|---|---|
| Signed-out access | Health check is public. Seven protected endpoints return 401. No-store and no-referrer headers. Sign-in asks for `gmail.readonly` only and sends a `state` value. Wrong state and cancelled consent redirect with a clear error. |
| Opportunities | A user sees only their own items. Passed deadlines are hidden. Status change is saved. Unknown status or type gives 400. Bad or missing id gives 404. Another user's item gives 404. Cross-site request gives 403. Broken JSON gives 400. Correcting a type saves a sender rule only when the sender's other mail agrees. |
| Where you stand | Skill counts, coverage, gaps with a free resource, "other" mail ignored, no CV means no coverage, six bad month values give 400. |
| CV | A real PDF is read and skills found. Non-PDF, over 2 MB and damaged PDFs are refused. Skill edits are trimmed and de-duplicated. Four invalid inputs give 400. No CV gives 404. |
| Sync | Expired Google sign-in gives 401 with `Google sign-in expired`. Status counts reported. |
| Delete everything | Own data, CV, rules and session removed; another user's data untouched. Google revoke failure gives 502 but data is still deleted. Cross-site delete refused. Profile endpoint. |
| Unknown route | JSON 404. |
| Sorting | Sender rule wins. Scholarship by keyword. Internship and job by model. Bill is not an opportunity. |
| Extraction | Day-first dates, written dates, past dates ignored, no date, event fallback, organisation, apply link rules, mailto links ignored. |
| Skills and CV logic | Skills found. "excel in" and "react to" are not skills. CV skill normalising. |
| Privacy | Stored snippet at most 200 characters. Forwarded mail split. |
| Token encryption | Round trip. Different ciphertext each time. Tampering detected. Bad key fails loudly. |

One test failed on the first run. The cause was my stand-in, which created a CV when none existed; the real code returns 404 and the test now confirms it. No application bug was found by the suite.

Bugs found earlier by hand testing and fixed (use these in the report's testing section): Gmail returned 403 when the permission box was unticked on Google's screen, day-first dates read as month-first, apply link opened the sender's homepage, and MongoDB Atlas lookup failed on a network that blocked SRV DNS (fixed with a `DNS_SERVERS` setting).

## 3. Manual checks that automated tests cannot cover

| Check | Result |
|---|---|
| Live health endpoint `/api/health` | 200 `{"ok":true}` (checked 2026-12-14) |
| Sign-in with a test user on the live site | Works |
| All 9 pages on a real phone | Confirmed by a tester (CP-45) |
| Delete everything on the live site, with before and after counts from `scripts/checkaccount.js` | Run once by whoever owns Atlas (CP-40/41); record the counts in the report |

## 4. Architecture and request lifecycle

```
Browser (React, Vite)
   |  HTTPS, JSON, session cookie
   v
Express server on Render
   |-- Google OAuth 2.0 (sign-in, gmail.readonly) -----> accounts.google.com
   |-- Gmail API (read only, last 2 weeks) -------------> gmail.googleapis.com
   |-- sorter (rules + embedding + logistic regression), extractor (chrono-node)
   v
MongoDB Atlas (users, opportunities, cvs, senderrules, sessions)
```

Lifecycle of a request, for example marking an item as applied:

1. The browser sends `PATCH /api/opportunities/:id` with a JSON body and the session cookie.
2. Headers middleware adds `Cache-Control: no-store` and `Referrer-Policy: no-referrer`.
3. `express-session` loads the session from MongoDB. `requireAuth` returns 401 if there is no user.
4. `express.json()` parses the body (400 on broken JSON). The route checks the origin (403 if cross-site), validates the id and status (404 and 400), then updates with the filter `{_id, userId}`.
5. The updated item returns as JSON. The React page updates its list.

Protocols: HTTPS (Render terminates TLS), REST over JSON, OAuth 2.0 authorisation code flow with a `state` check, cookie sessions.

## 5. Example exchanges (for the report)

1. `GET /api/health` returns 200 `{"ok":true}` (live).
2. `GET /api/opportunities` with no session returns 401 `{"error":"Not signed in"}` (tested).
3. `PATCH /api/opportunities/:id` with `{"status":"hired"}` returns 400 `{"error":"Unknown status"}`; with `{"status":"applied"}` returns 200 and the updated item (tested).
4. `PUT /api/cv/skills` with `{"skills":[" python ","PYTHON","Rust"]}` returns 200 `{"skills":["Python","Rust"],...}` (tested).
5. `DELETE /api/account` from another site returns 403 and deletes nothing (tested).

Database collections: `users` (Google id, email, name, encrypted refresh token, sync state), `opportunities` (userId, subject, from, category, source, confidence, needsReview, deadline, organisation, apply link, how to apply, skills, status, 200-character snippet), `cvs` (userId, file name, skills), `senderrules` (userId, address, category). The CV file itself is not stored, only the skills.

## 6. Security: threats and measures

| Threat | Measure | Evidence |
|---|---|---|
| Someone reads another user's data | Every query filters by `userId` | Tests: lists, edits, delete leave other users untouched |
| Session theft by script or cross-site use | Cookie is `httpOnly`, `sameSite=lax`, `secure` in production, 7 days | `index.js` |
| Cross-site request forgery | Writes refused when `Sec-Fetch-Site` or `Origin` is another site | Tests: 403 on patch and delete |
| Database leak exposes Gmail access | Refresh token encrypted with AES-256-GCM, tamper detected | Four crypto tests |
| Forged sign-in callback | `state` value checked | Test |
| Mailbox damage | Read-only Gmail scope only | Test checks scopes |
| Bad input | Server-side validation with 400/404 and plain messages | Many tests |
| Large or fake uploads | PDF only, header checked, 2 MB cap | Three tests |
| Secrets in the repository | `.env` and `local/` git-ignored; Render holds secrets | `render.yaml` uses placeholders |
| Data left behind | Delete everything removes data and revokes Google access | Tests |
| Privacy in logs | Only error name and code logged, never email text | Code review |

Not covered: rate limiting and a content-security-policy header. Say so honestly if asked; both are listed under future work.

## 7. Version control and contribution

`git shortlog` on 2026-12-14 (all branches, no merges): Haqiq Azeem Khan 17 plus 1 under `haqiqak`, ubaidsukhera 7. Ubaid's commits are larger (deployment, sorter, CV, delete, expired sign-in) but the count is uneven. Rubric D and the Q&A adjust marks by contribution, so before submission:

- Make sure the contribution table in the report states who built what, honestly, and matches the history.
- Both members must have commits touching both `client/` and `server/`. Check with `git log --author=<name> --stat -- client server`.
- Use the remaining time for real work from each of you on `main` (for example the items in section 10), not for padding commits.

## 8. Performance and accessibility

Static audit: semantic landmarks, one `h1` per page, labels and aria on every control, visible focus, dialog with `role=dialog`, no images (so no alt text needed), contrast colours chosen for text (peach-text `#A53F22` on light background). Responsiveness is handled with three media queries and was checked at 360 and 390 px and on a real phone.

Lighthouse has not been run yet. It needs a browser: open the live site in Chrome, press F12, choose Lighthouse, tick Performance, Accessibility, Best practices and SEO, run Mobile then Desktop, and save the screenshots. Render's free plan sleeps, so run it twice and keep the second result. Pick at least two fixes from the report (for example a `<meta name="description">`, and `preconnect` or font handling), redeploy, and run again for before and after.

## 9. Report outline (4 to 6 pages, PDF)

1. Idea recap and what changed after review (FR list, prototype feedback).
2. Technology and libraries with citations: React, Vite, Express, Mongoose, MongoDB Atlas, express-session, connect-mongo, googleapis, chrono-node, multer, pdf-parse, the static embedding model (licence noted), Render.
3. Front end: screenshots, desktop and mobile, with the accessibility choices.
4. Dynamic features and database schema (section 5).
5. Version control: branches, pull requests, contribution table.
6. Testing summary (section 2) and lessons learned.

## 10. What is left, in order

1. Run the tests on your machine, then commit them (commands in the chat message).
2. Tag `v1.0` and switch Render to `main` (Ubaid).
3. Lighthouse run and at least two improvements with before and after.
4. Screenshots, desktop and phone, for the report.
5. Write the 4 to 6 page report from sections 1 to 9 and a 10 to 12 minute talk where each member covers a front-end and a server part.
6. Rehearse Q&A: each member should be able to trace one request from React to MongoDB.
7. Optional, after the above: Content-Security-Policy and rate limiting, more tests on sync with a stubbed Gmail.
