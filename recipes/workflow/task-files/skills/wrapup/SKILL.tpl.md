---
name: wrapup
description: Converge this session so it can be closed; research what is left, plan the important work in full, ticket or drop the rest, and suggest how to finish it.
argument-hint: "[what to wrap up, or how]"
disable-model-invocation: true
---

# Wrap Up This Session

What to wrap up, or how: $ARGUMENTS

The user wants this session to converge, usually because it has grown large. Every item in it ends
up done, planned in full, ticketed or dropped, so the session can be closed without losing anything
important. This is a goal, not an order to stop mid-edit. With nothing written after the command,
wrap up the whole session; text after it narrows the scope or adds a detail.

The target, said as the last line of the final message once it is true:

```text
Nothing remains in this session. You can close it without any important items getting lost.
```

@~communication/agent-conduct/_partials/respect-the-users-time.md

## 1. Survey and Research

List everything still open: unfinished items, half-done edits, open questions, and decisions made
in this session that are not written down anywhere yet. The main session does this itself; it rests
on the conversation.

Then research every item until what remains about it is known: its branch and uncommitted changes,
commits, pull or merge requests, CI runs, tickets and the code it touches. Dispatch background
agents for this, in parallel. NEVER plan on a guess: an item is not planned on "probably", and a
fact research cannot settle is an open question for the user.

## 2. Sort Every Item

Put each item in exactly one group:

- **Done**: finished in this session. One line each.
- **Plan**: important and central to this session's work. It gets a complete plan: the steps in
  order, what runs in parallel, the files it touches, the checks it needs, and where it ends.
- **Ticket**: important, but unrelated to this session's work. Name an existing ticket (ID and
  title, with the full text of any comment to add) or draft a new one (full title and body). The
  item then leaves this session's scope.
- **Drop**: everything else, one line each, so the user can rescue one.

Reasonable cleanup is part of the plan: revert or finish half-done edits, remove scratch files,
commit finished work, and remove worktrees this session no longer needs. Work that needs separate,
concurrent sessions runs in separate git worktrees; when the `about-worktrees` skill is installed,
the agent MUST load it for where they go and how they are set up.

Hand work to new sessions only when the user asks for it, or when an item waits on something outside
this session (another person, a merge, a date). Each such session gets a ready-to-paste starting
prompt in the plan, marked "can start now" or "waits for ...".

## 3. Choose How It Finishes

Pick the command to suggest. The user types it; the agent cannot start it.

- **Open questions or known blockers remain**: suggest `/plan-auto`, which settles them with the
  user before any work starts.
- **The agent can finish the plan alone**: first run every check below. A failed check the agent
  cannot fix is a known blocker, so the suggestion becomes `/plan-auto`. When all pass, suggest
  `/afk` (the user will be gone for hours) or `/brb` (back within an hour).

@~workflow/autonomous-work/_partials/blocker-checks.md

State the end state the plan reaches (for example "merged to the development branch"), chosen as
`/plan-auto` chooses one when its end-state argument is blank: the development branch or
environment when the project has one; otherwise production; for a library or package with no
pre-release step, a release. When none of these is clear, the end state is an open question.

## 4. Present the Plan

One message, in this order: done work (brief), the plan (in detail), tickets, drops, the decisions
the agent will make by default, the end state, and the suggested command. Its first line says what
the user needs to do. Then wait; this is the one stop in the command.

````text
Ready to finish this session; reply "go" to file the ticket and start, or tell me what to
change. Then run /afk.

Done
1. Retry on lock wait timeout in the nightly export, with tests (committed).
2. The export's delay now comes from config/retry.yaml.

Plan (central to this session)
3. Back-off between retries, up to 60 seconds:
   a) src/export/retry.ts: double the delay after each failure, capped at 60 seconds.
   b) src/export/retry.spec.ts: tests for the cap and the reset after a success.
   c) Run the export tests, then the full suite once.
   d) Push `wid-212-retry-export`, open the pull request, wait for CI to pass, merge.
4. Cleanup: delete the scratch file scripts/try-lock.mjs, and remove the worktree
   ~/worktrees/harbor/widget-api/lock-repro, which only reproduced the bug.

Ticket (important, not part of this work)
5. New ticket, drafted:
   ```
   Title: Export and archive jobs contend for the exports table

   Every Sunday at 02:00 UTC the weekly archive job locks the exports table, and the
   nightly export fails with "lock wait timeout". The export now retries (WID-212),
   which hides the failure but not the contention. Move the archive job to 04:00.
   ```

Drop
6. Splitting the exports table; nothing we found needs it.

Decisions I'll make unless you say otherwise
1. The cap is 60 seconds, the value WID-212 names.

End state: merged to `develop`, the project's development branch.

The blocker checks passed, so I can finish this alone: run /afk when you're ready.
````

## 5. Carry It Out

After the user's "go":

1. File the approved tickets and comments. "Go" on a plan that shows the full text of a ticket or a
   comment approves exactly that text, and nothing else:

   > "Approval is per artifact and does not carry forward. "Post that one" does not authorize the
   > next."
   >
   >   -- "Drafting and Outward-Facing Actions" memory, `communication/agent-conduct` recipe

   A ticket or comment the plan did not show in full is drafted and shown first, then filed only
   once the user approves it.
2. Record the plan, its default decisions and any starting prompts in the task file: load
   `update-task-file`. The main session writes the task file itself. That skill's "STOP
   immediately" means no further work; the message to the user is still sent.
3. The rest of the plan runs under the command the user starts (`/plan-auto`, `/afk` or `/brb`).

Say the target line only when it is true: every item is done, ticketed, dropped, or recorded in the
task file with its complete plan.

## Source for this Skill

This skill comes from the `workflow/task-files` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
