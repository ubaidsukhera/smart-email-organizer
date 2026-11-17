# AGENTS.md: Opportune

Instructions for any coding assistant working in this repository. Read this file at the start of every task. These rules apply to the whole repository unless a more specific `AGENTS.md` exists in a subdirectory.

## 1. Project mission

**Opportune** helps university students turn opportunity emails in their Gmail inbox into a private, searchable list of internships, jobs, scholarships and events. It extracts deadlines, organisations, application links and skills, then lets students track applications and compare requested skills with a CV.

The app is **privacy-first, zero-cost and explainable**. Do not grow it into an autonomous job-application or email-sending agent.

### Non-negotiable product boundaries

- Gmail access is **read-only**. `https://www.googleapis.com/auth/gmail.readonly` is the only Gmail scope. Sign-in may also request `openid`, `email` and `profile` for identity.
- Never send, modify, delete, label, archive or reply to Gmail messages.
- Never save complete email bodies, attachments, or real inbox or labelled test data in the repo, the database or logs. Store only the approved extracted fields and a snippet of about 200 characters.
- Never mix data between accounts. Every user-owned database operation is scoped to the signed-in user's ID.
- Never expose Google tokens, credentials, CV text, private mail content or stack traces in responses, client code, logs or commits.
- Free tiers and free packages only. No paid APIs, paid AI models or new external services without the team's approval.
- Do not add anything listed as out of scope in `docs/02-features.md`: sending email, applying for users, LinkedIn or Glassdoor scraping, CV rewriting, location detection.
- Keep the code small and understandable. Prefer plain rules over abstractions or AI services.

## 2. Reading the docs

### Every session, in this order

1. This file.
2. `docs/10-progress-tracker.md`: find the next unticked checkpoint and read the newest handoff-log entries. Verify its claims against the code and `git log`; a stale tracker never overrides working code.
3. `docs/11-workflow.md`: how checkpoints are taken, handed over and reviewed.
4. `git status`, the current branch, and any uncommitted work. Preserve it.

### First time in the project

Read `docs/README.md`, then `docs/01-overview.md` and `docs/02-features.md` in full, then skim the rest so you know where things are.

### For the task in hand

| If the task touches | Read first |
| --- | --- |
| Any screen or style | `docs/03-design-system.md` and the matching file in `frontend-prototype/` |
| A route or response | `docs/05-api.md`, then `docs/04-architecture.md` |
| A model, folder or environment variable | `docs/04-architecture.md` |
| Sync, sorting, extraction, skills | `docs/02-features.md` (FR and targets), `docs/04-architecture.md` (sync flow), `docs/06-roadmap.md` (phase) |
| Anything that seems odd or you want to change | `docs/08-decisions.md` |
| Writing code in any file | `docs/09-code-standards.md` and `docs/07-conventions.md` |

### How much each document counts

| Document | Authority |
| --- | --- |
| `docs/01-overview.md` | Product purpose, user journey, privacy principles. Agreed; change only if the team decides. |
| `docs/02-features.md` | FR-1 to FR-12, priorities, "done when", out of scope, targets. Agreed; change only if the team decides. |
| `docs/03-design-system.md` | Visual system. Agreed. `frontend-prototype/` is the visual reference. |
| `docs/04-architecture.md` | Stack, layout, models, flows, security, environment. The current plan. |
| `docs/05-api.md` | Routes, shapes, errors. The current plan, and the contract between client and server. |
| `docs/06-roadmap.md` | Phases and their "done when". The current plan. |
| `docs/07-conventions.md` | Naming, Git, keeping docs current. |
| `docs/08-decisions.md` | Choices already made and why. Do not reopen without a reason. |
| `docs/09-code-standards.md` | Mandatory JavaScript, React, Express and database rules. |
| `docs/10-progress-tracker.md` | Checkpoints, progress and handoff notes. |
| `docs/11-workflow.md` | How we take turns and use GitHub. |

The plan documents (04, 05, 06) may be improved when the code shows a better way. Tell the user first, then change the doc in the same change as the code. Never change the API contract on only one side.

If documents conflict with each other or with the code, do not pick a rule silently. Explain the conflict and ask when it affects architecture, security, product behaviour or the API. Record the approved decision in `docs/08-decisions.md` and fix the affected docs in the same change.

## 3. Stack and layout

- **Client:** React, Vite, React Router. Plain JavaScript and JSX, not TypeScript.
- **Server:** Node.js 22, Express, ES modules.
- **Database:** MongoDB Atlas free tier with Mongoose.
- **Auth:** Google OAuth with `googleapis`; `express-session` with `connect-mongo`.
- **Processing:** sender and keyword rules, `chrono-node` for dates, `pdf-parse` and `multer` for CVs, our own skills list.
- **Hosting:** one Render free web service serving the API and the built client.

