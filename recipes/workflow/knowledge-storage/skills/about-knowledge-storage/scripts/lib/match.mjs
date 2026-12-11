// Matching stores and pairs against a search, and their order (BUILD-SPEC.md, sections 7.3, 7.4 and 8).

import { StoreKind } from "./model.mjs";
import * as settings from "../settings.mjs";

/**
 * Everything a search can return: each place alone, and each part or format together with each place it lives
 * in. `labels` and `exclusions` hold `{ label, from }`, where `from` is the store the label came from.
 */
export function candidates(model) {
  const result = [];
  for (const store of model.stores) {
    if (store.kind === StoreKind.Place) {
      result.push(candidate(model, store, null, null));
    } else {
      for (const { place, relationship } of model.placesOf(store)) result.push(candidate(model, store, place, relationship));
    }
  }
  return result;
}

/** One store, or one part in one place. A standalone store passes `place` as null. */
export function candidate(model, store, place, livesIn) {
  const labels = model.includesOf(store).map((label) => ({ label, from: store }));
  const exclusions = model.excludesOf(store).map((label) => ({ label, from: store }));
  if (place) {
    // A part's own store label exclusions take those labels out of what its place gives the pair (section 7.4).
    const partExcludes = store.labels?.exclude ?? [];
    for (const label of model.includesOf(place)) {
      if (!labels.some((l) => l.label === label) && !partExcludes.includes(label)) labels.push({ label, from: place });
    }
    for (const label of model.excludesOf(place)) {
      if (!exclusions.some((l) => l.label === label)) exclusions.push({ label, from: place });
    }
  }
  return {
    key: place ? `${store.id} ${place.id}` : store.id,
    store,
    place,
    livesIn,
    labels,
    exclusions,
    labelIds: new Set(labels.map((l) => l.label)),
    exclusionIds: new Set(exclusions.map((l) => l.label)),
  };
}

/** Whether the project's settings exclude the store, or the place of a pair. */
export function isProjectExcluded(model, cand) {
  return model.excludedIds.has(cand.store.id) || (cand.place !== null && model.excludedIds.has(cand.place.id));
}

/**
 * The three rules of section 7.3, plus the rule that a pair holding both labels of an `Excludes` is no result.
 * @param {string[]} inclusions the search inclusions, with implied labels
 * @param {string[]} exclusions the search exclusions
 */
export function judge(cand, inclusions, exclusions) {
  const excludedByStore = inclusions.filter((id) => cand.exclusionIds.has(id));
  // A label the store excludes is reported as excluded, not also as missing: it is one reason, not two.
  const missing = inclusions.filter((id) => !cand.labelIds.has(id) && !cand.exclusionIds.has(id));
  const excludedBySearch = exclusions.filter((id) => cand.labelIds.has(id));
  const contradicts = [...cand.labelIds].some((id) => cand.exclusionIds.has(id));
  return {
    missing,
    excludedByStore,
    excludedBySearch,
    contradicts,
    isMatch: !missing.length && !excludedByStore.length && !excludedBySearch.length && !contradicts,
  };
}

/** Section 8: the fixed part, the share of labels matched, and the bonus for a store a word pointed at. */
export function score(model, cand, inclusions, pointedStoreIds) {
  const base = (cand.place ?? cand.store).baseDisplayPriority ?? settings.DEFAULT_BASE_DISPLAY_PRIORITY;
  let total = base;
  for (const { label } of cand.labels) total += model.labelById.get(label)?.displayPriority ?? 0;
  const suggested = cand.labels.filter(({ label }) => model.isSuggested(label));
  if (suggested.length) {
    const matched = suggested.filter(({ label }) => inclusions.includes(label)).length;
    total += (settings.LABEL_SHARE_BONUS_MAX * matched) / suggested.length;
  }
  if (pointedStoreIds.has(cand.store.id)) total += settings.WORD_BONUS;
  return total;
}

/** Sorts by score, highest first; ties by store id, then place id, so the order is the same on every run. */
export function byScore(model, inclusions, pointedStoreIds) {
  const scores = new Map();
  const scoreOf = (cand) => {
    if (!scores.has(cand.key)) scores.set(cand.key, score(model, cand, inclusions, pointedStoreIds));
    return scores.get(cand.key);
  };
  return (a, b) => scoreOf(b) - scoreOf(a) || compareKeys(a, b);
}

export function compareKeys(a, b) {
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
}

/** Runs a search over every candidate. Used by `where` and by `validate`. */
export function matchAll(model, inclusions, exclusions) {
  return candidates(model).filter((cand) => judge(cand, inclusions, exclusions).isMatch);
}
