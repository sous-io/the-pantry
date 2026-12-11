// `describe-store` and `describe-label` (BUILD-SPEC.md, section 11).

import { lookUp, notesOfType, NoteType, GUIDANCE_TYPES } from "./model.mjs";
import { normalize, closest, pluralOf } from "./words.mjs";
import { candidate, compareKeys } from "./match.mjs";
import { collectNotes } from "./notes.mjs";

/** The name of the variable that sets a store's line for a project (section 12.2). */
export function storeVariable(store) {
  return "STORAGE_TYPE_" + store.id.toUpperCase().replace(/-/g, "_");
}

export function describeStore(model, word) {
  const norm = normalize(word);
  const found = lookUp(model.storeWords, norm);
  if (!found) {
    return {
      found: false,
      word,
      suggestions: closest(norm, [...model.storeWords.keys()], 3).map((w) => model.storeWords.get(w)),
    };
  }
  const store = found.store;
  const cand = candidate(model, store, null, null);
  return {
    found: true,
    word,
    reading: found.via === "key" && found.number === null && norm === word ? null : found,
    store,
    projectExcludes: model.excludedIds.has(store.id),
    // Listed in `projectDescribes`: the line describes this project's implementation, whoever wrote it.
    describesProject: !model.showsExamples(store),
    variable: storeVariable(store),
    writable: model.writableOf(store),
    feeders: model.feedersOf(store),
    labels: model.includesOf(store),
    exclusions: model.excludesOf(store),
    notes: collectNotes(model, cand, null, { kindStoreIs: true }),
    relationships: model.relationships.filter((r) => r.stores.includes(store.id)),
  };
}

export function describeLabel(model, word) {
  const norm = normalize(word);
  const found = lookUp(model.labelWords, norm);
  if (!found) {
    const suggestion = closest(norm, [...model.labelWords.keys()])[0];
    return { found: false, word, suggestion: suggestion ? model.labelWords.get(suggestion).label.id : null };
  }
  const label = found.label;
  const texts = (type) => notesOfType(label.notes, type).map(({ note }) => note.text);
  const guidance = {};
  for (const type of GUIDANCE_TYPES) if (type !== NoteType.MustUse) guidance[type] = texts(type);

  // Its own relationships, then those of other labels that name it.
  const relationships = [];
  for (const rel of label.relationships ?? []) for (const target of rel.labels) relationships.push({ from: label.id, to: target, type: rel.type, note: rel.note });
  for (const other of model.labels) {
    if (other.id === label.id) continue;
    for (const rel of other.relationships ?? []) {
      if (rel.labels.includes(label.id)) relationships.push({ from: other.id, to: label.id, type: rel.type, note: rel.note });
    }
  }

  const byKey = (a, b) => compareKeys({ key: a.id }, { key: b.id });
  return {
    found: true,
    word,
    reading: found.via === "id" && found.number === null && norm === word ? null : found,
    label,
    informationIs: texts(NoteType.InformationIs),
    informationIsNot: texts(NoteType.InformationIsNot),
    storeIs: texts(NoteType.StoreIs),
    guidance,
    relationships,
    stores: model.stores.filter((s) => model.includesOf(s).includes(label.id)).sort(byKey),
    excludingCount: model.stores.filter((s) => model.excludesOf(s).includes(label.id)).length,
    aliases: (label.aliases ?? []).map((a) => a.id),
    plural: pluralOf(label.id),
    suggested: model.isSuggested(label.id),
    displayPriority: label.displayPriority ?? 0,
  };
}
