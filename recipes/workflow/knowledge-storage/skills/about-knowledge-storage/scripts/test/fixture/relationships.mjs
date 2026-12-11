// @ts-check
// The relationships between the stores of the examples' data set. The order is the printed order.

/** @type {import('../../types.ts').StoreRelationship[]} */
export const relationships = [
  {
    type: "PAIRED",
    stores: ["commit-messages", "pr-descriptions"],
    note: "{a} describes each commit for whoever reads the project's history later, and {b} describes a whole proposed change for whoever reviews that change. A change that goes through a pull request is written down in both.",
  },
  {
    type: "APPEARS_IN",
    stores: ["commit-messages", "version-history"],
    note: "Every message written in {a} becomes part of {b} automatically. Nobody writes to {b} directly.",
  },
  {
    type: "COPY_OF",
    stores: ["ci-secret-variables", "secrets-manager"],
    note: "A value in {a} is usually a copy of a secret whose home is {b}. If the secret is needed anywhere other than {a}, store the secret in {b} first, then copy the secret into {a}.",
  },
  {
    type: "COPY_OF",
    stores: ["local-secret-files", "secrets-manager"],
    note: "A file in {a} often holds a copy of a secret whose home is {b}. If the secret is needed anywhere other than this machine, store the secret in {b} first, then fill the file in {a} from {b}.",
  },
  {
    type: "LIVES_IN",
    stores: ["skill-metadata", "local-skills"],
    note: "{a} is always written inside a skill, and a skill is kept in {b}.",
  },
  {
    type: "LIVES_IN",
    stores: ["secret-item-notes", "secrets-manager"],
    note: "{a} is always written inside one item of {b}.",
  },
  {
    type: "LIVES_IN",
    stores: ["doc-blocks", "code"],
    note: "{a} is always written inside {b}, directly above the code that the doc block describes.",
  },
  {
    type: "LIVES_IN",
    stores: ["inline-comments", "code"],
    note: "{a} is always written inside {b}, beside the line that the comment explains.",
  },
  {
    type: "POINTS_TO",
    stores: ["docs", "decision-records"],
    note: "{a} names where a decision's reasons are in {b}, and never repeats those reasons.",
  },
  {
    type: "MOVES_TO",
    stores: ["issue-tracker", "decision-records"],
    note: "Some of what is written in {a} moves to {b} later: when an issue closes, the decisions made while working on that issue are written as decision records.",
  },
];
