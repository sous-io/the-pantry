---
name: audit-project-docs
description: Check a project's docs against the standard layout (its pages, links and contents), report what is wrong, and fix what the user approves.
argument-hint: "[repo folder or page]"
disable-model-invocation: true
---
{%- assign separator = sousOutputPath | remove_first: sousOutputDir | slice: 0 -%}
{%- assign script = sousOutputDir | append: separator | append: ".." | append: separator | append: "about-project-docs" | append: separator | append: "scripts" | append: separator | append: "check-project-docs.mjs" %}

# Audit a Project's Docs

What to audit: $ARGUMENTS

If nothing is named above, audit the whole repo that holds the current working directory. Name the
target in the first line of the reply.

The agent performing this command MUST load `about-project-docs` first, and read its
`references/pages.md`.

## Steps

1. **Run the check script**, and keep its findings:

   ```text
   node "{{ script }}" <repo folder> --docs "{{ projectDocsDir }}"
   ```

2. **Review what the script cannot judge.** Read the root README.md and every page. For more than a few
   pages, delegate the reading to a background agent (a mid-tier agent such as {{ midTierModel }}), and
   have it load the same skill. Look for:
   - a statement, command, path or name that the repo shows to be wrong;
   - something on the wrong page, or said on two pages;
   - a page that does not apply to this repo, or one that applies and is missing;
   - a Quickstart that skips an audience, or does not put the least technical one first;
   - docs kept elsewhere in the repo that belong in `{{ projectDocsDir }}/`.
3. **Report**, and change nothing yet. Every finding gets a number, what is wrong, and the fix. Leave
   out a warning that has a good reason to stay.
4. **Fix** what the user approves, from the skill's templates. Then run the script again, until it
   reports no error.

## Report

```text
I audited the docs of widget-api. They have 3 problems. Say "fix them", or name the ones to fix.

- /home/ada/projects/widget-api/docs/markdown/

1. usage.md does not exist. I would write it from the three tasks that are now in the root README.md.
2. installation.md asks for PostgreSQL 14, and compose.yaml starts PostgreSQL 16. I would correct the
   page.
   - /home/ada/projects/widget-api/docs/markdown/installation.md:12
3. architecture.md links to queue.md, which does not exist. I would remove the link.
   - /home/ada/projects/widget-api/docs/markdown/architecture.md:31
```

@~communication/plain-speech/_partials/speak-plainly.md
@~communication/agent-conduct/_partials/reporting-back.md

## Source for this Skill

This skill comes from the `workflow/project-docs` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file. To
change it, run `sous repo contribute workflow/project-docs`.

- Source Path: {{ sousTemplatePath }}
