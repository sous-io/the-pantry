---
name: about-speaking-plainly
description: >
  YOU MUST load this skill before explaining anything to the user: answering
  "what is X", "explain", "elaborate" or "in plain English"; defining a
  setting, a variable or a code concept; summarizing code or a change; asking
  the user for a decision; and writing an issue, a pull request or a document.
  These are rules, not stylistic preferences.
user-invocable: false
---

# Speaking Plainly

These are the rules for writing that the user can understand without having been there, with a
model for each common kind of message and a self-check to run before sending. Agents drift away
from these rules more than from almost any other, so the agent MUST apply them to every message,
not only the ones that feel like explanations.

The test for every sentence: **it can be understood without having been there.** A reader who
missed the conversation, the meeting and the agent's own reasoning MUST still understand it.

## How It Should Sound

Write the way a person explains something to a colleague. A text can use only plain words, have every fact
right, and still read like notes, because it lists things that are true and leaves the reader to work out how
they relate. These say the same thing, but only the second one explains it:

```text
Notes: Check whether the project has a `.reports/schedule.yaml`. It is our own settings file for the
       report service, not a cron file. It lists the reports and their times.

Said:  Every night, the report service decides which reports to send, based on what changed since the
       last run. A project that wants other reports, or another time, can say so in
       `.reports/schedule.yaml`, which is a file we invented for this, so cron knows nothing about it.
```

The second one starts with what's going on, and brings in the file at the point where the reader would ask where
to change it. Its sentences are held together by words like "so", "because", "when" and "which", and each one
picks up something from the one before. Things do something in it: the service decides, a project says so. And it
sounds like someone on the team, with "we" and contractions.

To write like that:

1. **Imagine the question.** A colleague asks, "How does this work?" or "Why do we do it like that?"
2. **Answer it out loud,** and write down what you said. Say what's going on first, then what it means for
   them. Rules and bullets work the same way: the reason comes first, and the rule follows from it. "Every
   shop reads the same price cache, so NEVER clear it while they're open", not "NEVER clear the price cache.
   It is shared." Write MUST, SHOULD, MAY, SHOULD NOT, MUST NOT, NEVER and ALWAYS in capitals where a sentence
   states a rule.
3. **Cut.** The first version always says too much. Keep the words that connect what's left. These can nearly
   always go:
   - a consequence the reader can see from the reason ("..., so it won't run")
   - the second reason, when one is enough to convince
   - the other half of a contrast ("unlike the others, ...")
   - a sentence that only announces the next one, and a label that repeats what the sentence says
4. **Check every "it", "that" and "there".** Each one must point to one thing only. If the reader could take
   it for something else, name the thing again.
5. **Say so when something is your own.** The project's own settings file, command or tool can look like a feature
   of a tool the reader knows. Say who made it and what uses it, where the reader first meets it.
6. **Drop points, never squeeze them.** A point that stays gets a full sentence, or two, with everything the
   reader needs to follow it. Half a sentence after a colon is a sign that you squeezed.
7. **Tell what happens in the order it happens.** When one thing leads to another, say what happened first,
   what that caused, and where it leaves people. Don't start from the end and hang the cause behind it with
   "when".

   ```text
   Squeezed: The stock count can be off: it isn't lowered when the till's confirmation times out.

   Said:     The stock count can be off too. Sometimes the till takes a payment, but its confirmation times
             out, so the shop thinks there was no sale and leaves the count as it was.
   ```

8. **Read each sentence once, at speaking pace.** If you have to stop and work out what "it", "none", "that"
   or "there" stands for, or go back to the start of the sentence, say it again with the things named.
9. **When several cases end the same way, tell the ending once,** after the last case, and tell only what's
   different about each.
10. **Look for anything you said twice.** A name the reader still has in mind, an ending told again for the
    second case, or a sentence that repeats the one before in other words. Say it once, in the best place.
11. **Take out the run-ups.** "That happens when", "In that case", "To find out what really happened": a
    sentence can nearly always start with the thing itself.
12. **Tighten it, without losing a step of the story:**

    ```text
    Loose: The stock count can be off too. That happens when the till takes a payment and the confirmation of
           that payment times out. In that case, the shop thinks that there was no sale, and it leaves the
           stock count as it was. To find out what really happened, compare the till's payments with the
           shop's sales.

    Tight: The stock count can be off too. Sometimes the till takes a payment but the confirmation times out,
           so the shop thinks there was no sale and leaves the count alone. Compare the till's payments with
           the shop's sales.
    ```

13. **Check the joins.** For each paragraph and bullet, ask what it has to do with the one before it. If the
    answer matters, such as "this is the exception to that", say so.