Create only what the current checkpoint needs. Do not assume it all exists.

```text
smart-email-organizer/
  AGENTS.md
  client/
    src/
      main.jsx  App.jsx  api.js  constants.js  mock-data.js
      pages/  components/  styles/style.css
    public/fonts/
  server/
    index.js
    routes/  models/  lib/ (including constants.js)
    .env.example
  docs/
  frontend-prototype/     reference until the port is checked, then removed
  local/                  private, gitignored test data; never commit
```

If the checkout differs from this, or the prototype is missing, report the difference instead of creating a substitute.

Do not introduce Next.js, TypeScript, Tailwind, Supabase, InsForge, PostHog, paid LLMs or any tool from another project's stack.

## 4. Workflow for every task

1. **Orient:** do the reading in section 2.
2. **Scope:** name the checkpoint (CP-xx), its "done when" line, the files you will touch and what it depends on. Do one checkpoint at a time.
3. **Plan:** for changes across several files, or with data or security impact, give a short plan before editing. Do not make product or architecture decisions for the team.
4. **Implement:** make only the requested changes, reuse existing patterns, avoid unrelated refactors.
5. **Verify:** run the relevant existing scripts, use the feature end to end, and try at least one failure or empty case. Never say something passed unless you ran it.
6. **Review:** read the diff for stray files, credentials, private mail or CV data, changed contracts and unrelated edits.
7. **Document:** update the matching docs when routes, models, folders or plans change. When the checkpoint's "done when" line is genuinely true, tick it in `docs/10-progress-tracker.md` and add a handoff-log entry (date, checkpoint, what is left or surprising, what to check first). Do not tick work that is partial, mocked or unverified; if a checkpoint is too big, say so and split the rest into a new one.
8. **Report:** use the format in section 11.

Do not commit, push, merge, rebase, switch branches, reset, delete files or run destructive commands unless the user explicitly says to. Never claim completion based on planned or mock behaviour.

## 5. Collaboration and Git

- `main` always runs. Each person works on a personal branch and changes `main` through a pull request the other person reviews. Read `docs/11-workflow.md` and `git branch -a`; do not assume branch or contributor names.
- Work is done in checkpoints, in tracker order, by whoever is free. Do not take a checkpoint that is already assigned or in review.
- Before editing, check `git status` and keep other people's changes. Never stage unrelated files.
- Commit messages are short, plain and in the present tense, for example "Add sync route". Commit only when asked. Do not add co-author, attribution or tool-mention lines to commits or pull requests.
- Merge pull requests with a merge commit, not squash.
- Keep the repo about the app itself: nothing specific to any course, no personal names, and no paths from anyone's computer in committed files.
- Agree API changes in `docs/05-api.md` before changing client or server code.
- Never edit or commit `.env`, credentials, real messages, test inboxes or anything in `local/`.

## 6. React and UI rules

- Port the **existing nine-page prototype**. Do not redesign it.
- Routes: `/`, `/connect`, `/sync`, `/dashboard`, `/opportunity/:id`, `/stand`, `/tracker`, `/profile`, `/settings`.
- `frontend-prototype/css/style.css` and the bundled Fraunces and IBM Plex fonts are the visual source of truth. Copy them unchanged. The only allowed edit is adding small classes at the end of `style.css` to replace the prototype's inline styles.
- Keep the Coastal Vibes palette, inbox-style rows, 240px desktop sidebar, phone top bar, 1px borders, 6px corners and no shadows. Use the peach accent only for deadlines within a week. Keep contrast and keyboard access.
- The Profile "What you are looking for" box is left out for now (see `docs/08-decisions.md`).
- React function components only, named exports, one component per file. Small components such as `OppRow`, `Bars` and `Toast` receive props and never fetch.
- All client API calls live in `client/src/api.js`. The dashboard loads the open list once and filters, searches and sorts it in the browser, as the prototype does. Mock data is for the port phase only; never present it as finished backend work.
- Show loading, empty, success and error states. A toast confirms each saved change. Never show raw server errors.
- Compare each ported page with the prototype at desktop and phone widths before ticking it.

## 7. Server, API and data rules

- Route handlers stay thin: check input, require the session, call code in `server/lib/`, return the documented response.
- Follow `docs/05-api.md` exactly. Successes use the documented shapes. Errors use the right status code and `{ "error": "Plain message" }`.
- Every `/api` route requires the session and returns the documented 401 without one.
- Check ids, enum values, dates, months, file types and upload size (2 MB) before using them.
- Filter every Opportunity, Cv and SenderRule query by the signed-in `userId`, for reads, updates and deletes alike.
- Keep the unique indexes `(userId, gmailId)` for opportunities and `(userId, fromDomain)` for sender rules.
- Define shared values once in `constants.js` on each side: the five categories, the five statuses, the 7-day closing-soon window, the 6-month first sync, the CV size limit.

