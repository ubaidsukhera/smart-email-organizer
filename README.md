# Opportune

A web app for university students. A student signs in with Google and gives read-only Gmail access. Opportune finds the opportunity emails (internships, jobs, scholarships, events), sorts them by type, and lists them on one dashboard with the deadline, organisation and apply link. A second page, Where you stand, counts the skills those emails ask for month by month, compares them with the student's CV, and lists the main gaps with one free learning resource each.

One student's mail is never shown to anyone else. Only extracted fields and a short snippet are stored, never full emails.

Built with the MERN stack: MongoDB, Express, React (Vite) and Node.js. Free tiers only.

## Status

In development. The clickable prototype is in `frontend-prototype/` (open `index.html`). The React app and the server are built checkpoint by checkpoint; see [docs/10-progress-tracker.md](docs/10-progress-tracker.md) for what is done and what is next.

## Run it locally

You need Node.js 22 and Git. The commands below work once `client/` and `server/` exist.

```
git clone <repository-url>
cd smart-email-organizer
cd server && npm install && cd ..
cd client && npm install && cd ..
```

Copy `server/.env.example` to `server/.env` and fill in the values (see [docs/04-architecture.md](docs/04-architecture.md)). Then use two terminals:

```
cd server && npm run dev
cd client && npm run dev
```

Open http://localhost:5173. The client forwards `/api` and `/auth` to the server.

## Project layout

| Folder | What it holds |
|---|---|
| `client/` | React app (Vite) |
| `server/` | Express API, Mongoose models, Gmail and sorting code |
| `docs/` | What we build and how: start with [docs/README.md](docs/README.md) |
| `frontend-prototype/` | The finished HTML prototype, kept as a reference until the React port is checked |
| `local/` | Real email data for testing. Ignored by git, never committed |

## Working on it

Read [docs/11-workflow.md](docs/11-workflow.md) and [docs/09-code-standards.md](docs/09-code-standards.md) before your first change. Coding assistants follow [AGENTS.md](AGENTS.md).
