# Claude lessons

Claude's own record of the mistakes it made editing videos here, why it made them, and what now stops them. The same mistakes showed up in three videos for three brands (Pyro "Aventador Geisha", Whey Doctor "No Regrets", Kick Store "THRØNE"), because each lesson was written down only after the video it happened in, and nothing made the next video check it. This folder is that check.

| File | What it is |
| --- | --- |
| [MISTAKES.md](MISTAKES.md) | The register: every mistake that repeated, in the user's words, with its root cause, the fix, and where the fix is enforced |
| [GATE.md](GATE.md) | The gate Claude passes before any version reaches the user: one check per mistake |
| [log/](log/) | Each video's corrections in order: what the user said, what Claude had done wrong, what fixed it |

## How Claude uses it

1. **Before planning a video:** read `MISTAKES.md` and the `log/` of the last video. Plan around every mistake.
2. **Before showing any version:** pass every check in `GATE.md` and paste the result into the PR's "Checks Run". A failed check is fixed first, never shown "to see if the user notices".
3. **After every correction from the user:** add an entry to the video's log (`log/<yyyy-mm>-<slug>.md`): the user's words with the timestamp, what was wrong, the root cause, and the fix once it is approved.
4. **When a correction repeats** (in a second video, or twice in one), promote it to `MISTAKES.md` with a new check in `GATE.md`, and put the fix where it is enforced (`docs/PIPELINE.md`, `templates/brief.md`, a script, or the library's status).

## What is not here

The chat logs themselves: they are large, private and hold everything ever pasted into a chat. Only the lessons and the user's short quotes are kept.
