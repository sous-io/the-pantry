// The data, indexed once, with every value the rules derive from it (BUILD-SPEC.md, sections 5 and 12).

import { normalize, numberForms } from "./words.mjs";

export const NoteType = {
  CanUse: "CAN_USE",
  MustUse: "MUST_USE",
  NotIdeal: "NOT_IDEAL",
  NeverUse: "NEVER_USE",
  UsageRule: "USAGE_RULE",
  InformationIs: "INFORMATION_IS",
  InformationIsNot: "INFORMATION_IS_NOT",
  StoreIs: "STORE_IS",
};

/** The guidance groups, in the order they print (section 9). */
export const GUIDANCE_TYPES = [
  NoteType.MustUse,
  NoteType.CanUse,
  NoteType.NotIdeal,
  NoteType.NeverUse,
  NoteType.UsageRule,
];

export const Writable = { Direct: "DIRECT", Indirect: "INDIRECT", Impossible: "IMPOSSIBLE", Forbidden: "FORBIDDEN" };
const WRITABLE_RANK = { DIRECT: 0, INDIRECT: 1, IMPOSSIBLE: 2, FORBIDDEN: 3 };

export const StoreKind = { Place: "PLACE", PartOfPlace: "PART_OF_PLACE", Format: "FORMAT" };
export const LabelRelationshipType = { Excludes: "EXCLUDES", Implies: "IMPLIES" };
export const StoreRelationshipType = {
  Paired: "PAIRED",
  LivesIn: "LIVES_IN",
  CopyOf: "COPY_OF",
  PointsTo: "POINTS_TO",
  MovesTo: "MOVES_TO",
  AppearsIn: "APPEARS_IN",
};

/** The more restrictive of two `Writable` values. */
export function moreRestrictive(a, b) {
  return WRITABLE_RANK[a] >= WRITABLE_RANK[b] ? a : b;
}

/** Notes of one type from a note library, highest priority first, keeping the library's order on ties. */
export function notesOfType(library, type) {
  return Object.entries(library ?? {})
    .map(([key, note], index) => ({ key, note, index }))
    .filter(({ note }) => note.type === type)
    .sort((x, y) => (y.note.priority ?? 0) - (x.note.priority ?? 0) || x.index - y.index);
}

/**
 * @param {{labels: any[], stores: any[], relationships: any[], kinds: any}} data
 * @param {{excludedStorageTypes?: string, storeLines?: Record<string,string>, projectDescribes?: string[]}} variables
 */
export function buildModel(data, variables = {}) {
  const { labels, stores, relationships, kinds } = data;
  const labelById = new Map();
  for (const label of labels) if (!labelById.has(label.id)) labelById.set(label.id, label);
  const storeById = new Map();
  for (const store of stores) if (!storeById.has(store.id)) storeById.set(store.id, store);

  // Every word that names a label or a store. The first owner of a word keeps it; `validate` reports the clash.
  const labelWords = new Map();
  for (const label of labels) addWord(labelWords, label.id, { label, via: "id" });
  for (const label of labels) for (const alias of label.aliases ?? []) addWord(labelWords, alias.id, { label, via: "alias" });
  const storeWords = new Map();
  for (const store of stores) addWord(storeWords, store.id, { store, via: "key" });
  for (const store of stores) for (const alias of store.aliases ?? []) addWord(storeWords, alias.id, { store, via: "alias" });
  for (const store of stores) for (const example of store.examples ?? []) addWord(storeWords, example.id, { store, via: "example" });

  function relationshipsOf(labelId, type) {
    return (labelById.get(labelId)?.relationships ?? []).filter((r) => r.type === type);
  }

  /** The labels, with every label they imply added after them. */
  function withImplied(ids) {
    const result = [...new Set(ids)];
    for (let i = 0; i < result.length; i++) {
      for (const rel of relationshipsOf(result[i], LabelRelationshipType.Implies)) {
        for (const target of rel.labels) if (!result.includes(target)) result.push(target);
      }
    }
    return result;
  }

  const includesCache = new Map();
  function includesOf(store) {
    if (!includesCache.has(store.id)) includesCache.set(store.id, withImplied(store.labels?.include ?? []));
    return includesCache.get(store.id);
  }

  /** A store's own exclusions, then the targets of the `Excludes` relationships of its labels. */
  function excludesOf(store) {
    const result = [...new Set(store.labels?.exclude ?? [])];
    for (const id of includesOf(store)) {
      for (const rel of relationshipsOf(id, LabelRelationshipType.Excludes)) {
        for (const target of rel.labels) if (!result.includes(target)) result.push(target);
      }
    }
    return result;
  }

  function writableOf(store) {
    if (store.writable) return store.writable;
    let value = Writable.Direct;
    for (const id of includesOf(store)) {
      const labelValue = labelById.get(id)?.writable;
      if (labelValue) value = moreRestrictive(value, labelValue);
    }
    return value;
  }

  /** The stores that fill a store through an `AppearsIn` relationship. */
  function feedersOf(store) {
    return relationships
      .filter((r) => r.type === StoreRelationshipType.AppearsIn && r.stores[1] === store.id && storeById.has(r.stores[0]))
      .map((r) => storeById.get(r.stores[0]));
  }

  /** The places a part or a format lives in, each with the relationship that says so. */
  function placesOf(store) {
    return relationships
      .filter((r) => r.type === StoreRelationshipType.LivesIn && r.stores[0] === store.id && storeById.has(r.stores[1]))
      .map((relationship) => ({ place: storeById.get(relationship.stores[1]), relationship }));
  }

  const excludedIds = new Set();
  const unknownExclusionWords = [];
  for (const raw of (variables.excludedStorageTypes ?? "").split(",")) {
    const word = raw.trim();
    if (!word) continue;
    const found = storeWords.get(normalize(word));
    if (found && found.via !== "example") excludedIds.add(found.store.id);
    else unknownExclusionWords.push(word);
  }

  const storeLines = variables.storeLines ?? {};
  const projectDescribes = new Set(variables.projectDescribes ?? []);

  return {
    labels,
    stores,
    relationships,
    kinds: kinds ?? {},
    labelById,
    storeById,
    labelWords,
    storeWords,
    relationshipsOf,
    withImplied,
    includesOf,
    excludesOf,
    writableOf,
    feedersOf,
    placesOf,
    excludedIds,
    unknownExclusionWords,
    isSuggested: (id) => labelById.get(id)?.suggested !== false,
    /** The second sentence of a store's description in this project (section 12.2). */
    storeLine: (store) => storeLines[store.id] ?? store.usualForm,
    showsExamples: (store) => !projectDescribes.has(store.id),
    /** The text of a label's notes of one type, joined into one line. */
    sentence(labelId, type) {
      return notesOfType(labelById.get(labelId)?.notes, type)
        .map(({ note }) => note.text)
        .join(" ");
    },
  };
}

function addWord(map, id, entry) {
  const key = normalize(id);
  if (!map.has(key)) map.set(key, { ...entry, word: key });
}

/** A label or a store found by a normalized word, trying the plural and the singular after the exact word. */
export function lookUp(words, norm) {
  const exact = words.get(norm);
  if (exact) return { ...exact, number: null };
  for (const { form, relation } of numberForms(norm)) {
    const found = words.get(form);
    if (found) return { ...found, number: relation };
  }
  return null;
}
