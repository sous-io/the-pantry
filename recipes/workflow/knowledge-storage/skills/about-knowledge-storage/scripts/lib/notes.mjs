// Combining a store's notes with those of its labels, its place and its kind, and ordering them
// (BUILD-SPEC.md, sections 5.1 and 9).

import { NoteType, GUIDANCE_TYPES, StoreKind } from "./model.mjs";
import * as settings from "../settings.mjs";

/**
 * Source of a line, one of:
 * { kind: "label", label, place }   a note of a label; `place` is set when the label came from the pair's place
 * { kind: "self" }                  the store's own note
 * { kind: "kind", storeKind }       a note of the store's kind
 * { kind: "place", place }          the own note of the pair's place
 * { kind: "exclusion", label, place } the `InformationIs` sentence of a label the store (or its place) excludes
 */

/**
 * @param {object} cand a candidate from match.mjs
 * @param {string[]|null} searched the search inclusions in the order passed, implied labels after; null when there is no search
 * @param {{kindStoreIs?: boolean}} options `kindStoreIs` adds the kind's `StoreIs` notes (describe-store only)
 * @returns {{storeIs: Line[], mustUse: {whenAll: string[]}[], groups: Record<string, Line[]>, cut: Record<string, number>}}
 */
export function collectNotes(model, cand, searched, options = {}) {
  const entries = [];
  const seenKeys = new Set();
  const add = (key, note, source, position) => {
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    entries.push({ note, source, position, index: entries.length });
  };

  cand.labels.forEach(({ label, from }, position) => {
    for (const [key, note] of Object.entries(model.labelById.get(label)?.notes ?? {})) {
      if (note.type === NoteType.MustUse) continue; // only a store carries one (section 5.1)
      add(key, note, { kind: "label", label, place: from === cand.store ? null : from }, position);
    }
  });
  const own = cand.labels.length;
  for (const [key, note] of Object.entries(cand.store.notes ?? {})) add(key, note, { kind: "self" }, own);
  // A kind's guidance notes print for a part or a format; its `StoreIs` notes only in describe-store (section 17.2).
  for (const [key, note] of Object.entries(model.kinds[cand.store.kind]?.notes ?? {})) {
    const wanted = note.type === NoteType.StoreIs ? options.kindStoreIs : cand.store.kind !== StoreKind.Place;
    if (wanted) add(key, note, { kind: "kind", storeKind: cand.store.kind }, own);
  }
  if (cand.place) {
    for (const [key, note] of Object.entries(cand.place.notes ?? {})) {
      if (note.type === NoteType.MustUse || note.type === NoteType.StoreIs) continue;
      add(key, note, { kind: "place", place: cand.place }, own);
    }
  }

  const searchOrder = (e) => (searched !== null && e.source.kind === "label" ? searched.indexOf(e.source.label) : -1);
  const isSearched = (e) => searchOrder(e) !== -1;
  const applies = (e) => searched === null || !e.note.whenAll || e.note.whenAll.every((id) => searched.includes(id));
  const priority = (e) => e.note.priority ?? 0;
  // Searched labels first, in the order they were passed; then the other labels; then the store's own notes.
  const rank = (e) => (isSearched(e) ? 0 : e.source.kind === "label" ? 1 : 2);

  const storeIs = entries
    .filter((e) => e.note.type === NoteType.StoreIs && applies(e))
    .sort(
      (a, b) =>
        // Kind first, then the labels the agent searched for (section 9), then the rest in label order.
        (b.source.kind === "kind") - (a.source.kind === "kind") ||
        isSearched(b) - isSearched(a) ||
        a.position - b.position ||
        priority(b) - priority(a) ||
        a.index - b.index,
    )
    .map(toLine);

  const mustUse = entries
    .filter((e) => e.note.type === NoteType.MustUse && e.source.kind === "self")
    .map((e) => ({ whenAll: e.note.whenAll ?? [] }));

  const groups = {};
  const cut = {};
  for (const type of GUIDANCE_TYPES) {
    if (type === NoteType.MustUse) continue;
    let lines = entries
      .filter((e) => e.note.type === type && applies(e))
      .sort(
        (a, b) =>
          rank(a) - rank(b) || searchOrder(a) - searchOrder(b) || a.position - b.position || priority(b) - priority(a) || a.index - b.index,
      )
      .map(toLine);
    if (type === NoteType.NeverUse) lines = lines.concat(exclusionLines(model, cand));
    if (options.cut && (type === NoteType.CanUse || type === NoteType.NotIdeal) && lines.length > settings.WEAK_NOTES_MAX) {
      cut[type] = lines.length - settings.WEAK_NOTES_MAX;
      lines = lines.slice(0, settings.WEAK_NOTES_MAX);
    }
    groups[type] = lines;
  }
  return { storeIs, mustUse, groups, cut };
}

function toLine(e) {
  return { text: e.note.text, source: e.source };
}

/** Under "MUST NOT use": each excluded label's `InformationIs` sentence, so the line cannot drift from the label. */
function exclusionLines(model, cand) {
  return cand.exclusions
    .map(({ label, from }) => ({
      text: model.sentence(label, NoteType.InformationIs),
      source: { kind: "exclusion", label, place: from === cand.store ? null : from },
    }))
    .filter((line) => line.text);
}
