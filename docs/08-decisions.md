# Decisions

Choices already made, with the reason for each. Add new ones at the bottom with the date. If a decision is reversed, leave the old entry and add a new one that says so.

## Product

**Read-only Gmail access.** The app only needs to read. Asking for less makes students more willing to try it and limits the damage if something goes wrong.

**Store fields and a snippet, never full emails.** Everything the app shows can come from the extracted fields. Keeping less data means less to protect and less to delete.

**Rules before models for sorting.** Keyword and sender rules are free, fast and easy to explain. A small free model is only tried if rules miss the 75% target.

**Location detection dropped.** Opportunity emails state locations inconsistently, and it was not needed for any core feature.

**An access page before Google sign-in.** Students see what the app reads and what it never does before they reach Google's screen.

## Interface

**Coastal Vibes palette.** Picked from coolors.co for a calm, trustworthy feel. Blue carries the interface; the warm accent is kept for close deadlines so it stays meaningful.

**Rows, not cards.** An inbox-style list is faster to scan and fits more on screen. Students already know how to read it.

**Fraunces for the wordmark only.** It gives the name some character without making the app feel decorative. Everything else uses IBM Plex.

**Closing soon as a line, not a panel.** It sits at the top of the dashboard, so it needs no extra space or extra cards.

**One deadline chart.** The by-type chart was dropped because it repeated what the type tabs already show.

## Technical

**MERN stack.** One language across the frontend and backend, so both of us can work on either side. Text processing in JavaScript is good enough for rules, which is where sorting starts.

**Express serves the built React app.** Pages and API share one address, so session cookies work without cross-site setup.

**Render free web service.** It runs a normal server that stays up during a long first sync. The trade-off is a wake-up delay of about a minute after 15 idle minutes.

**MongoDB Atlas free tier.** Free with no card needed, and it fits the Mongoose models.

**Zero cost.** Free tiers only and no paid APIs, so the app can run as long as we need it without a bill.

**Google Testing mode.** Verification for Gmail scopes takes a security review we do not need for up to 100 users. The cost is an "unverified app" screen and a weekly re-sign-in.

**Plain JavaScript, no TypeScript (2026-11-17).** Fewer files and less syntax, and everything in the code can be explained line by line. Standards are in [09-code-standards.md](09-code-standards.md).

**Progress tracker kept in the repo (2026-11-17).** One file shows what is done and what is next, so either of us can pick up work without asking. It is updated in the same commit as the work.

**Checkpoints, not owners (2026-11-17).** The build is cut into checkpoints that one person can finish in one sitting. Either of us takes the next one, logs it in the tracker, and the other continues from there. This keeps the work even and means both of us have touched, and can explain, every part. See [11-workflow.md](11-workflow.md).

**Load the list once and filter in the browser (2026-11-17).** The prototype does this, so tab counts, For you and the deadline chart come from one list. A student has a few hundred opportunities at most. The server query parameters stay optional.

**No stored `archived` flag (2026-11-17).** An opportunity is open until its deadline passes, which can be worked out from `deadline`.

**Sync progress by polling (2026-11-17).** The sync runs in one request while the Sync page reads `GET /api/sync/status` every 2 seconds. It shows real steps without a second server process.

**Local sign-in goes through the Vite port (2026-11-17).** The redirect URI is `http://localhost:5173/auth/google/callback`, so the browser stays on one address and lands on the React app after sign-in.

**Profile "What you are looking for" box left out for now (2026-11-17).** Nothing in the data model or the matching uses it, and a control that does nothing is worse than none. It can come back if it gets a real effect.

**Inline styles become classes (2026-11-17).** The prototype's inline styles are replaced by small classes at the end of `style.css`. The look is unchanged.

## Sorting (2026-11-23)

Details and evidence are in [12-sorting-plan.md](12-sorting-plan.md). These replace "Rules before models for sorting" above, which stays as the earlier decision.

