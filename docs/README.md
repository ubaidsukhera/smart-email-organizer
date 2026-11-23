# Opportune docs

These files describe what Opportune is, what it should do, and the current plan for building it with the MERN stack. They are written for anyone joining the project or picking it up after a break. Read them in order the first time; after that, jump to the one you need.

| File | What it covers | Read it when |
|---|---|---|
| [01-overview.md](01-overview.md) | The problem, the idea, how the app works end to end, and the words we use | You are new to the project |
| [02-features.md](02-features.md) | Every feature, its priority, what "done" means, what is out of scope, and the targets we measure | You are about to build or test a feature |
| [03-design-system.md](03-design-system.md) | Colours, fonts, layout, components and copy rules | You are touching anything visible |
| [04-architecture.md](04-architecture.md) | Folder layout, how data moves, database models, security rules, environment variables | You are setting up or adding code |
| [05-api.md](05-api.md) | Every API route with its input and an example output | You are writing a page that loads data, or the route behind it |
| [06-roadmap.md](06-roadmap.md) | The build in phases, with checks for each phase | You are deciding what to do next |
| [07-conventions.md](07-conventions.md) | How we write code, name things, commit and keep these docs current | Before your first commit |
| [08-decisions.md](08-decisions.md) | Choices already made and why | You want to change something that seems odd |
| [09-code-standards.md](09-code-standards.md) | How the code itself is written, with examples | Before writing or reviewing code |
| [10-progress-tracker.md](10-progress-tracker.md) | The checkpoints, what is done and what is next | Start and end of every session |
| [../AGENTS.md](../AGENTS.md) | Instructions for coding assistants: reading order, rules, handoff format | Before starting any task with an assistant |
| [12-sorting-plan.md](12-sorting-plan.md) | How emails are sorted, why, the options we rejected, the targets, and the checkpoints | You are working on sorting or extraction |
| [11-workflow.md](11-workflow.md) | How we take turns, hand work over and use GitHub | Before your first checkpoint |

## How to treat these docs

The overview, features and design system describe what we agreed to build. Change them only when the team agrees, and add a line to the decision log when you do.

The architecture, API and roadmap are the current plan. They are a starting path, and they will change as we learn what works. When the code and a doc disagree, fix whichever is wrong in the same commit, so the docs stay a true picture of the project.

## Project status

The clickable prototype is finished and lives in `frontend-prototype/`. It is plain HTML, CSS and JavaScript running on made-up data. The build is split into checkpoints in the progress tracker. The current position is at the top of the progress tracker.
