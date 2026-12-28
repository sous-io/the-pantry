# Changing the Data

This file is for an agent about to change the data that the `knowledge-stores.mjs` script reads,
or about to propose a change to it.

The data is expected to be imperfect, in its first release and in every later one. You are invited
to propose improvements: a label that is missing, a store that should match a search and does not,
a note that misleads, a sentence that is unclear. A good proposal holds three things:

1. The command you ran, exactly.
2. The store you expected the answer to give, or to leave out.
3. Why you expected it, and, when you can, the change to the data that would make the answer right.

Give the proposal to the user. The user decides whether the change is made.

## What the Data Files Hold

The data is four plain JavaScript modules in `scripts/data/`. The script imports them; nothing else
builds them. The exact shape of every field, with a comment on what it means, is in
`scripts/types.ts`.

- `labels.mjs` exports `labels`: every label, with its other names, its notes, its relationships
  to other labels, and the properties it applies to every store that carries it.
- `stores.mjs` exports `stores`: every store, with its name, its two-part description, its kind,
  the labels it carries and the labels it must not be used for, its other names, its examples, and
  its own notes.
- `relationships.mjs` exports `relationships`: every relationship between two stores, each with
  its type and the note that gives its reason.
- `kinds.mjs` exports `kinds`: one entry for each kind of store (a place, a part of a place, a
  format), with the notes every store of that kind is given.

Two more files sit beside the data:

- `scripts/settings.mjs` holds the numbers the script uses, such as how many matches count as too
  many.
- `scripts/sous-variables.tpl.mjs` reads this project's settings when the project is built. It
  holds one line for each store, which reads that store's variable.

A fact about one project never goes in the data. The data says what every store is in every
project ("Secrets manager", never "1Password"). A project describes its own implementation of a
store through that store's variable, such as `storageTypeSecretsManager` (`STORAGE_TYPE_SECRETS_MANAGER`
in the project's env file), and switches store types off through `excludedStorageTypes`
(`EXCLUDED_STORAGE_TYPES`). Both are answered with `sous vars ask --answer <name>=<value>`.

## The Rules for Writing the Data

Check every change against this list.

1. A label is a claim an agent can actually know about its information. For example,
   `this-project` ("the information applies to this project") and not "the information applies to
   this project and to no other".
2. Each end of a question gets its own positive label: `this-project` and `several-projects`,
   `temporary` and `lasting`, `finished` and `still-edited`. A store carries every end it holds.
   `public` and `personal` have no opposite on purpose; an agent rules those stores out with a
   search exclusion.
3. A store carries a label only when the label is true of the store in every common implementation.
   For example, the issue tracker is not `temporary`: a closed issue stays.
4. A part of a place carries only the labels that make it more specific than its place, and at
   least one such label. A doc block does not carry `this-project`; the code it lives in already
   does.
5. A label's note is written as a statement about any store that has the label, so that the note is
   true wherever the label is applied.
6. Every sentence names its subject. No "it" stands for the information or for the store. A
   label's three description sentences open with fixed words: "The information is", "The
   information is NOT", and "This store".
7. A label has one definition, stated word for word in all three of its sentences, changed only as
   far as grammar needs for "is", "is not" and "holds".
8. Every line in one block of an answer is about the same thing. For example, every line at the top
   of an answer is about the information, the line for an excluded label included.
9. A label's note uses only words that the label itself defines. When a note needs another word,
   the note belongs on the store, or the label has the wrong name.
10. A label names what an agent actually knows ("the user said this is never broken, so it is a
    law"), never a made-up property such as "no exceptions".
11. A note never names another store and never points to a position in an answer ("see store 2").
    A pointer from one store to another is a store relationship. An ordinary word that is part of
    a store's name is fine: a note on "Commit Messages" may say "commit".
12. Stores and labels can both carry any type of note, and each note is worded to read correctly
    under the heading of its type. The exception: a "must use" note is written on a store, never on
    a label, lists in `whenAll` the labels that must all be in a search, and is only for a case
    where those labels leave no real choice.
13. A reason is given once. When two notes from one label would give the same reason, only one of
    them keeps it.
14. A label's display priority moves in a few fixed steps (for example +100, -100, -500), never in
    fine-grained numbers.

A store's description is two sentences. The first says what the store is, the same for every
project ("This is ..."). The second, `usualForm`, says what the store usually looks like ("It is
often ..."). Neither sentence holds an instruction; an instruction is a usage-rule note.

A new store needs two more lines besides its entry in `stores.mjs`, or no project can describe it:

- a variable in the recipe's `sous.recipe.yaml`, named `storageType` and the key in PascalCase
  (`storageTypeSecretsManager`), with `env` set to `STORAGE_TYPE_` and the key in upper snake case,
  declared like the others so that Sous never asks about it, and worded as "The Question a Person
  Reads" below says;
- a line in `scripts/sous-variables.tpl.mjs` that reads that variable.

## The Question a Person Reads

Each store's variable is a question in `sous.recipe.yaml`, and a person answers it. That person has
probably never heard of this recipe, does not know what a "store" is, and may see only this one
question. Ruling by the maintainer:

> "Questions should imbue an understanding of what they're describing and the questions should be
> designed for humans, who probably have no idea what the question even is."
>
>   -- **Luke Chavers** in an agent session (2026-12-19)

So every question is written for that one store, never from a shared sentence with the store's name
filled in:

- `prompt` asks about the person's own work, in everyday words. It does not say "store", "store
  type" or "label".
- `description` has three short paragraphs: what the thing is, with an example; what agents will do
  with the answer; and what happens when the question is skipped, or who can skip it.
- `example` is a real answer in a few words, with a place in it. It is not a full sentence: the
  script prints it after "In this project:".

For example:

```yaml
prompt: "Where do your services get shared settings that aren't secret?"
example: "AWS Parameter Store, in the production account, under /acme/shared/"
```

## Checking a Change

Run both checks after every change, from the `scripts` folder of the recipe's source:

- `node knowledge-stores.mjs validate` checks the data: labels and stores that do not exist,
  contradicting labels, parts with no place, "must use" notes that leave a choice, and more. It
  prints numbered errors and warnings, and exits with code 1 when it finds an error.
- `node --test` runs the unit tests in `scripts/test/`, including the check that the script still
  prints each approved example exactly. The tests are in the recipe's source only; a project's
  installed copy of the skill does not have them.

Then run the search that showed the problem, and check that the answer is now right.

## Making a Change Last

The copy of this skill in a project is build output. Every `sous build` overwrites it, so a change
made there is lost, and no other project receives it. A change reaches the recipe's source through
`sous repo contribute workflow/knowledge-storage`, which links a working copy of the recipe for this
project's builds and proposes the change when finished. The agent doing this MUST load the
`about-sous-repos` skill first, for the steps, and the `about-sous-recipes` skill for how far to
raise the recipe's version.