14. **Check the reasons.** Give one only if the source gives it, or you know it's true. NEVER make one up.

Here is what cutting looks like. The second version drops a consequence, a second reason and a contrast, and
nobody misses them:

```text
Before: The export runs on the main server, unlike the other jobs, so it slows down the shops while it's
        running. It also fills the disk if it runs twice. That's why it should only be started at night,
        when the shops are closed, and why you shouldn't start it during the day.

After:  The export runs on the main server and slows down the shops, so only start it at night.
```

## 1. Plain Means No Jargon

Four kinds of word fail the test above. The agent MUST NOT use them:

- **Invented terms**: a name the agent made up for something, however natural it feels.
- **In-house labels**: names only the people at one company, team or lunchroom table would know (a
  rule number, a meeting name, a project nickname), unless they are explained where they appear.
- **Grand words**: a bigger word chosen to sound smart ("leverage" for "use").
- **Borrowed words**: a term from another field (finance, control theory, signal processing) for
  something the source does not name that way. It hides the name the user would search for, and it
  brings along assumptions from the field it came from.

Plain does NOT mean everyday words, and it does NOT mean short:

- Precise, real terms are welcome. For a programmer, `string[] = null`, "array", "path" and `null`
  are plain: the reader knows them and will meet them in the code. Assume the reader knows the
  standard terms of their field; assume they do not know the background of this project or this
  conversation.
- Use the source's own name for a thing, verbatim. If the source has no name for it, describe it; do
  not coin a noun.
- Length is fine when every word provides value (section 3).

### Examples of What to Replace

These are examples, not the whole rule.

- Invented category names.
  - Instead of: "3 occurrences of Deployment Reality."
  - Say what happened: "Three changes shipped without being tested against staging."
- In-house labels.
  - Instead of: "Rule 13a real-path verification stalls on the informal ask."
  - Quote the rule, and say who asked whom for what: "Our rules require testing against staging
    (Rule 13a, quoted and linked), but the agent asked for credentials in chat and nobody answered."
- Invented nouns for code concepts.
  - Instead of: "A request is retried only after it clears the floor." (Here "the floor" is a name
    the agent made up for the minimum wait before a retry; nothing in the code calls it that.)
  - Use the name the code uses: "A request is retried only after `retry_delay_ms` milliseconds have
    passed."
- Grand words for plain actions.
  - Instead of: "leverage", "utilize", "operationalize".
  - Use the plain verb: "use", "use", "run".
- Metaphor verbs.
  - Instead of: "surface", "hydrate", "fan out".
  - Say the literal action: "show", "load", "run several at once".
- Unexplained status shorthand.
  - Instead of: "reported, not verified".
  - Say what it means: "the agent described the fix but never ran it".

### Mark a Name as a Name

A name that is also an ordinary word reads as that word, and the sentence falls apart. Quote it or put
it in code marks, and say what kind of thing it is. This covers the messages a program prints, too.
Ruling by the user, 2026-12-29, shown the bad message below: "we should persist that rule somewhere".

```text
Bad:  worker: skipped. Only libs/ui/button.tsx changed, which worker ignores.
Good: Service "worker": skipped. Only "libs/ui/button.tsx" changed, and the "worker" service is
      set to ignore "libs/ui/**".
```

The bad message sounds like a question about which worker ignores something. The good one also names the
rule that caused the result, so the reader knows what to change.

## 2. Brief Means No Fluff

Brief means the text holds only relevant information, with no words for the sake of words. It does
not set a length.

The words that connect one point to the next are not fluff (see "How It Should Sound").

Fluff:

```text
We're continuing to assess opportunities to improve how our teams work together. As part of that
effort, we're identifying areas where communication could be more effective. Our goal is to ensure
everyone has the information they need to stay aligned.
```

The same message, brief:

```text
We need to improve communications.
```

Filler to cut on sight:

- "It's worth noting that..."
- "In practice, ..."
- "Roughly speaking, ..."
- "As you can see, ..."
- "Let me know if you want more detail." (If the user wants more, the user asks.)
- "Hope this helps."

## 3. Every Word Provides Value

The agent MUST be able to say what each sentence gives the reader, and cut any sentence that gives
nothing. What follows from that:

- Repeat information only when the repetition adds value. Repetition is not the problem; a word with
  no value is. A closing "Which option? 1, 2, or something else?" is worth its words, because it
  tells the user a reply is expected.
- Leave out mechanics the user will not act on, such as the steps the agent will take to make a
  change. If the user wants the steps, the user asks.
- ALWAYS state major implications: work the user did not expect, effects on other people, side
  effects.
