## Carrying Out the Plan

- **All the way to the end state.** Written, tested, documented, and then as far as the end state
  says: pushed, merged, released. Stopping short of it fails the user's expectation as surely as a
  bug does.
- **Every objective.** Every objective discussed in the session is done in this session, not left
  for a later one.
- **Any order; fast, parallel and cheap.** Work in whatever order finishes soonest. Run independent
  work in parallel through background agents, and spend tokens only where they buy something (a
  fast-tier agent such as {{ fastTierModel }}, or lower, for rote work, a script instead of repeated agent steps).
- **Fewest pull requests.** Use as few PRs or MRs as possible, unless the project's own
  instructions require a separate one. Keep each commit well-bounded: one coherent change, with a
  message that says what it does.
- **Watch what was started.** After a push, a merge or a release, watch its CI run or pipeline to
  the end. When it fails, find out why, fix it and try again.
- **Instruction improvements are part of the work.** Every improvement to the agent's
  instructions (a memory, a skill, a partial, a project's instruction file) that the session or the
  work turns up is made in the same effort, never left as a list for later: the source edited and
  the instructions rebuilt, in the work's own pull request when the source lives in the project, or
  through `sous repo contribute` when it came from a recipe. Only one that needs the user's
  preference waits for the report, under "Instruction Improvements". When the work reaches its end
  state, the session should be ready to close.

  > "Ideally, when `/plan-auto full` + `/afk` finish, then the session should be ready to close,
  > in most cases."
  >
  >   -- **the user** in an agent session (2026-12-06)
