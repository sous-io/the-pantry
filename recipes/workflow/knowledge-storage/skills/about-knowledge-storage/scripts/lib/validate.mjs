// `validate` (BUILD-SPEC.md, section 11). Runs against every store; the project's exclusions are not applied,
// except for the one warning about an excluded store that carries a "must use" note.

import { NoteType, StoreKind, LabelRelationshipType, Writable } from "./model.mjs";
import { normalize, closest } from "./words.mjs";
import { matchAll } from "./match.mjs";

/** Each problem is `{ type, ...details }`; format/validate.mjs words them. */
export function validate(model) {
  const errors = [];
  const warnings = [];
  const { labels, stores, relationships, labelById, storeById } = model;
  const labelKeys = [...labelById.keys()];
  const unknownLabel = (id) => ({ label: id, suggestion: closest(normalize(id), labelKeys)[0] ?? null });

  // 1. Names that do not exist.
  for (const store of stores) {
    for (const id of store.labels?.include ?? []) if (!labelById.has(id)) errors.push({ type: "store-unknown-label", store, ...unknownLabel(id) });
    for (const id of store.labels?.exclude ?? []) if (!labelById.has(id)) errors.push({ type: "store-unknown-exclusion", store, ...unknownLabel(id) });
    for (const note of Object.values(store.notes ?? {})) {
      for (const id of note.whenAll ?? []) if (!labelById.has(id)) errors.push({ type: "store-note-unknown-label", store, ...unknownLabel(id) });
    }
  }
  for (const label of labels) {
    for (const rel of label.relationships ?? []) {
      for (const id of rel.labels) if (!labelById.has(id)) errors.push({ type: "label-relationship-unknown-label", owner: label, relationship: rel, ...unknownLabel(id) });
    }
    for (const note of Object.values(label.notes ?? {})) {
      for (const id of note.whenAll ?? []) if (!labelById.has(id)) errors.push({ type: "label-note-unknown-label", owner: label, ...unknownLabel(id) });
    }
  }
  for (const rel of relationships) {
    for (const id of rel.stores) if (!storeById.has(id)) errors.push({ type: "relationship-unknown-store", relationship: rel, id });
  }

  // 2. A store that carries both labels of an `Excludes` relationship.
  for (const store of stores) {
    const carried = model.includesOf(store);
    for (const id of carried) {
      for (const rel of model.relationshipsOf(id, LabelRelationshipType.Excludes)) {
        for (const target of rel.labels) if (carried.includes(target)) errors.push({ type: "store-contradicts", store, first: id, second: target });
      }
    }
  }

  // 3. A part or a format that lives nowhere.
  for (const store of stores) {
    if (store.kind !== StoreKind.Place && !model.placesOf(store).length) errors.push({ type: "part-without-place", store });
  }

  // 4. A store filled only through another, with nothing pointing at it.
  for (const store of stores) {
    if (model.writableOf(store) === Writable.Indirect && !model.feedersOf(store).length) errors.push({ type: "indirect-without-feeder", store });
  }

  // 5. Two labels, or two stores, answering to the same word.
  for (const [kind, items] of [["labels", labels], ["stores", stores]]) {
    const owners = new Map();
    for (const item of items) {
      for (const word of [item.id, ...(item.aliases ?? []).map((a) => a.id)]) {
        const key = normalize(word);
        if (!owners.has(key)) owners.set(key, []);
        if (!owners.get(key).includes(item)) owners.get(key).push(item);
      }
    }
    for (const [word, list] of owners) if (list.length > 1) errors.push({ type: `shared-name-${kind}`, word, owners: list });
  }

  // 6. A label's three kinds of sentence.
  for (const label of labels) {
    const has = (type) => Object.values(label.notes ?? {}).some((n) => n.type === type);
    if (model.isSuggested(label.id)) {
      if (!has(NoteType.InformationIs)) errors.push({ type: "label-missing-note", label, noteType: NoteType.InformationIs });
      if (!has(NoteType.InformationIsNot)) errors.push({ type: "label-missing-note", label, noteType: NoteType.InformationIsNot });
    }
    if (!has(NoteType.StoreIs)) errors.push({ type: "label-missing-note", label, noteType: NoteType.StoreIs });
  }

  // 7. "Must use" notes.
  for (const label of labels) {
    if (Object.values(label.notes ?? {}).some((n) => n.type === NoteType.MustUse)) errors.push({ type: "must-use-on-label", label });
  }
  for (const store of stores) {
    for (const note of Object.values(store.notes ?? {})) {
      if (note.type !== NoteType.MustUse) continue;
      if (!note.whenAll?.length) {
        errors.push({ type: "must-use-without-labels", store });
        continue;
      }
      // The note's own store first, so the message reads "returns X and Y" from the store's point of view.
      const results = uniqueStores(matchAll(model, model.withImplied(note.whenAll), [])).sort(
        (a, b) => (b.id === store.id) - (a.id === store.id) || (a.id < b.id ? -1 : 1),
      );
      if (results.some((s) => s.id !== store.id)) errors.push({ type: "must-use-not-one-store", store, labels: note.whenAll, results });
    }
  }

  // 8. Two stores no search can tell apart.
  const signature = (s) => [s.kind, [...model.includesOf(s)].sort().join(","), [...model.excludesOf(s)].sort().join(",")].join("|");
  for (let i = 0; i < stores.length; i++) {
    for (let j = i + 1; j < stores.length; j++) {
      if (stores[i].id !== stores[j].id && signature(stores[i]) === signature(stores[j])) warnings.push({ type: "same-labels", stores: [stores[i], stores[j]] });
    }
  }

  // The one check that reads the project's settings.
  for (const store of stores) {
    if (model.excludedIds.has(store.id) && Object.values(store.notes ?? {}).some((n) => n.type === NoteType.MustUse)) {
      warnings.push({ type: "excluded-must-use", store });
    }
  }

  return { counts: { stores: stores.length, labels: labels.length, relationships: relationships.length }, errors, warnings };
}

/** The stores a search returned, a pair counted as its part, each once. */
function uniqueStores(matches) {
  const result = [];
  for (const cand of matches) if (!result.includes(cand.store)) result.push(cand.store);
  return result;
}
