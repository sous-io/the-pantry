# the-pantry

{% comment %}
Sous compiles this file, and every other file under `.sous/memories/`, into the
instructions your coding tool reads in every session. Edit it and run `sous build`.
{% endcomment -%}

This is `sous-io/the-pantry`, the official sous recipe repository. It publishes recipes: versioned
bundles of agent skills, memories and partials that sous installs into the projects that subscribe
to them. It replaces `sous-io/sous-recipes`, and started with every recipe from there, each raised
one patch version.

## Recipe Repositories Are Part of Sous

Writing a recipe, raising its version, checking a change, proposing it and releasing it all work
here exactly as they do in any other sous recipe repository. How a recipe repository works is part
of sous itself, so the sous core skills teach it, and they are the official source of truth for it.
This file does not repeat them. The agent MUST load these before changing anything here:

- `about-sous-repos`: a recipe repository as a whole; the repo manifest, namespaces, the published
  data, release tags, what happens to a pull request and a merge, and proposing a change.
- `about-sous-recipes`: one recipe; its manifest, how its version is raised, its variables, its
  contents, its dependencies and its partials.
- `about-agent-skills`: how a skill is written, including the rules every new skill follows.
- `about-liquid-templates`: the template syntax in `.tpl.` files.

This repository is also a sous project: the memories file and `.claude/skills/` are build output,
compiled from the sources in `.sous/`, so `sous build` is required after cloning. Edit those
sources, never the compiled copies. This file is `.sous/memories/project.tpl.md`.

Never write `$` followed by a digit in a skill or anything a skill includes: Claude Code replaces
`$0`, `$1` and so on with the command's arguments.

## The Core Skills Are Not Here

The core skills (`core/sous-skills`) are published by the `sous-io/sous` repository itself, under
`recipes/core/sous-skills/`. A change to them is proposed there, never added here.

## Working in This Repository

These points come from building recipes here. They are not in the core skills yet; the ones about
sous in general SHOULD be proposed to `sous-io/sous` for its core skills, and removed from here once
they land.

- **This repository is public.** Every recipe, commit and pull request here is public, so examples
  use fictional people, projects and paths (such as `/home/ada`), and a ruling quoted from a
  session is attributed to "the user, in an agent session (date)".
- **A new recipe is listed twice:** under `recipes` in `sous.repo.yaml`, which publishes it, and in
  the recipe table in `README.md`, which tells people it exists.
- **Check before pushing.** `sous repo release --check` validates every manifest and names the
  versions that will publish. A push to `main` runs the release workflow, which cuts the tags and
  commits the published data under `published:` in `sous.repo.yaml`; a version is published once its
  workflow run has succeeded and its tag exists on the remote.
- **An unreleased recipe cannot be subscribed to,** even from a project that links this checkout,
  because `sous subscription add` looks recipes up in the published data. To check that its
  templates render before the release, render them with LiquidJS (the `liquidjs` package from npm,
  installed in a scratch folder, with `strictVariables: true`), passing the variables they use. The
  sous package is a single bundled file and exports no Liquid engine, so sous's own tags and filters
  are not available this way; a template that uses them is checked by subscribing a scratch project
  once the recipe is released.
- **Templates:** `sousHome` (the user-level sous folder) is in scope in every template, and
  `getFiles` on a folder that does not exist yields an empty list, so a memory can count files
  that may not exist yet. No variable names a skill's compiled output folder, so a skill locates
  the scripts it ships relative to its own folder at run time.
- **A recipe that ships code** keeps it dependency-free where it can, as ES modules beside a
  `package.json` holding `"type": "module"`, and states its runtime in an `x-requires-node` key.
  Nothing exports a recipe's secret variable into the agent's environment, so a script that needs
  one reads its environment variable first and then the project's `.sous/.env.local`.
- **Rehearse before writing.** A recipe that drives an interactive workflow is best run through
  with the user several times in a scratch folder outside this repository, recording each ruling as
  it is made, and written up only once the flow has settled.

## This Repository Is the Model for Every Recipe Repository

`sous repo init` creates a new recipe repository, and this repository is the model it follows: a new
repository should be as complete as this one, minus the recipes and the Omakase/House subscription,
which is this repository's own choice. An improvement to a root-level file or to `.sous/` here SHOULD
also reach `sous repo init` in `sous-io/sous`, and an improvement to what `sous repo init` writes
SHOULD come back here.
