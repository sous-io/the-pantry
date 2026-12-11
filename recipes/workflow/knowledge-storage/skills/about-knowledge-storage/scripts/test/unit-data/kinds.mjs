// @ts-check

/** @type {import("../../types").StoreKindInfo} */
export const kinds = {
  PLACE: {
    description: "A place has its own address and holds whole items.",
    notes: { "kind-place": { type: "STORE_IS", text: "This store is a place: it has an address of its own and holds whole items." } },
  },
  PART_OF_PLACE: {
    description: "A part of a place always sits inside something larger.",
    notes: {
      "kind-part": { type: "STORE_IS", text: "This store is a part of a place: it always sits inside something larger." },
      "kind-part-1": { type: "USAGE_RULE", text: "Write to this store by editing the place it lives in. This store has no file of its own." },
    },
  },
  FORMAT: {
    description: "A format is a way of writing something, with no address of its own.",
    notes: { "kind-format": { type: "STORE_IS", text: "This store is a format: a way of writing something, with no address of its own." } },
  },
};
