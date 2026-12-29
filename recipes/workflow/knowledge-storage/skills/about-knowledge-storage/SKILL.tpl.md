---
name: about-knowledge-storage
description: >
  YOU MUST load this skill when deciding where to keep a piece of information whose place is not
  obvious, when looking for where something is recorded, and before changing the data of the
  knowledge-stores.mjs script (its stores, labels or relationships).
user-invocable: false
---
{%- assign separator = sousOutputPath | remove_first: sousOutputDir | slice: 0 -%}
{%- assign scriptsDir = sousOutputDir | append: separator | append: "scripts" -%}
{%- assign script = scriptsDir | append: separator | append: "knowledge-stores.mjs" -%}
{%- assign dataDir = sousTemplateDir | append: "/scripts/data" -%}
{%- getFiles labelFiles root=dataDir include="labels.mjs" import="labels" -%}
{%- assign labelFile = labelFiles | first -%}
{%- assign allLabels = labelFile.labels %}

# About Knowledge Storage

Choosing when and where to store particular types of information is VERY important.

In this skill, a **store** is one kind of place where information can be kept, such as the docs, the
issue tracker or the secrets manager. A **label** is a word that describes information, such as
`secret` or `this-project`. Each store carries the labels that are true of it.

## Ask the Librarian First

First, if you're not the `the-librarian` subagent, but that agent is available on this project, you
should just call that agent with a few paragraphs explaining what you need to store and it will tell
you the best place. Call `the-librarian` the same way when you need to find where something is
stored: explain what you are looking for, and `the-librarian` tells you where to look.

## The Script

Deciding where to store knowledge usually involves some amount of subjectivity. To make that
decision as objective and deterministic as possible, this skill includes a script that you can
execute:

```text
node "{{ script }}" where <label> [<label>...] [--exclude <label> [<label>...]]
```

For example, for a rule that every agent session in this project needs:

```text
node "{{ script }}" where rule this-project every-session
```

How to use it:

- Pass the labels that describe what you have or what you are looking for. The same search serves
  both: storing a piece of information and finding where one is kept.
- A search exclusion (a label after `--exclude`) rules out a kind of place: every store that has
  that label is left out. It is not how you say "no" about your information. For example, a secret
  that several projects use is described by `secret several-projects`. Adding
  `--exclude this-project` would also rule out every store that holds both kinds, the secrets
  manager among them. The usual exclusions are `--exclude public`, for information that must not
  go anywhere the public can read, and `--exclude personal`, for information that must not go in
  a store that belongs to one person.
- Leave out a label you are not sure of. A label you pass that is wrong for the information leaves
  out the stores that would have fit.
- Say which project the information is about, not who reads it. An explanation of how one project
  works is `this-project`, even when agents in many other projects need it: the explanation stays
  with the project it explains, and a recipe can carry a copy of it to the others. An explanation
  that no single project owns is `several-projects`.
- Run one search for each separate piece of information.
- When you are looking for something, describe it with the labels you would use to store it. The
  stores that match are the places to look. The rules for writing to a store do not apply to you
  then.

Two more commands describe one thing in full:

- `node "{{ script }}" describe-store <key>` prints everything about one store, every note
  included.
- `node "{{ script }}" describe-label <label>` prints everything about one label.

## The Labels

Each label below is followed by what passing it says about your information. A plural, and the
other names of a label, work too. An answer also shows a few labels that are not in this list, such
as `#dated`. Those labels describe a store, and you do not pass them.
{% for label in allLabels -%}
{%- if label.suggested == false %}{% continue %}{% endif -%}
{%- assign sentence = "" -%}
{%- for pair in label.notes -%}
{%- if pair[1].type == "INFORMATION_IS" -%}
{%- if sentence == "" %}{% assign sentence = pair[1].text %}{% else %}{% assign sentence = sentence | append: " " | append: pair[1].text %}{% endif -%}
{%- endif -%}
{%- endfor %}
- `{{ label.id }}`: {{ sentence }}
{%- endfor %}
{%- if allLabels == empty or allLabels == nil %}
The list of labels is missing from this copy of the skill, because the build could not read the
data. The labels are defined in:

- {{ scriptsDir }}{{ separator }}data{{ separator }}labels.mjs
{%- endif %}

## The Answer

The script's answer starts with what each label you passed made it assume about your information;
when one of those sentences is wrong, change the labels and search again. Then it lists the stores
that match, each with what the store is, why it is listed, when it fits and when it does not, and
the rules for writing to it. It may also list stores related to a match, stores that almost
matched, or labels that would narrow too many matches. When only one store is allowed, the answer
says "You don't have a choice" and names that store.

The answer names the script by its file name alone, as in `node knowledge-stores.mjs describe-store
<key>`. Run such a command with the script's full path, as above.

The script narrows the choice; you make the final choice. Choose one store whenever one store is
enough.

## When an Answer Looks Wrong

When the answer leaves out the store you expected, or lists one that is plainly wrong, tell the
user. Give the command you ran, the store you expected, and why you expected it.

## When This Project's Settings Are Missing or Wrong

This skill and its script come from a Sous recipe (a package of agent instructions that projects can
install) named `workflow/knowledge-storage`. That recipe has a large number of variables, such as
`STORAGE_TYPE_DOCS`, which let a project's users say where they keep each type of information. The
script uses those values in its answers.

Setting the variables is optional, and you should expect that most projects have overlooked them.
We don't want every question about where to store something to become an audit of those settings,
because that would cost a lot of tokens. But:

- Keep in mind that the variables may not be set. If the script's answer is generic, or does not say
  specifically where this project keeps a type of information, a missing setting may be the reason.
- If you know specifically where something is kept, and you have strong reason to believe that the
  variable for it is missing or wrong, tell the user, after you have dealt with what they asked for.
  Offer to set the variables you know about, and offer to audit the rest, so that later answers are
  more accurate. Make this offer at most once per session, and change no variable until the user
  agrees.

## When You Are a Subagent

A subagent, such as `the-librarian`, cannot talk to the user. Where the two sections above say to
tell the user something, it reports to the agent that called it instead. For a setting, it gives the
variable's name, the value it suggests, and how it knows. The agent that called it then tells the
user, and makes the offer.

## Reference Files

The data is expected to be imperfect. You are invited to propose improvements: a missing label, a
store that should match and does not, a note that misleads.

- [references/changing-the-data.md](references/changing-the-data.md): what the data files hold,
  the rules for writing them, how to check a change, and how a change reaches the recipe. Read it
  before you change the data or propose a change to it.
- [references/stores.md](references/stores.md): every store this project uses, with its labels
  and what it must not be used for. Read it only when you cannot run the script.

## Source for this Skill

This skill comes from the `workflow/knowledge-storage` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file. To
change it, run `sous repo contribute workflow/knowledge-storage`.

- Source Path: {{ sousTemplatePath }}
