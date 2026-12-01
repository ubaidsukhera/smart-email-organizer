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

**Decision point B: static embeddings + logistic regression as the model layer (2026-12-01).** On the locked test set it reached macro-F1 0.80 (four types) with recall of at least 0.73 for internship, job and event, against 0.71 for keyword rules and 0.74 for TF-IDF, and it was the only method to meet the targets. Trained on one inbox it also carried over to the second (internship 13 of 13, job 16 of 24), where TF-IDF found 8%. It sits behind sender rules and keyword rules; scholarship stays by keyword rule; TF-IDF is dropped as the fallback and rules alone are the fallback if the embedding model cannot run in Node. Caveats: 11 internship and 5 scholarship test rows, and about one in five non-opportunity emails is wrongly shown as an opportunity, which the confidence threshold and the Maybe list have to handle.

**Our own tokenizer recipe, repeated in Node (2026-12-01).** The model is trained on a short, fixed recipe (lower case, accents removed, split into words and punctuation, WordPiece longest match, average of the piece vectors, length 1) written once in the export notebook and once in `server/lib/embed.js`. Because the model is trained on that recipe, Node and Python agree by construction; `npm run score` checks it against Python's answers. This avoids depending on model2vec's internals or a native tokenizer library.

**Vectors stored as int8 (2026-12-01).** Each vector number is kept as a whole number from -127 to 127 with one scale per row: about 8 MB instead of 30 MB, small enough to commit, with the model trained on the rounded values.

**Keyword rules are trusted only when they are almost always right (2026-12-01).** A keyword rule decides before the model only if at least 90% of the training emails it matches are that type (at least 10 matches). Scholarship is always decided by its rule. The export notebook writes the trusted rules into `classifier.json`, so the notebook and the server use the same list.

**Where a type came from (2026-12-01).** `categorySource` is `sender` (a user's correction for that sender), `keyword`, `model` or `user`. `confidence` is the model's probability and is null when a rule decided. Only model answers can go to the Maybe list.

**Sync logs counts, time and memory (2026-12-01).** Each sync logs how many emails were stored and sorted, how long it took and the process memory, never any email text. This is the CP-28a measurement and keeps working on Render.

**Two-pass sync dropped (2026-12-01).** Gmail charges 20 quota units for a metadata fetch and 60 for a full one (Gmail API quota page). Two passes cost 20 per email plus 60 per opportunity, against 60 per email in one pass, so they save quota only when fewer than two thirds of the fetched emails are opportunities. Our search already keeps only mail with opportunity words, and a real sync had 40 opportunities in 57 emails (70%), so two passes would cost more. Extraction runs in the single pass, on the full text, which is then dropped. Revisit if the search is widened.

**Sender rules by full address, and only when the sender's mail agrees (2026-12-01).** Most of our mail comes from one university domain, through people who forward every kind of mail, so a rule per domain would force all of it into one type. A correction saves a rule for the sender's address only if their other stored emails show no other opportunity type; otherwise it changes that email alone and says so. Confirming a Maybe item never saves a rule.

**Extraction by rules (2026-12-01).** Deadline with chrono-node, reading 10/12 as 10 December as in Pakistani mail, preferring a date just after a cue word and ignoring past dates; organisation from the sender's domain; apply link from links whose text says apply or register; skills from a list of 26 patterns. All explainable, no model.

**Check the Gmail permission at sign-in (2026-12-01).** Google lets the user untick the Gmail box on the consent screen. The callback now checks the granted scope and sends the user back with a plain message instead of failing later with a 403.

**The apply button opens only the exact way to apply (2026-12-01).** A link is used only when the email presents it as the way to apply; a link that is merely present (a homepage, Instagram) is never used, so the button does not open an unrelated page. When the email asks for an email application, the button opens an email to that address. The detail page also shows the email's own "how to apply" line (at most 300 characters, stored like the snippet), which covers instructions a link cannot, such as a required subject line.

**The detail page shows the whole email, read live (2026-12-01).** The stored snippet was too short to judge an opportunity by. Opening a detail page now reads that one email from Gmail (60 quota units) and shows it with its paragraphs and clickable links; nothing of it is stored, so the rule "fields and a snippet, never full emails" still holds for the database. A forwarded email shows the forwarded message first and "Forwarded by ..." with a toggle for the forwarder's note, because who forwarded it matters. The stored snippet now starts at the forwarded message; sorting still uses the first 200 characters of the body, which is what the model was trained on.

**Apply button (revised 2026-12-01).** The button opens a web link only when the email presents it as the way to apply (a form, a registration page). Otherwise it reads "Apply as the email says" and opens the original email, with the email's own "how to apply" words below it. Email addresses are not opened directly, since a browser without a mail app opens an empty page.