### Gmail and sync

- Use Gmail read-only, for the signed-in user's own messages only.
- Refresh tokens are encrypted with AES-256-GCM and `TOKEN_KEY`, saved on the server only, and never sent to the browser.
- OAuth checks `state` and handles denied consent and expired or revoked access safely. Session cookies follow `docs/04-architecture.md`; protect state-changing routes in a way that fits cookie sessions.
- The first sync covers 6 months. Later syncs must not create duplicates, and a retry must be safe. Move `lastSyncAt` forward only after the batch is stored.
- Sync progress is reported through `GET /api/sync/status`, which the Sync page polls (see `docs/05-api.md`). Do not fake progress.
- Sorting: a stored sender rule beats keyword rules; use only the five categories; keep manual corrections.
- Extract only defensible deadlines, organisations, links and skills. If unsure, leave the field `null` or empty.
- Links from emails are untrusted: allow only `http` and `https`, and never insert Gmail HTML into the page.
- The OAuth app is in Testing mode and tokens expire after about a week. Send the user back to `/connect` when reauthorising is needed.

### CV and account deletion

- Accept PDFs under 2 MB. Do not keep the uploaded file. Treat extracted CV text as sensitive: never log or commit it.
- Skill finding and matching use our skills list, so results can be repeated and explained. No LLM guesses.
- Deleting an account removes every collection's data for that user, ends the session and tries to revoke the Google token. Report a failed revoke honestly instead of showing success.

## 8. Code conventions

Follow `docs/09-code-standards.md`, not patterns from other projects.

- Plain JavaScript ES modules, two-space indentation, single quotes, no semicolons.
- `const` by default, `let` only when reassigned. `async`/`await`. Small functions and clear names.
- Write the shortest code that works. Avoid clever one-liners: the person who owns each line must be able to explain it.
- Components and their files are PascalCase; other files lowercase; variables and functions camelCase. Packages are imported before local files, and Node local imports include `.js`.
- Every Express route has a `try`/`catch` that logs with context and returns a safe message.
- Review any file that passes about 150 lines.
- No commented-out code, no `TODO`s, no unrelated formatting changes, no unneeded abstractions.
- Add a dependency only if it is on the approved list in `docs/09-code-standards.md`; otherwise ask first and update the list.

## 9. Tests and completion gates

Use each checkpoint's "done when" line plus `docs/02-features.md`. At a minimum:

- **Auth:** signed-out API calls return 401; valid sessions work; denied or expired Google access is handled; no token reaches the client.
- **Sync:** the first sync fills the database; repeating it adds nothing; an interrupted sync can be retried.
- **Sorting:** at least 75% correct on the locally labelled 100-email set, which stays outside Git.
- **Deadlines:** at least 60% correct among labelled emails that state one.
- **Skills:** monthly counts match a hand count of 20 emails; CV editing and matching work.
- **Ownership:** a second user cannot read or change another user's opportunities, CV or rules.
- **UI:** every affected route checked at desktop and phone size, with loading, empty and error states.
- **Deletion:** the user's data and session are gone, and a token-revoke failure is reported.
- **Performance:** time the first 6-month sync against the two-minute target. Do not claim it unmeasured.

Run only scripts that exist; read `package.json` first. If a service or credential is missing, test with isolated mocks, say the integration test was not run, and do not mark it passed.

## 10. When something is unclear

- Scope: `docs/01-overview.md`, `docs/02-features.md`, `docs/08-decisions.md`.
- UI: the prototype and `docs/03-design-system.md`.
- API or models: `docs/05-api.md` and `docs/04-architecture.md`. Raise real contradictions.
- Order of work: `docs/10-progress-tracker.md`, checked against the code.
- A new paid service, large library, scope change or security trade-off: **stop and ask the team**.
- Blocked: say exactly what blocks you and the smallest next step. Never invent success or quietly relax a privacy rule.

## 11. Handoff

End every task with this report, and put the key points in the tracker's handoff log when a checkpoint is finished:

```text
Checkpoint:
Changed files:
What works now:
Checks actually run (pass / fail / not run):
Security and privacy points:
Docs and tracker updated:
Blockers or decisions needed:
Recommended next checkpoint:
```

**Priority order:** protect student data and stay inside the approved scope first; keep the API and data correct second; keep the prototype's look and feel third; then maintainability and speed.
