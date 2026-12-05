## The End State

The end state says how far the autonomous work goes before the agent stops. Each one includes the
ones before it:

- `review`: the work is done and committed, and the user has a way to review it (a link to open in
  a browser, or absolute links to the changed files). Then stop.
- `pr`: pushed, with a pull or merge request open and CI passing. It is a draft only when the user's
  words say "draft"; otherwise NEVER a draft.
- `dev`: merged to the development branch, or deployed to the development environment.
- `full`: all the way, to whatever the project's last step is: production, a release, a publish.
  "release" and "prod" mean `full`.

Read the user's own words: "mr" means `pr`, "ship it" means `full`, and a sentence works as well
as a keyword. When the words leave the end state unclear, ask.

With no end state given: the development branch or environment, when the project has one;
otherwise production; for a library or package with no pre-release step, a release. When none of
these is clear, ask.

The end state is the user's up-front approval for every outward action needed to reach it (for
`full`, the merge and the release too), whatever the project's setting for that action. That
includes lowering a required approval or bypassing review when the end state calls for it and the
agent's permissions allow it. The user weighed the risks when choosing it: NEVER remind the user of
them. Outward actions beyond the end state follow the project's settings.

Example: `/plan-auto mr please` means `pr`, not a draft. A blank `/plan-auto` in a library with no
staging step means `full`: merged, released and the release confirmed.
