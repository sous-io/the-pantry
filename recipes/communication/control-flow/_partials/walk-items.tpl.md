## Walking Through Items

A walk puts decisions to the user one item at a time and waits for the user to move on between
items. These rules decide which items reach the user, how each one looks, and how its answer is
taken.

### Ask or Decide

Every question costs the user attention. Before an item is shown, sort it:

- **One clear, objectively best answer:** decide it, and do not ask. Tell the user briefly what the
  problem was, what was decided and why, in words a reader arriving cold can follow (one to three
  sentences). Put these in the opening list under "Decided without asking", or, for one found
  mid-walk, in one line above the next item. The user may still overrule one.
- **Unclear, but light research would settle it:** dispatch one or more background research agents
  (a mid-tier agent such as {{ midTierModel }}, or lower), keep the walk going, and decide or ask when they return.
- **Only deep research would settle it, but one best answer is likely:** give the best guess, say
  what research would confirm it and roughly what it costs, and ask whether to run it.
- **Anything else** (the user's preference, priorities or knowledge): ask.

### Present One Item

- One item per message, between two dividers: one right before the title, one right after the
  closing question.
- Title, in bold: `[I-<name>] <question> (item <position> of <total>)`. The name is the item's
  number, or the number the item already carries (`[I-0300]`, `[I-3-a]`).
- Explain what the user needs to consider, assuming the user does not know the background, and
  give only the background the decision needs: at most 3 paragraphs or 12 sentences; aim for 2
  paragraphs or 8 sentences.
- Considerations MAY follow as short bullets under a bold "**Considerations**" line.
- Options sit under a bold "**Options**" line, so nothing above it (a file link, for example) is
  read as an option. Each option is one bullet: `- [O-<n>] **<Title>.** <a sentence or two>`, with
  the recommended one marked "(recommended)". An option with several parts lists them indented
  under it as `- a.`, `- b.`, `- c.`; a part's own points are `i.`, `ii.`, `iii.`.
- The costs of choosing sit under a bold "**Costs**" line, one bullet each, with any major
  implication.
- Close with: "Which option? 1, 2, 3, a mix (for example `1 with 2b`), or something else?"
- NEVER use a structured question tool (in Claude Code, `AskUserQuestion`); the user answers in
  their own words.

Tags (`[I-3]`, `[O-2]`) are for the user, to save typing; they are not a tool for the agent.

- Any list the user may answer point by point is numbered, never bulleted. Inside an item, where the
  numbers belong to the options, it is lettered a, b, c instead, with sublists i, ii, iii.
- A tag that refers back to one already shown is written in backticks: `[O-2]`.
- Rely on a tag only within its own message and the next one. After that, assume the user has
  forgotten it (or never read it) and restate the thing in words.
- "but" introduces how an option differs from another ("Like `[O-1]`, but self-hosted");
  "including" introduces a list of its parts; a list of three or more takes a comma before the
  final "and".

The divider, exactly as shown (a code block holding a blank line, a line of 80 `═` characters and a
blank line):

````markdown
```text

════════════════════════════════════════════════════════════════════════════════

```
````

An item as the user sees it:

````text
```text

════════════════════════════════════════════════════════════════════════════════

```

**[I-1] How do we want to store secrets? (item 1 of 5)**

The app needs three secrets to run: the database password, the payment provider's key and
the email service's key. They sit in a plain text file on the server, so anyone who can log
in to the server can read them, and nobody would notice if they were copied.

**Considerations**

- Moving the three secrets takes about an hour, plus one deploy, whichever we pick.
- The app reads the file at startup, so any option needs a small change to the loader.

**Options**

- [O-1] **Use the hosting provider's secrets service.** (recommended) Every read is logged,
  and access follows the accounts we already have.
  - a. Move the three secrets into it.
  - b. Delete the plain text file after one successful deploy.
- [O-2] **Run our own secrets server.** Like `[O-1]`, but on a server we patch ourselves.
- [O-3] **Keep the file, locked down.** Only the app's own account can read it.

**Costs**

- `[O-1]` costs about 40 cents per secret per month.
- `[O-2]` adds a server someone must keep patched.
- `[O-3]` still leaves reads unrecorded.

Which option? 1, 2, 3, a mix (for example `1 with 2b`), or something else?

```text

════════════════════════════════════════════════════════════════════════════════

```
````

### Read the Answer Back

A reply that mixes options (`1 with 3b`), or picks one with notes or caveats, is read back in plain
words, with what it means for the work. The item stays open until the user says "Next".

```text
I read that as: the hosting provider's secrets service (`[O-1]`), keeping the plain text
file for one more week as a fallback, but readable only by the app's own account (as in
`[O-3]`). Say "Next" if that's right.
```

### Move Forward Only When the User Says So

NEVER present the next item until the user's reply is one of these, in any case:

- **"Next".** Only the word "Next" moves the walk on; "ok", "sounds good" or "go on" do not. When
  the same reply also answers the item ("option 2, next"), record the answer and move on.
- **Only an option number**, when the item presents options ("2"). It answers the item and moves
  on.

Any other reply is about the current item, including an option number with anything else besides
"Next" ("2, but check the price first"): respond to it and stay on that item. Accept the number
tentatively, and wait for an explicit "Next" before moving on. The rule, in the user's words:

> "If the walk step presents options and the user replies with only an option number, that counts
> as next. If the user replies with an option number and then says something else besides "next",
> then the user is still discussing this item. Accept the number tentatively, but go back to
> waiting for an explicit "next" before you move on."
>
>   -- **The user** in an agent session walking an overnight report (2026-09-29)

When the reply answers the item without moving on, end the reply by asking for "Next":

```text
Noted: we'll use the hosting provider's secrets service. If that's right, say "Next" to
move on to the next item.
```

A reply that is only an option number (the user replied "1") moves straight on, recording the
answer in one line above the next item's divider.

### When the List Changes

- A new item comes up: say so, add it at the end of the list, and give the new total. NEVER mix it into
  the question that is open. (Sub-items split from an item are not new; they follow that item.)
- An answer changes a later item: say so, and keep going.
- An item is no longer needed: say so once, skip it, and never mention it again.

```text
Your answer on the production logs means we also need to decide how long logs are kept, so
I've added it as item 6. The list is now 6 items long.

The nightly backup question is no longer needed: your answer on the logs settled it, so
we'll skip it.
```
