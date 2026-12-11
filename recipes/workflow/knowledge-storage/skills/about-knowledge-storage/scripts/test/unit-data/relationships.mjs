// @ts-check

/** @type {import("../../types").StoreRelationship[]} */
export const relationships = [
  {
    type: "LIVES_IN",
    stores: ["skill-metadata", "local-skills"],
    note: "{a} is always written inside a skill, and a skill is kept in {b}.",
  },
  {
    type: "COPY_OF",
    stores: ["local-secret-files", "secrets-manager"],
    note: "A file in {a} often holds a copy of a secret whose home is {b}. If the secret is needed anywhere other than this machine, store the secret in {b} first, then fill the file in {a} from {b}.",
  },
  {
    type: "APPEARS_IN",
    stores: ["commit-messages", "version-history"],
    note: "Every message written in {a} becomes part of {b} automatically. Nobody writes to {b} directly.",
  },
];
