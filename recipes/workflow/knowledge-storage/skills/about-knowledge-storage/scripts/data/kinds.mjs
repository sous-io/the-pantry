// @ts-check
// What each kind of store is, and the notes every store of that kind is given. See BUILD-SPEC.md, section 5.3.

/** @type {import("../types.ts").StoreKindInfo} */
export const kinds = {
  PLACE: {
    description: "a place",
    notes: {
      "kind-place-store": {
        type: "STORE_IS",
        text: "This store is a place: this store has an address of its own and holds whole items.",
      },
    },
  },
  PART_OF_PLACE: {
    description: "a part of a place",
    notes: {
      "kind-part-store": {
        type: "STORE_IS",
        text: "This store is a part of a place: this store always sits inside another store.",
      },
      "kind-part-1": {
        type: "USAGE_RULE",
        text: "Write to this store by editing the place this store lives in.",
      },
    },
  },
  FORMAT: {
    description: "a format",
    notes: {
      "kind-format-store": {
        type: "STORE_IS",
        text: "This store is a format: a way of writing information, not a place to put information.",
      },
      "kind-format-1": {
        type: "USAGE_RULE",
        text: "Choose the place first, then write the information in this format inside that place.",
      },
    },
  },
};
