// @ts-check
// The base relationships, plus a place for the two parts that this variant adds and example 14 does
// not report. "Inventories" is left without a place on purpose.
import { relationships as base } from "../relationships.mjs";

/** @type {import('../../../types.ts').StoreRelationship[]} */
export const relationships = [
  ...structuredClone(base),
  {
    type: "LIVES_IN",
    stores: ["error-messages", "code"],
    note: "{a} is always written inside {b}, next to the check that fails.",
  },
  {
    type: "LIVES_IN",
    stores: ["help-text", "code"],
    note: "{a} is always written inside {b}, in the part that reads the command line.",
  },
];
