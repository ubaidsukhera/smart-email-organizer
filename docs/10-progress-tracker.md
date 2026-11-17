# Progress tracker

Update this file in every commit that finishes something. Anyone opening the repo should see what is done, what is in progress and what comes next without asking. Phases match [06-roadmap.md](06-roadmap.md); each line is a task that can be checked on its own.

## Current status

**Phase:** 0, setup
**Last completed:** docs, code standards, progress tracker and `.gitignore`
**Next:** Google Cloud and Atlas setup (phase 0), then the React port (phase 1) and the server skeleton (phase 2) side by side

## Progress

### Before phase 0

- [x] Frontend prototype (9 pages)
- [x] Project docs
- [x] Code standards and progress tracker
- [x] `.gitignore`

### Phase 0: setup

- [ ] Google Cloud project, Gmail API enabled, OAuth consent screen in Testing mode, test users added
- [ ] MongoDB Atlas free cluster and database user
- [ ] Both of us can reach Atlas and see the OAuth client

### Phase 1: React port on mock data

- [ ] `client/` created with Vite and React Router; `style.css` and fonts copied unchanged
- [ ] Shell, OppRow, Bars, Toast
- [ ] Dashboard
- [ ] Detail
- [ ] Tracker
- [ ] Where you stand
- [ ] Profile
- [ ] Settings
- [ ] Landing, Connect, Sync
- [ ] Every page checked side by side with the prototype, at desktop and phone width

### Phase 2: server skeleton and models

- [ ] `server/` with Express and Mongoose connected
- [ ] User, Opportunity, Cv and SenderRule models
- [ ] Sessions with `connect-mongo`
- [ ] Vite proxy for `/api` and `/auth`
- [ ] `GET /api/me` returns 401 when signed out and the client handles it

### Phase 3: Google sign-in (FR-1)

- [ ] `/auth/google` and callback
- [ ] Refresh token encryption
- [ ] Logout and real `GET /api/me`

### Phase 4: fetch and store mail (FR-2)

- [ ] `POST /api/sync` with batched fetches and no duplicates
- [ ] Sync and Dashboard pages on the real API
- [ ] Second sync adds nothing new

### Phase 5: sorting (FR-3)

- [ ] 100 emails labelled by hand in `local/`
- [ ] Keyword and sender rules in `sort.js`
- [ ] Scoring script at 75% or better

### Phase 6: extraction (FR-4)

- [ ] Deadline, organisation, apply link and skills
- [ ] Detail page on the real API
- [ ] Deadlines right in 60% or more of labelled emails that state one

### Phase 7: Where you stand and CV (FR-6, FR-9, FR-10, FR-11)

- [ ] `GET /api/stand` with monthly counts
- [ ] CV upload and skill editing
- [ ] Coverage, gaps and resources
- [ ] Best-match sort
- [ ] Counts match a hand count on 20 emails

### Phase 8: tracker, corrections and delete (FR-5, FR-7, FR-8, FR-12)

- [ ] Search, filter, sort and closing soon working together
- [ ] Status changes with toasts
- [ ] Type correction saves a sender rule
- [ ] Delete everything and revoke the Google token

### Phase 9: deploy and trial

- [ ] Deployed on Render with environment variables set
- [ ] Render callback URL added in Google Cloud
- [ ] Trial with a few test users

## Decisions made during the build

Add a line here when a choice is made while building, and a full entry in [08-decisions.md](08-decisions.md) if it changes the plan.

## Notes

Workarounds, patterns and anything that differs from the other docs.
