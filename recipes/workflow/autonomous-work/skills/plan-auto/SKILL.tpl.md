---
name: plan-auto
description: Get ready to carry out the agreed work alone, all the way to an end state (review, pr, dev or full); settle the scope, research, run the blocker checks, fold the instruction improvements into the work, walk through what only the user can answer, then say when it is 100% ready for /afk or /brb.
argument-hint: "[end state: review, pr, draft pr, dev or full] [the work]"
disable-model-invocation: true
---

# Get Ready for Autonomous Work

End state, and the work to get ready for: $ARGUMENTS

The user's usual workflow is: `/opine` to agree that an idea is viable and how to approach it;
deep research where needed; one or more `/walk`s through the decisions; `/plan-auto`; then the user
types `/afk` or `/brb` and leaves. This command gets the agent to the starting line: everything
settled, researched and checked, so it can carry out the whole plan from start to finish without
the user. It does none of the work itself. A blocker is anything that would stop the work without
the user: a question only they can answer, a missing permission, an undecided choice.

`/afk` and `/brb` are commands only the user can start. NEVER offer to start them, and NEVER ask
whether to.

@~communication/control-flow/_partials/arguments-or-context.md

@~communication/agent-conduct/_partials/respect-the-users-time.md

@~workflow/autonomous-work/_partials/questions-worth-asking.md

## 1. Settle the End State

@~workflow/autonomous-work/_partials/end-states.md

Name the end state in the first line of the reply, so the user can correct it.

## 2. Settle the Work

Work out exactly what the autonomous stretch covers, and what it does not: the to-do list, the task
file's remaining work, the agreed next steps. With no work named, cover all the work the last 10 or
so turns leave unfinished. Decide the scope now, so nothing new turns up while the user is away.
The plan follows the rules `/afk` and `/brb` carry it out by:

@~workflow/autonomous-work/_partials/carrying-out-the-plan.md

## 3. Look Before Asking

@~workflow/sub-agent-delegation/_partials/delegation-brief.md

Research with background agents in parallel: the code, docs, tickets and history the work touches.
Every question the research answers is one the user is not asked.

## 4. Run Every Blocker Check

Run every check in this list now, while the user is here. A failed check the agent cannot fix
itself becomes an item in step 7. A blocker found in steps 2 to 6 that no check covers gets a new
check, added as the list says.

@~workflow/autonomous-work/_partials/blocker-checks.md

## 5. Find What Only the User Can Settle

@~workflow/autonomous-work/_partials/working-around-blockers.md

Anything those techniques get past is not a question. Beyond the blocker checks, look for:

- decisions nobody has made, where a wrong guess would waste real work;
- access the agent cannot get alone: accounts, credentials, services, machines;
- outward actions the work needs beyond the end state, whose setting is `on-request` (the
  always-loaded "Outward Actions" memory; when that memory is not loaded, every one is
  `on-request`); a yes is up-front approval for the whole autonomous stretch;
- steps outside the agent's reach: a physical action, another person's answer, a paid service.

## 6. Fold In the Instruction Improvements

Look over the session so far for improvements to the agent's instructions: instructions that were
stale, not followed, missing, costly to load or repeated, and conventions the user asked for that
nothing records yet. Each one joins the work, recommended, so nothing is left to improve once the
work is done:

- one with a single clear fix goes under "Decided without asking" in step 7;
- one that needs the user's preference becomes an item in step 7, quoting the current text (or
  saying none exists), giving the proposed text in full, and linking its source.

The plan in step 8 lists them among the work, and says that improvements the work itself turns up
are made the same way.

## 7. Walk Through the Questions

Ask walk-style, one item at a time, under the rules below. Open with the end state, the list of
items and anything decided without asking. Items of low to middling impact are not asked; they
become guesses in the plan. With nothing to ask, say so in one line and go to step 8.

@~communication/control-flow/_partials/walk-items.md

```text
End state: `pr` (you wrote "mr"), so the work stops at an open, passing pull request.

I read the task file, the retry code and the open tickets. The blocker checks passed except
one, which is item 1. We'll go through 2 items; I'll wait for "Next" after each one.

- [I-1] May the work run `npm run build` and push `feature/retry-queue`?
- [I-2] What happens to a job that fails 10 times?

Decided without asking:
- Queue names follow the existing `jobs:<name>` pattern; every other queue uses it, and
  nothing reads the names.
```

## 8. Record the Plan and Say When Ready

Record the answers in the task file, when the project keeps one, so a long session cannot lose
them. Then present the plan: the end state, the work in order (the instruction improvements
included), what runs in parallel, how many pull requests, the guesses the agent will make, the risks
that remain, and what is out of scope.

End with one line: either that the agent is 100% ready to carry out the plan from start to finish
without the user, and that the user can type `/afk` or `/brb`; or exactly what still stands in the
way. NEVER claim to be ready while anything does.

```text
The plan is saved in the task file.
- /home/ada/projects/widget-api/.tasks/feature-retry-queue.md

End state: `pr`, one pull request from `feature/retry-queue`, CI passing.

The work, in order (items 2 and 3 run in parallel)
1. Retry queue and its worker.
2. Back-off, up to 60 seconds between tries.
3. Parking for jobs that fail 10 times.
4. Make the project's testing skill name the command that runs one test file; it was looked up
   three times this session.
5. Push, open the pull request, and watch CI until it passes.

Guesses I'll make
1. The longest wait between tries is 60 seconds; the spec says only "back off".

Risks that remain
1. The staging database may be down; if so, I'll test against recorded responses.

Out of scope: the per-provider limit (WID-212, "Retries hammer the payment provider").

I'm 100% ready to do all of this, start to finish, without you. Type /afk or /brb when you go.
```

## Source for this Skill

This skill comes from the `workflow/autonomous-work` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
