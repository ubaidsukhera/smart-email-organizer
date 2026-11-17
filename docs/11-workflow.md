# How we work

We build the app one checkpoint at a time, taking turns. The checkpoints are in [10-progress-tracker.md](10-progress-tracker.md). Nobody owns a part of the app: whoever is free takes the next checkpoint, and the other person picks up from where it ends.

## The handoff

1. Update your branch: `git pull origin main`.
2. Read the last entry in the tracker's handoff log, then review and merge the previous pull request if it is still open.
3. Take the first unticked checkpoint. Assign yourself its issue, so the other person does not start the same one.
4. Build it. Check it against its "done when" line before calling it finished.
5. In the same pull request, tick the checkpoint, add a handoff-log entry, and update any doc the change touches (routes, models, folders, plan).
6. Push your branch and open a pull request into `main`. The other person reviews it before starting their own checkpoint.

If a checkpoint turns out too big or cannot be finished, do not tick it. Write what is done and what is left in the handoff log, and split the rest into a new checkpoint.

## Branches and pull requests

- Each of us has a personal working branch, named after ourselves. `main` always runs and only changes through a pull request.
- One pull request per checkpoint, titled with the checkpoint ID, for example "CP-07 Port dashboard".
- Merge with a merge commit, not squash. The branches live on, and squashing makes them conflict with themselves on the next pull.
- Commit messages are short, plain and in the present tense. See [07-conventions.md](07-conventions.md).

## GitHub

- One issue per checkpoint, created from the issue template, with a label (`client`, `server`, `docs` or `bug`) and the stage as its milestone.
- A project board with To do, In progress, In review and Done. A pull request that says "Closes #12" moves the card when it merges.
- The tracker file shows the big picture. The issues and board show who is doing what today.

## Staying in step

- Pull before you start, push before you stop, so the next person never works from old code.
- Say in the group chat when you take a checkpoint and when you hand it over.
- Files that both of us edit, mainly `docs/10-progress-tracker.md`, conflict easily. Keep edits there small and pull first.
