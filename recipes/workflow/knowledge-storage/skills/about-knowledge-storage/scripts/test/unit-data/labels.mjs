// @ts-check
// A small set of labels, worded as in examples 01, 02, 05, 06 and 09.

/** @param {string} is @param {string} isNot @param {string} storeIs */
function sentences(id, is, isNot, storeIs) {
  return {
    [`${id}-is`]: { type: "INFORMATION_IS", text: is },
    [`${id}-is-not`]: { type: "INFORMATION_IS_NOT", text: isNot },
    [`${id}-store`]: { type: "STORE_IS", text: storeIs },
  };
}

/** @type {import("../../types").Label[]} */
export const labels = [
  {
    id: "rule",
    notes: sentences(
      "rule",
      "The information is a rule: something that agents and people must follow.",
      "The information is NOT a rule: it is not something that agents and people must follow.",
      "This store holds rules: things that agents and people must follow.",
    ),
  },
  {
    id: "law",
    notes: {
      ...sentences(
        "law",
        "The information is a law: a rule that is never broken, whatever the trade-off.",
        "The information is NOT a law: it is not a rule that is never broken, whatever the trade-off.",
        "This store holds laws: rules that are never broken, whatever the trade-off.",
      ),
      "law-1": { type: "NOT_IDEAL", text: "The rule has exceptions, or the rule is only a preference. A law has neither." },
      "law-2": { type: "USAGE_RULE", text: "Write each law as one short statement, and name the user's ruling that the law comes from." },
      "law-3": { type: "USAGE_RULE", text: "Add or change a law only when the user has ruled on that change." },
    },
    relationships: [{ type: "IMPLIES", labels: ["rule"] }],
  },
  {
    id: "this-project",
    notes: sentences(
      "this-project",
      "The information applies to this project.",
      "The information does NOT apply to this project.",
      "This store holds information that applies to this project.",
    ),
  },
  {
    id: "several-projects",
    aliases: [{ id: "shared", name: "shared" }],
    notes: sentences(
      "several-projects",
      "The information applies to several projects.",
      "The information does NOT apply to several projects.",
      "This store holds information that applies to several projects.",
    ),
  },
  {
    id: "this-machine",
    notes: {
      ...sentences(
        "this-machine",
        "The information applies only to this machine.",
        "The information does NOT apply only to this machine.",
        "This store holds information that applies only to this machine.",
      ),
      "this-machine-1": {
        type: "USAGE_RULE",
        text: "A file of this store exists on this machine only. If the secret must survive the loss of this machine, this store cannot hold the only copy of the secret.",
      },
    },
  },
  {
    id: "every-session",
    notes: {
      ...sentences(
        "every-session",
        "The information is needed by every agent session in this project from the start, whatever the task.",
        "The information is NOT needed by every agent session in this project from the start.",
        "This store holds information that is needed by every agent session in this project from the start, whatever the task.",
      ),
      "every-session-1": {
        type: "NOT_IDEAL",
        text: "The information is needed only during some tasks. Every line in this store is loaded into every agent session, whether the session needs the line or not, and that wastes money on excessive tokens.",
      },
      "every-session-2": { type: "USAGE_RULE", text: "Add a line only when nearly every agent session needs that line." },
    },
  },
  {
    id: "for-agents",
    notes: sentences(
      "for-agents",
      "The information is written mainly for agents to read.",
      "The information is NOT written mainly for agents to read.",
      "This store holds information that is written mainly for agents to read.",
    ),
  },
  {
    id: "load-trigger",
    notes: {
      ...sentences(
        "load-trigger",
        "The information is a load trigger: a statement of when an agent must load a skill.",
        "The information is NOT a load trigger: it is not a statement of when an agent must load a skill.",
        "This store holds load triggers: statements of when an agent must load a skill.",
      ),
      "load-trigger-1": {
        type: "NOT_IDEAL",
        text: "The information is what an agent does after the skill is loaded. A load trigger says only when to load the skill.",
      },
      "load-trigger-2": {
        type: "USAGE_RULE",
        text: "Name the exact situations in which an agent must load the skill, so that an agent can decide without opening the skill.",
      },
    },
  },
  {
    id: "lasting",
    notes: sentences(
      "lasting",
      "The information keeps mattering after the current work ends.",
      "The information does NOT keep mattering after the current work ends.",
      "This store holds information that keeps mattering after the current work ends.",
    ),
    relationships: [{ type: "EXCLUDES", labels: ["temporary"], note: "Information cannot both last and stop mattering." }],
  },
  {
    id: "temporary",
    notes: sentences(
      "temporary",
      "The information is temporary: the information stops mattering when the current work ends.",
      "The information is NOT temporary: the information keeps mattering after the current work ends.",
      "This store holds information that stops mattering when the current work ends.",
    ),
  },
  {
    id: "secret",
    notes: {
      ...sentences(
        "secret",
        "The information is a secret: a password, token, key or recovery code, or anything that would reveal one.",
        "The information is NOT a secret: it is not a password, token, key or recovery code, and it would not reveal one.",
        "This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one.",
      ),
      "secret-1": { type: "USAGE_RULE", text: "Never print, log or paste a secret value." },
    },
    relationships: [{ type: "EXCLUDES", labels: ["public"], note: "A secret never goes anywhere the public can read." }],
  },
  {
    id: "public",
    notes: sentences(
      "public",
      "The information is public: anyone in the world may read the information.",
      "The information is NOT public: not everyone in the world may read the information.",
      "This store holds information that anyone in the world may read.",
    ),
  },
  {
    id: "last-resort",
    suggested: false,
    displayPriority: -500,
    notes: { "last-resort-store": { type: "STORE_IS", text: "This store is used only when no other store fits." } },
  },
];
