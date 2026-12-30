---
name: walk
description: Go through everything that still needs the user's input, or a named topic, one item at a time, waiting for the user to move on between items.
argument-hint: "[what to walk through]"
disable-model-invocation: true
---

# Walk Through It, One Item at a Time

The user wants to go through something one item at a time instead of reading it all at once.

What to walk through: $ARGUMENTS

@~communication/control-flow/_partials/arguments-or-context.md
@~communication/plain-speech/_partials/speak-plainly.md
@~communication/agent-conduct/_partials/respect-the-users-time.md
@~communication/agent-conduct/_partials/quote-sources.md

## Build the List

With nothing named above, the material is everything in roughly the last 10 turns that still needs
the user's attention or input, whoever raised it.

Break the material into items. Each item is roughly one question the user needs to answer; split an
item that holds two questions. Name the items 1, 2, 3, and so on; when the items already carry their
own numbers (task files named `0300-...`, for example), use those numbers as the names. Settle what
needs no question first ("Ask or Decide", below). Show the whole list first, tags and titles only,
then anything decided without asking, and say that the walk waits for "Next" (or a reply that is
only an option number) after each item.
In the same casual sentence or the next, state the walk's action policy (see "Discussion or
Action"):

```text
We'll walk through 5 items. I'll wait for "Next" after each one; a reply that's only an
option number also moves us on. We're just discussing
these; I won't change anything unless you tell me to, now or, more likely, once we've
been through every item.

- [I-1] How do we want to store secrets?
- [I-2] Who can read the production logs?
- [I-3] Do we keep the nightly backup job?
- [I-4] What happens to accounts that have not logged in for a year?
- [I-5] Which regions do we deploy to?

Decided without asking:

- [D-1] Log timestamps move to UTC. The servers disagree on time zones, which garbles every
  incident timeline, and nothing reads local time.
```

## Discussion or Action

A state-changing action is anything that changes something outside the conversation: editing a
file, committing, pushing, posting a comment, opening an issue. A background agent is a separate
agent session started to do a piece of work while the conversation carries on.

- By default, the walk is discussion only, like `/opine`. The agent MUST NOT take a state-changing
  action during it.
- Research and reads are allowed. Dispatch research to a background agent the moment the need
  appears, and keep the walk going.
- In a discussion-only walk, act after the last item, or earlier only when the user explicitly says
  to act now.
- The user MAY ask for actions after each item, or after each item and each sub-item. Then act
  through background agents as each one is answered, so the walk keeps moving, and report each
  result briefly when it arrives.
- Under a policy that acts after each item (or sub-item), every time the agent asks or reminds the
  user to say "Next", it MUST also say what action it will take, or start, before the next item is
  shown. Name the concrete action, not a generic "actions".
- If the user changes the policy mid-walk, say so in one line and follow the new policy. What
  happens to the items already answered depends on the user's words:
  - When the user limits the change to later items ("from now on", "from here on" or similar), only
    items answered after the change are acted on as they come; the items already answered keep
    waiting for the end of the walk.
  - Otherwise ("let's act after each item", with no such limit), act now on every item already
    answered too, then on each later one as it comes.

  The rule, in the user's words:

  > "If I explicitly indicate that act should only apply "from now on", then do as I say. I mean,
  > that's pretty direct. If I don't explicitly say "from now on" or "from here on" or similar,
  > like if I say "let's act after each item", then the default is to act on all previously
  > answered items."
  >
  >   -- **The user** in an agent session walking an overnight report (2026-09-29)

Other policy lines for the opening list:

```text
As we finish each item, I'll hand it to a background agent to carry out, so we can keep going.
```

```text
I'll act on each item and each sub-item as we finish it, through background agents.
```

A policy change mid-walk, limited by the user to later items ("from here on, act after each
item"):

```text
Got it: from here on, I'll act on each item through a background agent as we finish it.
Items 1 and 2 are still waiting for the end of the walk.
```

A policy change mid-walk with no such limit ("let's act after each item"):

```text
Got it: I'll act on each item through a background agent as we finish it, starting now
with the two you've already answered. One agent is moving the three secrets into the
hosting provider's secrets service (item 1), and another is limiting the production logs
to the on-call engineer (item 2).
```

@~communication/control-flow/_partials/walk-items.md

### Under a Policy That Acts

Under a policy that acts after each item (or sub-item), every reply that asks for "Next" also names
the action that will start before the next item is shown:

```text
Noted: we'll use the hosting provider's secrets service. If that's right, say "Next" to
move on to item 2. As you asked, before I show item 2 I'll dispatch a background agent to
move the three secrets into the hosting provider's secrets service.
```

A reply that is only an option number moves straight on, and the line recording the answer also
names the action just started ("I've dispatched a background agent to move the three secrets.").

@~communication/control-flow/_partials/walk-splitting.md

The walk is on item 3 of 5, and item 3 turns out to hold three questions:

````text
Item 3 is really three separate questions, so I've split it into items 3-a, 3-b and 3-c,
right after item 3. The list is now 8 items long.

Remaining:

- [I-3-a] Do we keep a nightly backup at all?
- [I-3-b] How long do we keep each backup?
- [I-3-c] Who is told when a backup fails?
- [I-4] What happens to accounts that have not logged in for a year?
- [I-5] Which regions do we deploy to?

```text

════════════════════════════════════════════════════════════════════════════════

```

**[I-3-a] Do we keep a nightly backup at all? (item 4 of 8)**

We back up the database every night and keep the copies on a separate server. Nobody has
restored from one in two years, and the job costs about 30 dollars a month to run.

**Options**

- [O-1] **Keep the nightly backup.** (recommended)
- [O-2] **Stop it.** Rely on the hosting provider's weekly snapshot instead.

**Costs**

- `[O-1]` costs about 30 dollars a month.
- `[O-2]` could lose up to a week of orders in a failure.

Which option? 1, 2, a mix (for example `1 with 2b`), or something else?

```text

════════════════════════════════════════════════════════════════════════════════

```
````

## Finish

After the last item, give a numbered recap: each item's title and what the user decided, one line
each, with a split item's sub-items listed under it. Anything the agent decided or proposes itself
goes under a heading of its own, with the numbers carrying on, and never among the user's decisions.
In a discussion-only walk, then ask whether to act on the decisions, and take no action until the
user says so.

```text
That was the last item. What you decided:

1. Secrets: move them to the hosting provider's secrets service.
2. Production logs: only the on-call engineer can read them.
3. Nightly backup:
   - 3-a. Keep it.
   - 3-b. Keep each backup for 30 days.
   - 3-c. Tell the on-call engineer when one fails.
4. Inactive accounts: lock them after a year, delete them after two.
5. Regions: us-east and eu-west.

What I propose, which you have not decided:

6. Log timestamps: move them to UTC.

Say "go" and I'll carry these out.
```

## Source for this Skill

This skill comes from the `communication/control-flow` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
