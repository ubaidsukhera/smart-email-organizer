# Sorting plan

How Opportune decides what type each email is, why we chose this, what we rejected, how we will check it, and who does what. It replaces the earlier plan of "rules, then maybe a model". The decisions are also logged in [08-decisions.md](08-decisions.md), and the steps are checkpoints in [10-progress-tracker.md](10-progress-tracker.md).

## The decision in short

A **layered sorter**. Cheap exact rules decide what they can. A small trained model decides the rest. When the model is not sure, the email goes to a "Maybe" list instead of being guessed.

1. **Sender rules.** A saved rule for the sender (including the user's own corrections) wins.
2. **Keyword rules.** A short list of strong phrases settles obvious cases.
3. **Model.** A static embedding turns the text into 256 numbers, and a logistic regression turns those into a type and a confidence.
4. **Safety net.** Below the confidence level (chosen by cross-validation on the training rows, as the lowest level at which 90% of the answers above it are right), the email is saved with its best guess and `needsReview: true`.

Layers 1 and 2 are the rules we already planned. Layer 3 is only kept if the comparison below shows it beats rules alone on emails it has not seen.

## How it fits the stack

- **Training happens offline**, in Google Colab notebooks in `training/` (a CPU runtime is enough). No email data goes in the repo.
- **The server only runs the result.** `server/model/` holds the embedding lookup table, its tokenizer and `weights.json`. They are loaded once at start and used by `server/lib/embed.js` (text to numbers) and `server/lib/classify.js` (numbers to type), both called from `sort.js`.
- **Sorting runs during sync**, not when a page loads. The React app only reads the saved fields.
- **The model files are committed**, not downloaded at start, because Render's free disk is wiped whenever the service sleeps or restarts.
- If the static model cannot run in Node or does not fit in memory, `sort.js` falls back to keyword rules alone (decision point B dropped TF-IDF as the fallback, because it did not carry over to a second inbox). The server keeps running without the model files.

```
sync.js  ->  sort.js  ->  1 sender rule
                          2 keyword rule
                          3 embed.js -> classify.js
                          4 confidence check -> needsReview
         ->  Opportunity saved (category, categorySource, confidence, needsReview)
```

## Why this choice

- **It fits the free server.** Render's free instance has 512 MB of memory and 0.1 CPU. A static embedding is a lookup table (about 30 MB for potion-base-8M) with no neural network at run time.
- **It keeps mail private.** No email text goes to any third-party service.
- **It works with little data.** A few hundred labelled emails are enough for this kind of model.
- **It is competitive.** In Model2Vec's own benchmark (1,000 training examples, 26 datasets, weighted F1), static embeddings with logistic regression scored 76.3, TF-IDF 72.9, SetFit 74.7 and a fully trained MiniLM 77.1. These are general datasets, not our mail, so our own comparison decides.
- **It can be explained line by line.** At run time it is a lookup, an average, a matrix multiply and a threshold.

## Alternatives and why not

| Option | Decision |
|---|---|
| Rules only | Kept as layers 1 and 2. On its own it breaks on new wording and needs constant hand tuning. It is the first contender in the comparison, and if it wins, we ship it without the model. |
| TF-IDF + logistic regression | Kept as baseline and fallback. About 3 points behind in the benchmark, very small and fast, but it does not know that different words can mean the same thing. |
| MiniLM embeddings at run time | Rejected for the server. One measurement was about 343 MB for the whole process, too close to 512 MB. |
| SetFit | Not chosen. 74.7 in the benchmark against 76.3 for static, and about 1,000 samples per second against about 33,000. May be run once as a reference. |
| Zero-shot models | Not the main method. Large, slow and usually weaker than a trained classifier. A quick baseline at most. |
| Fine-tuned DistilBERT or DeBERTa | Rejected. Needs many more labels and a model too big for the free host, for about one point of gain. |
| Hosted AI APIs | Rejected. They send users' mail to a third party, conflict with Google's rules for Gmail data, and free tiers have tight limits. |
| A language model on the server | Not possible within 512 MB and 0.1 CPU. |
| A language model as a "teacher" on Colab | Deferred until we have seen our own data. Studies are mixed: labels from a large model gave classifiers close to human-labelled ones in one study and worse, less stable ones in another. It can only label emails we already have, and it would send our own mail to Google's servers. |
| Synthetic emails | Deferred, same reason. Useful for rare types, but never a substitute for real mail, and never used in the test set. |

## Changes taken from an outside review

| Suggestion | Outcome |
|---|---|
| Static embeddings instead of MiniLM | Adopted |
| "The model is about 8 MB" | Corrected: 8M is the parameter count; the file is about 30 MB. Shrinking to 8-bit should reduce it (to be tested) |
| Ship the model in the repo | Adopted |
| Fetch headers first, full text only for opportunities | Adopted (CP-28b). Gmail charges 20 quota units for a metadata fetch and 60 for a full one. The quota pages disagree on exact figures, so we confirm with one live call |
| Resumable job with page tokens and heartbeat | Simplified: a re-run skips stored emails, so it resumes for free. We only make a failed fetch non-fatal (CP-25a) |
| History-ID incremental sync | Deferred. History IDs can expire (a 404 means a full re-sync), and a two-week window is cheap |
| Throttle database writes | Not needed now. Atlas free allows 100 operations a second and slows the connection instead of failing |
| "Maybe" list | Adopted, as a `needsReview` flag, not a new category |
| Preferences and ranking | Later run, after sorting and extraction work |
| Keep the free server awake with a pinger | Rejected |

## Labelling

Labelling is a one-off job on one computer, done with a small local page and not a spreadsheet. `server/scripts/label/pull.js` reads about 90 days of mail into `local/mails.json`: every email our search finds, plus 100 random ones it does not. The random ones show how many real opportunities the search itself misses. `label.js` serves a page at `localhost:4000` where each email is labelled with a click, a key (1 to 5) or a drag onto a bucket. A private key leaves an email out. The Lock button saves about 30% of each type as a test set and keeps that choice on later runs. The mail and labels live only in `local/`, which git ignores, and nothing is stored in the database.

## How we measure it

Plain accuracy is the wrong score, because most mail is "other" and a sorter that always says "other" would look good. We use:

- **Recall per type:** of all real internships, how many were found. Missing one is the worst mistake.
- **Precision per type:** of everything called an internship, how many were.
- **Macro-F1:** the average of per-type scores, so rare types count equally.

Targets (proposed, not yet measured on our mail): macro-F1 of at least 0.75 and recall of at least 0.70 for each opportunity type, on a locked test set of at least 100 emails. Also few false alarms on a test set with natural mailing-list proportions, and a sort adding well under a second of CPU time per two-week sync.

The labelled emails are real mail. They stay in `local/` (ignored by git) and never go in the repo. Do not pool different users' mail into one shared model; training uses our own labelled inboxes only.

Result (2026-11-24): 425 emails labelled from two inboxes and locked, 296 for training and 129 for testing (job 55, internship 35, event 72, scholarship 14, other 249). Scholarship stays below 30 and goes to keyword rules (decision point A). Some emails were fetched with only their first lines, which is logged as CP-26b.

## Plan and checkpoints

Data first, with two decision points before anything expensive.

| Checkpoint | What | By hand? | Estimate |
|---|---|---|---|
| CP-25a | Safe sync: a failed message fetch is skipped; longer window only for labelling | No | 1 to 2 h |
| CP-26 | One-off labelling tool (pull mail, labelling page, locked test set), then label at least 200 emails (30 or more per opportunity type) | **Yes: labelling** | build about 4 h, labelling 30 to 45 min |
| Decision point A | Enough examples? Done 2026-11-24: go with 425 labelled emails; scholarship uses keyword rules only | **Yes: decide together** | done |
| CP-26b | Fix emails fetched with only their first lines; measure how many are affected; re-read the labelled emails' text | No | 2 to 3 h |
| CP-26a | Comparison notebook in `training/`, run in Colab | **Yes: run in Colab** | write 3 to 4 h, run 30 min |
| Decision point B | Done 2026-12-01: static embeddings + logistic regression. Pick the winner. Decide if a teacher model or synthetic data is needed, and whether the model beats rules at all | **Yes: decide together** | 30 min |
| CP-27 | Export notebook, `sort.js`, `embed.js`, `classify.js`, files in `server/model/`, wired into sync | **Yes: run the export notebook in Colab** | built 2026-12-01 |
| CP-28 | Score on the test set against the targets | No | 1 h |
| CP-28a | Memory and time during a sync, on a laptop (and again on Render in CP-43) | **Yes: run on your machine** | 1 h |
| CP-28b | Two-pass sync: headers first, full text only for opportunities | No | 3 to 4 h |
| CP-29 to CP-31 | Deadlines, organisation, links, skills (run in pass 2) | No | 6 to 8 h |
| CP-31a | Optional: requirement lines, after seeing real emails | No | 2 to 3 h |
| CP-38 | The "Maybe" list and one-tap correction that saves a sender rule | No | 2 to 3 h |

Overall: about 25 to 35 hours (CP-26b adds 2 to 3) of build time and roughly 1.5 to 2 weeks on the calendar, mostly depending on when the labelling is done. These are estimates.

What can slip: decision point A may add days if examples are scarce; a model that does not fit the server's memory means switching to the TF-IDF fallback (about half a day); if rules alone are good enough, CP-26a and the model part of CP-27 shrink or are skipped.

## What needs a person

- Label the emails (CP-26) on the local page, a click or key per email, and keep the test rows untouched.
- Run the Colab notebook (CP-26a) with a Google account that has the labelled file; do not upload it anywhere else.
- Take part in decision points A and B.
- Run the memory and time check on a laptop (CP-28a) and later on Render.
- Everything else (code, tests, docs) is done by whoever takes the checkpoint.

## Extraction after sorting

Sorting and extraction are separate. Sorting uses the stored snippet (what the model was trained on); extraction then runs on the full text of emails sorted as opportunities, in the same pass, and the text is discarded. The planned two-pass sync was dropped (see `08-decisions.md`).

| Field | How | Needs a model? |
|---|---|---|
| Deadline | `chrono-node` (day before month) finds dates with a known day; one with a cue such as "deadline" or "apply by" just before it wins; for events, else the first coming date; dates in the past are ignored | No |
| Organisation | The main word of the sender's domain (Indeed, NUST, SEECS); for personal mail such as Gmail, the sender's name | No |
| Apply link | Links from the HTML anchors (with the words just before them) and the plain text; only a web link the email presents as the way to apply (its words or address say apply, register or form); a link that is merely present, such as a homepage, is never used. With no such link, the button opens the original email | No |
| How to apply | The email's own words about applying ("How to apply: send your CV to ..."), wrapped lines joined and a heading's short list included, at most 300 characters, shown under the apply button | No |
| Skills | Match the text against the skill list in `skills.js` | No |
| Requirements | Keep the lines after cues such as "requirements" or "eligibility" | Not at first. A small sentence classifier may be compared later |

## Risks and fallbacks

| Risk | What we do |
|---|---|
| The static model does not run in Node within memory | Test early (CP-28a). Fallback: TF-IDF + logistic regression in plain JavaScript |
| Too few examples of a rare type | Decision point A |
| Confidently wrong on new senders | Tune the "Maybe" threshold for recall; corrections become sender rules |
| Labelled emails leak into the repo | They live in `local/`, which is ignored. Only `weights.json` and the model files are committed |
| Google's rules on Gmail data | No pooling of users' mail into a shared model |
| Email text arrives incomplete (only the first lines) | CP-26b: measure it, prefer the fuller of the plain and HTML parts, re-read the labelled emails |
| The server sleeps mid-sync | A re-run skips stored emails, so it picks up where it stopped |

## Later

Preferences and ranking: a few chips (type, field, remote, paid, deadline window) plus one line of text, with matches shown first and a reason on each row. It reuses the embeddings and is separate from the sorter. Not scheduled.