**Layered sorter (2026-11-23).** Sender rules, then keyword rules, then a small trained model, then a "Maybe" bucket for low confidence. Rules stay first because they are exact and free; the model only handles what rules miss. The model is kept only if it beats rules alone on the test set.

**Static embeddings with logistic regression for the model layer (2026-11-23).** It fits Render's free 512 MB and 0.1 CPU, keeps mail on our server, works with a few hundred labels, and in a public benchmark came within about a point of a fully trained MiniLM. TF-IDF with logistic regression is the baseline and the fallback.

**Train offline, serve in Node (2026-11-23).** Training and comparison run in Colab (Python). The server runs only a lookup, an average, a matrix multiply and a threshold from files in `server/model/`. No second service.

**Model files are committed, not downloaded at start (2026-11-23).** Render's free disk is wiped when the service sleeps or restarts, so a download would repeat on every wake-up.

**Data first, with two decision points (2026-11-23).** We export and look at our own mail, label at least 200 emails and lock a test set before comparing methods. A teacher language model and synthetic emails are only considered after that.

**Score with macro-F1 and recall per type, not plain accuracy (2026-11-23).** Most mail is "other", so always answering "other" would look accurate. Targets: macro-F1 at least 0.75 and recall at least 0.70 per opportunity type on a locked test set of at least 100 emails. This replaces the earlier "at least 75% correct".

**No hosted AI services for email text (2026-11-23).** It sends users' mail to a third party, conflicts with Google's rules for Gmail data, and free tiers have tight limits.

**No pooling users' mail into one shared model (2026-11-23).** Training uses our own labelled inboxes. Learning from a user's corrections stays per user, as sender rules.

**"Maybe" is a flag, not a category (2026-11-23).** Low-confidence emails get `needsReview: true` and keep their best-guess type. A correction becomes a sender rule and a labelled example.

**Headers first, full text only for opportunities (2026-11-23).** Gmail charges less for a metadata fetch than a full one, so pass 1 reads headers and snippet and pass 2 reads the text of opportunities only, extracts the fields and discards the text.

**Resuming a sync relies on skipping stored emails (2026-11-23).** Re-running a sync picks up where it stopped. We add error handling per message instead of page tokens and heartbeats.

**Deferred (2026-11-23).** History-ID incremental sync, SetFit, a teacher language model, synthetic emails, and preferences and ranking. Each can be revisited after the first comparison.

**Labelling by a local page, not a spreadsheet (2026-11-23).** A click, key or drag per email takes seconds, against minutes in a spreadsheet, and it resumes where we stopped. It is a one-off tool for one computer: it binds to 127.0.0.1, refuses to run in production, and keeps mail and labels only in `local/`. It adds no route to the app and nothing to the database.

**Label mail our search misses too (2026-11-23).** The labelling pull reads all mail from the last 90 days, not only the keyword matches, because the search query is itself a filter and could be losing real opportunities. It keeps every match and 100 random others, so we can measure that loss.

**Decision point A: go with the labelled set as it is (2026-11-24).** 425 emails from two inboxes, 296 for training and 129 locked as the test set (job 55, internship 35, event 72, scholarship 14, other 249). No further collecting before the comparison.

**Types with too few examples use keyword rules only (2026-11-24).** Scholarship has 14 labelled emails and 5 test rows, too few to train or score a model on. In our mail the word is almost always in the subject, so keyword rules cover it. The report shows scholarship as too few test rows to measure.

**Incomplete email text is a known problem (2026-11-24).** Some emails are fetched with only their first lines and not the body. It is logged as CP-26b and must be fixed before the comparison, because the sorter and the extraction both need the real text.

**Longer text for labelling and the comparison, short snippet in the database (2026-12-01).** The labelling copy in `local/` keeps the first 1500 characters of each email, because 200 characters were too little to judge or train on. The database still stores a snippet of 200 characters and never the full email.
