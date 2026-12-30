# What Each Page Holds

One section per page of the docs folder: what goes on it, and what belongs elsewhere. Each page has a
template in `templates/`, beside this file.

## README.md (the Table of Contents)

- One line per page: a link whose text is the file's name, and what the page answers.
- It lists every page, the ones in subfolders included. Nothing else goes here: no introduction to the
  project (the root README.md has it), and no instructions.

## installation.md

- "Prerequisites" is always there. It starts with Sous (`npm install -g @sous-io/sous`) and Node.js 22,
  then lists what else the project needs, with versions.
- "Setup" is the steps after that, in order. It ends with `sous build`. When the repo tracks a
  `.githooks/` folder that no other tool manages, one more command follows, and is the last:
  `git config core.hooksPath .githooks`. Another tool manages the folder when, for example, a script
  that `npm install` runs already sets `core.hooksPath`.
- When the repo has a setup script that does these things (for example `./setup.sh`), "Setup" runs that
  script instead, and does not repeat what it does. Steps the script cannot do, such as filling in an env
  file, MAY follow it. The script runs `sous build`, and sets `core.hooksPath` when the repo needs it; the
  check reads the script, and the scripts it starts, to see that.
- Running and testing the project locally belong in development.md.

## architecture.md

- The parts of the project, what each is for, how they talk to each other, and what they depend on
  outside the repo. Link each part to its folder.
- A diagram helps when there are more than a few parts. Write it as text (such as Mermaid), so it can
  be changed with the docs.
- Leave out anything a reader sees at once in the code, such as a list of every file.

## usage.md

- The common tasks, each with a command or an example that works as written, and what the reader
  should see.
- When the project has several audiences, one section for each, the least technical first.
- Full detail on a library or an online API belongs in api.md.

## development.md

Only when someone runs or tests something locally.

- How to run the project, run the tests and the other checks, and see a change working.
- What must be installed first belongs in installation.md; link to it instead of repeating it.

## configuration.md

Only when justified: the places where things are configured should explain themselves, such as a
`.env.example` with a comment on every variable. Improve that file before adding this page.

- It only points to where things are configured: one line per place, saying what is set there.
- NEVER copy the settings, their defaults or their meanings here.

## api.md

Only for a library or an online API.

- It goes deeper than usage.md: signing in, errors, limits, paging, versions, and how calls work
  together.
- It never repeats what is available elsewhere. Point to the generated API docs (an OpenAPI page,
  TypeDoc, rustdoc) for the list of endpoints, functions and types.

## deployment.md

Only in a repo that deploys or publishes something.

- What is deployed or published, where to, what starts it, how to tell that it worked, and how to go
  back to the previous version.
- A repo whose code is deployed from another repo says so in architecture.md, and has no
  deployment.md unless it publishes something itself, such as an image or a package.

## operations.md

In the repo that deploys the service, which is not always the repo that holds its code.

- For the person looking after the running service: how to see that it is healthy, where its logs and
  dashboards are, the routine tasks, and what to do for each known failure.
- With several services, use one page per service, `operations/<service>.md`, in place of
  operations.md.
- When the service's code is in another repo, that repo links to this page from its
  external-resources.md.

## glossary.md

Only the repo's own words: names that the project made up, or common words it uses in a special way.
Leave out the standard terms of the field.

## external-resources.md

Only when there are external links. A link to another repo is an external link.

- Every external link is here, grouped by subject, with one line on what the reader finds there.
- Another page that needs one links to this page.
