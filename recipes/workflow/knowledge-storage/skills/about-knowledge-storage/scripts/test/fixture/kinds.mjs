// @ts-check
// The kinds of store of the examples' data set. `description` is what example 06 and example 11 print
// after "(from the kind of this store: ".

/** @type {import('../../types.ts').StoreKindInfo} */
export const kinds = {
  PLACE: {
    description: "a place",
    notes: {
      "kind-place.store-is": { type: "STORE_IS", text: "This store is a place: it has an address of its own and holds whole items." },
    },
  },
  PART_OF_PLACE: {
    description: "a part of a place",
    notes: {
      "kind-part-of-place.store-is": { type: "STORE_IS", text: "This store is a part of a place: it always sits inside something larger, and it has no address of its own." },
      "kind-part-of-place.rule": { type: "USAGE_RULE", text: "Write to this store by editing the place it lives in. This store has no file of its own.", priority: 2 },
    },
  },
  FORMAT: {
    description: "a format",
    notes: {
      "kind-format.store-is": { type: "STORE_IS", text: "This store is a format: a way of writing something, with no address of its own." },
    },
  },
};