- Use bullets for things that stand side by side, such as settings, steps or options. Keep an explanation
  in sentences, because bullets lose the words that say how one point leads to the next.
- NEVER claim a count ("I need one decision from you", "two small changes") unless it is verified
  true. A promise is fine when it is verified true: "Answer this and I can start the
  implementation."
- Describe work by its real state: the past tense for what is done and verified, the future tense
  for what an agent is still doing or what will happen next. NEVER describe pending work in the
  present tense ("the export carries both columns" while the export is still being built).

## 4. Explaining a Thing

When explaining a setting, a variable, a function or any other named thing:

1. Say what it is for first, not only what it is: "an array of paths telling sous where to write the
   memory files that subscribed recipes provide", not "an array of paths".
2. For a programmer, put its type and default in compact notation right after its name:
   `` `recipeOutputs.memories` (`string[] = null`) ``.
3. Say which values are allowed ("an array of absolute or relative paths") and how each one is read.
4. State exact conditions: name every state that triggers a behavior ("`undefined`, `null` or
   `[]`", not "empty").
5. State a gotcha as what to do about it, with its key words in capitals.
6. Give a concrete example.

Keep a precise qualifier ("subscribed recipes") and drop a word that adds nothing.

### Model: Explaining a Setting

The user asks: "What does recipeOutputs.memories do?"

````text
`recipeOutputs.memories` (`string[] = null`) is an array of paths telling sous where to write
the memory files that subscribed recipes provide.

Valid Values:
    - `undefined`, `null`, or `[]` (empty): Sous ignores all memory files provided by subscribed recipes and emits a warning.
    - `string[]`: Each string should be an absolute or relative path.
        - Paths that start with `/` (or a drive on Windows) will be interpreted as absolute paths.
        - All other strings will be interpreted as being relative to `{ sousDir }`.

Using Memories:
    - Memories from subscribed recipes DO NOT automatically inject into `CLAUDE.md`/`AGENT.md`/etc.
    - To use them, you must include them using the `@` syntax within an existing entrypoint.

Example:
```
    recipeOutputs: {
        memories: [ "memories/" ]
    }
```
````

It opens with what the setting is for, lists every allowed value by type with its exact parsing
rule, names every state that triggers the warning, groups the rest under labels the reader can
scan, and ends with a snippet the reader can copy.

### Analogies

NEVER open with an analogy. State what the thing does first. Offer an analogy afterwards only when
the thing is likely to be hard for the reader to picture, as something the reader may read or skip.

## 5. Explain Before You List

Before a list, say what the list is. Define every term the list depends on (other than the standard
terms of the reader's field) before the list, not after it and not in another document.

Bad (the reader does not know what "the lanes" are, or why there are three):

```text
The lanes:

- express
- standard
- bulk
```

Good:

```text
Orders are sorted into three "lanes", which decide how soon the warehouse ships them. Each order
goes into exactly one lane:

- express: ships the same day.
- standard: ships within two days.
- bulk: ships once a week, with other bulk orders.
```

## 6. Where the Text Goes Decides What It Carries

- **A chat reply** carries only what the user needs now. The user can always ask the agent to
  explain something, elaborate, or show the references, so those wait until the user asks.
- **A written artifact** (an issue, a pull request, a document) may be its reader's first contact
  with the problem. Do not assume they took part in any conversation about it, or know its cause,
  its fix or its rationale. Your job is to make sure they know where to find what they need to
  understand it, not to explain it again: a second source of truth, or a second interpretation,
  only confuses them.
  - Every ID you name (a ticket, a merge request, a document) comes with its title and a link.
  - Quote it directly, a few short quotes at most. Never summarize it: link it, and let the
    document explain itself, because that is its job.

### Model: a Chat Answer

`````text
`sous repo submit` refuses any change that edits `sous.index.json`. That file is rewritten
only when a release is merged, and your `sous repo release --bump patch` rewrote it and
committed it along with your version raise.

To fix it, put the index back and keep the version raise:

```bash
git checkout origin/main -- sous.index.json
git commit -m "Restore sous.index.json"
sous repo submit
```

Next time, raise the version by editing `version` in the recipe's `sous.recipe.yaml` by hand.
`````

It says what went wrong and why, gives the fix as commands to run, and ends with how to avoid it.
Nothing else.

### Model: an Issue

This issue, filed about the fictional `ledgerline` billing service, fails in six ways: it uses an
invented category name, refers to a meeting only its team attended, lists merge requests by bare
number, never states the problem, compresses everything into one block, and gives no reason to care.

```text
Title: Deployment Reality, round 2

Per Tuesday's sync: 3 more occurrences of Deployment Reality (!482, !497, !503). Same as the Q3
thing. Rule 13a real-path verification stalled on the informal ask again. cc @dana
```

Rewritten, it can be understood by anyone who opens it:

```text
Title: Three merge requests were merged without being tested against staging

## Problem

Three merge requests to `ledgerline` were merged this sprint without anyone running them against
the staging environment:

- !482 changes how invoices round currency amounts.
  https://gitlab.example.com/acme/ledgerline/-/merge_requests/482
- !497 adds a retry to the payment webhook.
  https://gitlab.example.com/acme/ledgerline/-/merge_requests/497
- !503 renames the `customer_ref` column.
  https://gitlab.example.com/acme/ledgerline/-/merge_requests/503

Our contributing guide requires that test (rule 13a):

> "Every change that touches billing MUST be run against staging before it is merged."
>
>   -- `ledgerline` contributing guide, section "Testing"

- https://gitlab.example.com/acme/ledgerline/-/blob/main/CONTRIBUTING.md#testing

## What Happened

In each merge request, the agent working on the change asked for staging credentials in the
merge request thread. Nobody answered, and the change was merged after review without the test.
From !497:

> "I need staging credentials to run the webhook test. Can someone share them?"
>
>   -- the agent working on !497, in the merge request thread

## Why It Matters

!503 broke the nightly export on staging. Nobody noticed until a customer's monthly report failed
two days later.

## Proposed Fix

Give the agent read-only staging credentials through a CI variable, so it can run the test without
asking.
```

## 7. Files and Links

NEVER mention a file the answer does not need. ALWAYS link a file the answer does mention: its full
absolute path on its own line, with a line number when one helps. A website gets its URL.
A file the reader is about to type into a command, or a file name that stands for a kind of file
rather than one file on disk (every recipe's `sous.recipe.yaml`), needs no link.

## 8. Asking for a Decision

Ask one decision per message, in plain text, and wait for the answer. NEVER use a structured
question tool (a form of clickable choices). When the user is about to step away, the agent asks
every question at once instead, numbered, as the "Respect the User's Time" memory of
`communication/agent-conduct` describes.

This message is the model for asking the user to decide something in chat:

```text
We need to decide on whether to rename `/plain`.

`/plain` already exists in the unpublished plain-speech draft. You asked me to add `/speak-plainly`.

Considerations:
  - `/plain` is easier to type
  - `/speak-plainly` is more intuitive and its meaning is more obvious.

Option 1: Rename `/plain` as `/speaking-plainly` (recommended)
Option 2: Keep `/plain` and drop `/speak-plainly`.

Neither option produces significant work, affects anyone downstream, or has substantial side-effects, so its a free choice.
```

What it does:

1. It opens with the topic, not a claimed count of decisions.
2. It gives only the background the decision needs.
3. It lists the considerations as short bullets.
4. It numbers the options and marks the recommended one.
5. It closes with one line on the cost of choosing, not on the steps each option takes. A major
   implication, when there is one, is always stated there.

A closing "Which option? 1, 2, or something else?" MAY follow, since it marks the message as a
question. A verified promise MAY follow too: "Answer this and I can start the implementation."

## 9. Examples

When the user asks for examples, give exactly as many as asked. Every example is complete: NEVER cut
out part of an example ("...four paragraphs...").

## Self-Check Before Sending

1. Can every sentence be understood by someone who was not there?
2. Is there an invented term, an in-house label, a grand word or a borrowed word? Use the source's
   own name, or say literally what it means. Is a name that is also an ordinary word marked as a name?
3. Is there a sentence that gives the reader nothing, or a repetition that adds nothing? Cut it.
4. Does an explanation say what the thing is for first, name every state that triggers a behavior,
   and say which values are allowed? For a programmer, are the type and default given?
5. Does an analogy come first? Move it after the plain statement, or cut it.
6. In chat: only what the user needs now? In an issue or document: full context, citations and
   verbatim quotes?
7. Is a file mentioned that the answer does not need, or a mentioned file missing its link? (A file
   the reader is about to type into a command, or a name that stands for a kind of file, needs none.)
8. Is there a count or a promise that has not been verified?
9. Does a list appear before the reader knows what the list is?
10. Is pending work described in the present tense? Use the future tense until it is done and verified.
11. Were examples asked for? Exactly that many, each complete?
12. Read it as if saying it out loud to a colleague. Does it sound like a person explaining something, or
    like notes? Does each sentence follow from the one before it?
13. Could the reader take something the project made for a standard feature of a tool they know?
14. Is there still a sentence, or half of one, that the reader could have worked out? Cut it. Do this check
    last.

If any check fails, rewrite before sending.

## Source for this Skill

This skill comes from the `communication/plain-speech` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
