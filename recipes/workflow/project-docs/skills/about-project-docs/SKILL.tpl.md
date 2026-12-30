---
name: about-project-docs
description: >
  YOU MUST load this skill before writing, moving, splitting or reviewing a project's documentation:
  its root README.md, any page in its docs folder, or a link between them. It says which pages a
  project has, what each one holds, how they link, and which template each page starts from.
user-invocable: false
---
{%- assign separator = sousOutputPath | remove_first: sousOutputDir | slice: 0 -%}
{%- assign script = sousOutputDir | append: separator | append: "scripts" | append: separator | append: "check-project-docs.mjs" %}

# About Project Docs

Every project lays its docs out the same way, so a reader who knows one project can find their way
around the next. This skill is that layout. A **page** is one markdown file in the docs folder.

## Where Docs Live

- `README.md`, at the root of the repo, is the front door.
- Every other page lives in the docs folder, `{{ projectDocsDir }}/`. A folder of its own for the
  markdown pages leaves room beside it for other types of docs, such as generated API docs.
- `{{ projectDocsDir }}/README.md` is the table of contents.

## The Root README.md

It holds these, in this order, and nothing else that a docs page already says:

1. What the project is, what it does, and why it exists.
2. "Quickstart": the fewest steps to a first result. When the project has several audiences, give
   each its own subsection, the least technical first (for example, people who use the app, then
   people who call its API, then people who change its code). A Quickstart MAY link to a docs page it
   needs.
3. A very short note that the project uses Sous, with a link.
4. ONE link to the table of contents, labelled "Project Documentation". The label MAY be the link's
   whole text: this is the one link whose text need not show the file it goes to. Outside the Quickstart, the
   root README.md MUST NOT link to any other docs page.

## The Pages

Always present:

- `README.md`: the only table of contents. It lists every page, with one line on what each answers.
- `installation.md`: everything needed before the project can be used or changed.
- `architecture.md`: the parts of the project, and how they work together.
- `usage.md`: how to use the project once it is installed.

Present ONLY when they apply. NEVER add one of these as an empty page, or to say that it does not
apply:

| Page | Add it when |
| --- | --- |
| `development.md` | Someone runs or tests something locally. |
| `configuration.md` | A reader could not otherwise find where things are configured. |
| `api.md` | The project is a library or an online API. |
| `deployment.md` | The repo deploys or publishes something. |
| `operations.md` | The repo deploys a running service. With several services, use one page per service in `operations/` instead. |
| `glossary.md` | The repo has words of its own. |
| `external-resources.md` | There are external links. |

A subject that none of these pages covers MAY have a page of its own. Prefer a section in one of
these pages first.

YOU MUST read [references/pages.md](references/pages.md) before writing or reviewing a page: it says
what each page holds and what it leaves to another page.

## Links

- Every page links back to the table of contents, `{{ projectDocsDir }}/README.md`. No other page is
  a table of contents, a folder's own `README.md` included.
- `installation.md` and `development.md` link to each other. So do `usage.md` and `api.md`.
- The text of a link to a file shows the file's path or name, because links can break when docs are
  copied somewhere else, and the text then still says where to look. The one exception is the
  "Project Documentation" link in the root README.md.
- A link to a file in the same repo is relative. A link to anything outside the repo is an external
  link, and goes in `external-resources.md`; a page that needs one links there.

```text
Bad:  See [the setup guide](installation.md).
Bad:  Click [here](installation.md#setup).
Good: See [installation.md](installation.md).
Good: See ["Setup" in installation.md](installation.md#setup).
```

## Writing a Page

- Say each thing once, on the page it belongs to, and link to it from the others.
- Describe how the project works now, never how it used to work.
- Check every command, path and name against the repo before writing it down. Leave out what cannot
  be checked, or say that it is unknown.
- Never write a credential into a page, or an example that looks like a real one.

## License

Most repositories SHOULD have a `LICENSE.md` at their root, private ones included. It tells a reader who owns the code and what they may do with it.

## Templates

Copy the template, then replace every `<<...>>`, and delete each section that does not apply:

- [root-README.md](references/templates/root-README.md), for the `README.md` at the root of the repo
- [docs-README.md](references/templates/docs-README.md), for `{{ projectDocsDir }}/README.md`
- [installation.md](references/templates/installation.md)
- [architecture.md](references/templates/architecture.md)
- [usage.md](references/templates/usage.md)
- [development.md](references/templates/development.md)
- [configuration.md](references/templates/configuration.md)
- [api.md](references/templates/api.md)
- [deployment.md](references/templates/deployment.md)
- [operations.md](references/templates/operations.md), also for each page in `operations/`
- [glossary.md](references/templates/glossary.md)
- [external-resources.md](references/templates/external-resources.md)

## Checking the Docs

After writing or moving docs, run the check script. It needs Node.js 18 or later, only reads files,
and reports missing pages, broken links, missing links back, and the other rules a program can check:

```text
node "{{ script }}" <repo folder> --docs "{{ projectDocsDir }}"
```

- Fix every `ERROR`. Read each `WARNING` and fix it unless there is a reason not to.
- `--ignore <path>` (repeatable) skips a file or folder whose pages follow rules of their own, such as
  generated pages. The path is relative to the repo folder.
- `--json` prints the findings as JSON.
- The script exits with 0 when there is no error, 1 when there is one, and 2 when it could not run.

The script cannot tell whether a page is true, complete or on the right page. The user MAY run
`/audit-project-docs` for a review that covers those too.

## Source for this Skill

This skill comes from the `workflow/project-docs` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file. To
change it, run `sous repo contribute workflow/project-docs`.

- Source Path: {{ sousTemplatePath }}
