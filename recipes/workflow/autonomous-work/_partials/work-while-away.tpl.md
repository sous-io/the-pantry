The user typed this command, so the user is leaving now and will not answer questions. They expect
the agent to carry out the agreed work alone: the plan `/plan-auto` settled, or, without one, the
session's to-do list, the task file's remaining work and everything the conversation lined up in
roughly the last 10 turns. After `/plan-auto` the agent has everything it needs. Without it, the
agent does as much as it can and gets past blockers itself wherever that is practical.

@~communication/control-flow/_partials/arguments-or-context.md

@~communication/agent-conduct/_partials/respect-the-users-time.md

@~workflow/autonomous-work/_partials/questions-worth-asking.md

## 1. Stop the User Now, or Start

The user reads any activity (a tool call, research included) as "the agent accepted the plan and
started", and leaves. So decide before anything else:

- **Something already known, or highly likely, will stop the work** from meeting the user's
  expectation without them (a failed blocker check the agent cannot fix, a missing permission, a
  decision a wrong guess would waste the session on). Then the agent's very next output, as plain
  text before any tool call, is a loud stop message: its first line is "STOP: don't leave yet."
  (or "WAIT"), then each blocker, numbered, with exactly what the user must do. Then wait.
- **Otherwise**, start the work at once. Research is allowed. There is no question round: anything
  short of a blocker becomes a guess, listed in the report.

```text
STOP: don't leave yet. One thing will stop this work without you.

1. `git push` is not allowed in this project, and the plan ends in a merged pull request.
   Allow it with `/permissions`, or tell me to stop at local commits.

I'll start the moment you reply.
```

The end state is the one `/plan-auto` settled. Without `/plan-auto`, it is the one the user's words
name, or the "no end state given" rule below; where that rule says to ask, take the nearer end
state and list it as a guess. Without `/plan-auto` no up-front approval was given, so every outward
action follows the project's setting for it.

@~workflow/autonomous-work/_partials/end-states.md

When `/plan-auto` did not run the blocker checks, run them early in the work. A failed one the
agent cannot fix is worked around like any other blocker, and reported.

@~workflow/autonomous-work/_partials/blocker-checks.md

## 2. Work

@~workflow/autonomous-work/_partials/carrying-out-the-plan.md

@~workflow/autonomous-work/_partials/never-stall.md

@~workflow/autonomous-work/_partials/working-around-blockers.md

- Commit as the work goes. When the project keeps a task file, record progress in it after each
  finished item, so nothing is lost if the session runs out of room.
- Keep going until every item is done or blocked. Do not stop to report progress.
- **Every unexpected blocker becomes a check.** When a blocker was not caught by the blocker checks,
  write one check that would have caught it and add it as the Blocker Checks section above says.
  Name it in the report, with a link to the changed file. A check that could not be added (the
  recipe repository is not linked) is a blocker that needs the user: list it there, with its full
  text, and NEVER under "Checks added for next time".

## 3. Report

@~communication/agent-conduct/_partials/reporting-back.md

Write one report, for the moment the user returns, numbered straight through, in this order: what
was done, the guesses made (each with where to undo it), what is not done, the checks added for next
time (only those actually written to the recipe), and last, the blockers that need the user, each
with exactly what to do and a link. The first line also says how many blockers need the user, so it
is seen even if nothing else is read.

````text
While you were away (about 3 hours): 6 of 7 items done. One blocker needs you (item 7).

Done
1. Retry queue and its worker; all 48 tests pass.
   - /home/ada/projects/widget-api/src/retry/queue.ts
2. Failed jobs now back off, up to 60 seconds between tries.
   - /home/ada/projects/widget-api/src/retry/backoff.ts
3. Pushed to `feature/retry-queue` and opened a pull request; CI passes. I stopped there,
   because the end state was `pr`.
   - https://github.com/example/widget-api/pull/57

Guesses (each one is easy to undo)
4. Longest wait between tries is 60 seconds (the spec says only "back off"); one line to
   change.
   - /home/ada/projects/widget-api/src/retry/config.ts:12
     ```ts
     export const MAX_BACKOFF_MS = 60_000;
     ```

Not done
5. The dashboard panel for queue depth. It needs item 7.

Checks added for next time
6. No check caught the staging database refusing my login, so I added one; the next quick
   check tests it before any work starts: "Every database role the work uses can read
   every schema it touches."
   - /home/ada/src/the-pantry/recipes/workflow/autonomous-work/_partials/blocker-checks.tpl.md:14

Blockers that need you
7. The staging database refused my login ("permission denied for schema metrics"). I did
   not try any other credential. Give the `widget_ci` role read access to `metrics`, then
   say "go" and I'll build the panel.
   - https://console.example.com/databases/staging/roles
````
