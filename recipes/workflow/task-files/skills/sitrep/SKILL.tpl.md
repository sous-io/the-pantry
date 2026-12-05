---
name: sitrep
description: Get a brief but complete, researched account of where all the work in this session stands, and what remains to finish it.
argument-hint: "[what to report on]"
disable-model-invocation: true
---

# Where Everything Stands

What to report on: $ARGUMENTS

The user has lost track of the work and wants one account of where everything stands, aimed at
finishing it. With nothing written after the command, cover all the work in this session; text
after it narrows the scope. A sitrep only reports: it changes no file, runs no command that changes
state, and drafts no ticket. Unlike `/wrapup`, it does not push to close the session.

@~communication/agent-conduct/_partials/respect-the-users-time.md

## 1. Research

Check the facts, not only the conversation. The main session reads the task file itself (load
`about-task-files` to find it). Background agents, in parallel, check the rest:

- the branch, uncommitted changes and unpushed commits (`git status`, `git log`);
- open pull or merge requests and their CI runs and review comments;
- the tickets the work touches;
- background agents of this session still running, and what each is doing.

Where the research and the conversation disagree, the research wins, and the report says so.

## 2. Report

One message:

1. The first line: the overall state, and anything that needs the user now.
2. **Done**: brief, one line per item.
3. **Remaining**: in detail. For each item, its exact state, the next step, and anything it waits
   on (the user, a CI run, another person, another item).
4. **Open questions**: those only the user can answer.
5. The next step toward finishing, in one line.

```text
Two items remain, and one needs your answer: should failed jobs be parked or deleted?

- /home/ada/projects/widget-api/.sous/tasks/wid-212-retry-export.md

Done
1. Retry on lock wait timeout, with tests (committed, pushed).
2. The delay now comes from config/retry.yaml.

Remaining
3. Pull request 48 ("Retry the nightly export on lock timeouts"): open, CI failing on
   `retry.spec.ts`, where the test expects a 5-second delay and the config now says 10. Next:
   update the test.
4. Back-off up to 60 seconds: not started; waits for item 3 to merge, because both edit
   src/export/retry.ts.

Open questions
1. Failed jobs: park them for a person to look at, or delete them?

Next: answer the question, and I'll fix the test in item 3.
```

## Source for this Skill

This skill comes from the `workflow/task-files` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
