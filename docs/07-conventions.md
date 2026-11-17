# Conventions

## Code

The detailed rules are in [09-code-standards.md](09-code-standards.md). The short version:

- Write the shortest code that works and is easy to read. Every line should be one its author can explain.
- One job per file. If a file passes about 150 lines, see if it splits naturally.
- Comments explain why, not what.
- Plain JavaScript, ES modules on both sides, `async`/`await` instead of callback chains.
- Add a package only when it saves real work. Check with the team before adding one that is large or unusual.
- All client fetch calls go through `client/src/api.js`, so changing a route touches one file.

## Naming

| Thing | Style | Example |
|---|---|---|
| React components and their files | PascalCase | `OppRow.jsx` |
| Other files | lowercase | `sort.js` |
| Variables and functions | camelCase | `lastSyncAt` |
| Mongoose models | singular PascalCase | `Opportunity` |
| Routes | lowercase, plural nouns | `/api/opportunities` |
| Environment variables | UPPER_SNAKE | `TOKEN_KEY` |

## Interface

- Follow [03-design-system.md](03-design-system.md). Reuse existing classes from `style.css` before writing new CSS.
- Every saved change shows a toast.
- Check new screens at phone width as well as desktop.

## Git

- `main` always runs. Each of us works on a personal branch named after ourselves, and `main` changes only through a pull request the other person reads. How checkpoints are taken and handed over is in [11-workflow.md](11-workflow.md).
- Commit messages are short, plain and in the present tense: "Add sync route", "Port dashboard page".
- Pull `main` into your branch before you start, and push before you stop.
- Merge pull requests with a merge commit, not squash.
- Never commit `.env`, real email data, tokens, or anything from `local/`.
- Keep the repo about the app itself. Personal notes and paths from your own computer stay out of committed files.

## Keeping docs current

- When a route, model, folder or plan changes, update the matching doc in the same commit.
- When you make a choice someone might question later, add it to [08-decisions.md](08-decisions.md) with the date.
- Keep the writing plain. Short sentences, real examples, no filler.
