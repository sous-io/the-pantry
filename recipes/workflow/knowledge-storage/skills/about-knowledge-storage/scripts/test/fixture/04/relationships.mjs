// @ts-check
// The base relationships, without those that name a store this variant removes.
import { relationships as base } from "../relationships.mjs";
import { removed } from "./stores.mjs";

/** @type {import('../../../types.ts').StoreRelationship[]} */
export const relationships = structuredClone(base).filter(
  (relationship) => !relationship.stores.some((id) => removed.includes(id)),
);
