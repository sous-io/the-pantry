---
name: configure-worktrees
description: Check this project's git worktree setup (hooks, the setup script, ignored files, Claude Code settings), fix what is missing with sous init, and test it on a scratch worktree.
argument-hint: "[what to check or change]"
disable-model-invocation: true
---

# Configure Git Worktrees

What to check or change: $ARGUMENTS

The user wants this project set up so that every new worktree is ready to work in by itself, as the
`about-worktrees` skill describes. The agent performing this work MUST load `about-worktrees` first.
With nothing written after the command, check and fix everything below.

## 1. Check

Run each check and note what fails. They only read.

1. **Hooks folder**: `.githooks/` exists, is tracked (`git ls-files .githooks`), and its hooks only
   call `scripts/init-new-worktree.mjs`. When the project already uses another hooks folder (its own
   Husky or lefthook setup), the sous hooks live there instead.
2. **Hooks turned on**: `git config core.hooksPath` names that folder.
3. **The script**: `scripts/init-new-worktree.mjs` exists, and the files it copies are the
   gitignored files a new worktree needs: compare its list with the gitignored files present in the
   main checkout (`git ls-files --others --ignored --exclude-standard --directory`), and leave out
   build output and installed packages, which the script recreates.
4. **`.gitignore`**: every file the script copies is ignored (a secret must never be committed),
   and `.githooks/` and the script are not.
5. **Claude Code settings**: the project's `.claude/settings.json` holds the session-start hook that
   runs the script, and `permissions.additionalDirectories` includes `{{ worktreeRoot }}`.

## 2. Fix

Present the failed checks and the fix for each, and wait for the user's go. Then:

- Nothing set up yet: `sous init --hooks`.
- Only the script missing: `sous init --worktree-script`.
- Set up, but out of date or wrong: add `--overwrite`, which asks before overwriting each file; run
  it in a terminal so the user can answer, or with `--yes` once the user has agreed to overwrite
  every file.
- A wrong copy list, or a project-specific step: edit the script itself. The project owns the
  script and the hooks; sous never changes them after writing them.

Commit the changed files.

## 3. Test

Create a scratch worktree under `{{ worktreeRoot }}`, check that the script ran (the listed files
were copied, packages installed, agent files built), then remove it:

```bash
git worktree add -b scratch-worktree-test {{ worktreeRoot }}/<owner>/<repo>/scratch-worktree-test
git worktree remove {{ worktreeRoot }}/<owner>/<repo>/scratch-worktree-test
git branch -D scratch-worktree-test
```

## 4. Report

```text
New worktrees now set themselves up: the scratch worktree had .env.local, its packages and
its agent files without a manual step.

- /home/ada/projects/widget-api/scripts/init-new-worktree.mjs
- /home/ada/projects/widget-api/.githooks/

1. The hooks were off in this clone; core.hooksPath now points at .githooks.
2. The script now also copies .sous/.env.local, which it was missing.
3. ~/worktrees is in Claude Code's additional directories.
```

## Source for this Skill

This skill comes from the `workflow/worktrees` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
