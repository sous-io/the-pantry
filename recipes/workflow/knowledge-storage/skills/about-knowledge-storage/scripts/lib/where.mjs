// The `where` search (BUILD-SPEC.md, sections 7 and 10). Computes the answer; format/where.mjs prints it.

import { lookUp, LabelRelationshipType, NoteType, StoreKind, StoreRelationshipType, Writable } from "./model.mjs";
import { normalize, closest } from "./words.mjs";
import { candidates, judge, byScore, isProjectExcluded, candidate, compareKeys } from "./match.mjs";
import { collectNotes } from "./notes.mjs";
import * as settings from "../settings.mjs";

/** Splits the words after `where` into the words to include and the words after `--exclude`. */
export function parseWhere(args) {
  const at = args.indexOf("--exclude");
  if (at === -1) return { include: [...args], exclude: [] };
  return { include: args.slice(0, at), exclude: args.slice(at + 1).filter((w) => w !== "--exclude") };
}

/**
 * How one word was read. `as` is one of:
 * "label"   `label` is the label; `via` is "id" or "alias"; `base` is the id or alias matched; `number` is
 *           "plural", "singular" or null
 * "store"   `store` is the store; `via` is "key", "alias" or "example"
 * "unknown" `suggestion` is the closest label id, or null
 */
export function readWord(model, word, side) {
  const norm = normalize(word);
  const label = lookUp(model.labelWords, norm);
  if (label) return { word, side, as: "label", label: label.label.id, via: label.via, base: label.word, number: label.number };
  // A word after --exclude must be a label: a store's name there has nothing to influence.
  const store = side === "include" ? lookUp(model.storeWords, norm) : null;
  if (store) return { word, side, as: "store", store: store.store, via: store.via, base: store.word, number: store.number };
  const suggestion = closest(norm, [...model.labelWords.keys()])[0];
  return { word, side, as: "unknown", suggestion: suggestion ? model.labelWords.get(suggestion).label.id : null };
}

/** The words of a command as `{ include, exclude }`, each word replaced by `change(word)`, or left out for null. */
function rewrite(words, change) {
  const result = { include: [], exclude: [] };
  for (const w of words) {
    const next = change(w);
    if (next !== null) result[w.side].push(next);
  }
  return result;
}

export function where(model, args) {
  const parsed = parseWhere(args);
  const words = [
    ...parsed.include.map((w) => readWord(model, w, "include")),
    ...parsed.exclude.map((w) => readWord(model, w, "exclude")),
  ];
  const passed = unique(words.filter((w) => w.as === "label" && w.side === "include").map((w) => w.label));
  const excluded = unique(words.filter((w) => w.as === "label" && w.side === "exclude").map((w) => w.label));
  const inclusions = model.withImplied(passed);
  const pointed = words.filter((w) => w.as === "store");
  const pointedStoreIds = new Set(pointed.map((w) => w.store.id));

  // A word that brought a label in, directly or by implying it.
  const bringsIn = (w, labelId) => w.as === "label" && w.side === "include" && model.withImplied([w.label]).includes(labelId);
  const without = (labelId) => rewrite(words, (w) => (bringsIn(w, labelId) ? null : w.word));

  const result = {
    words,
    showWords: words.some((w) => !(w.as === "label" && w.via === "id" && w.number === null && normalize(w.word) === w.word)),
    settingsWarnings: model.unknownExclusionWords,
    passed,
    inclusions,
    excluded,
    misspellings: words
      .filter((w) => w.as === "unknown" && w.suggestion)
      .map((w) => ({ word: w, command: rewrite(words, (x) => (x === w ? w.suggestion : x.word)) })),
  };

  if (!passed.length) return { ...result, shape: "no-labels" };

  const conflict = findConflict(model, inclusions);
  if (conflict) {
    return {
      ...result,
      shape: "refused",
      conflict: { ...conflict, keepFirst: without(conflict.second), keepSecond: without(conflict.first) },
    };
  }

  const order = byScore(model, inclusions, pointedStoreIds);
  const all = candidates(model).map((cand) => ({ cand, verdict: judge(cand, inclusions, excluded) }));
  const { results: allMatches, insideOf } = foldUnaskedParts(
    model,
    all.filter((c) => c.verdict.isMatch).map((c) => c.cand).sort(order),
    inclusions,
  );
  const matches = placePairsAfterTheirPlace(allMatches.filter((c) => !isProjectExcluded(model, c)));
  const excludedMatches = unique(
    allMatches.filter((c) => isProjectExcluded(model, c)).flatMap((c) => [c.store.id, c.place?.id].filter((id) => id && model.excludedIds.has(id))),
  );
  const searched = inclusions;

  const mustUseCand = allMatches.find((c) => applicableMustUse(c, searched));
  if (mustUseCand) {
    const note = applicableMustUse(mustUseCand, searched);
    if (isProjectExcluded(model, mustUseCand)) return { ...result, shape: "must-use-excluded", store: mustUseCand.store };
    const view = describeMatch(model, mustUseCand, searched, passed, excluded, pointed, new Set([mustUseCand.store.id]));
    return {
      ...result,
      shape: "must-use",
      match: view,
      mustUseLabels: note.whenAll,
      related: relatedStores(model, [mustUseCand], new Set([mustUseCand.store.id]), searched, excluded),
    };
  }

  if (matches.length > settings.TOO_MANY_MATCHES) {
    return {
      ...result,
      shape: "too-many",
      matches: [...matches].sort(compareKeys),
      splits: splits(model, matches, inclusions, excluded).map((s) => ({
        ...s,
        includeCommand: { include: [...parsed.include, s.label], exclude: [...parsed.exclude] },
        excludeCommand: { include: [...parsed.include], exclude: [...parsed.exclude, s.label] },
      })),
      excludedMatches,
    };
  }

  const matchIds = new Set(matches.map((c) => c.store.id));
  const almost = almostResults(model, all, matches, order, passed, pointed);
  const almostLabels = almost.filter((a) => a.label);
  const counts = new Map();
  for (const a of almostLabels) counts.set(a.label, (counts.get(a.label) ?? 0) + 1);
  let checkFirst = null;
  for (const a of almostLabels) if (!checkFirst || counts.get(a.label) > counts.get(checkFirst)) checkFirst = a.label;

  return {
    ...result,
    shape: matches.length ? "matches" : "no-matches",
    matches: matches.map((c) => ({
      ...describeMatch(model, c, searched, passed, excluded, pointed, matchIds, matches),
      moreSpecific: c.place ? [] : insideOf.get(c.store.id) ?? [],
    })),
    related: relatedStores(model, matches, matchIds, searched, excluded),
    almost,
    checkFirst: checkFirst && { label: checkFirst, count: counts.get(checkFirst), command: without(checkFirst) },
    excludedMatches,
  };
}

function unique(items) {
  return [...new Set(items)];
}

/** The first two search inclusions joined by `Excludes`, with the relationship's note. */
export function findConflict(model, inclusions) {
  for (const first of inclusions) {
    for (const rel of model.relationshipsOf(first, LabelRelationshipType.Excludes)) {
      const second = rel.labels.find((t) => inclusions.includes(t));
      if (second) return { first, second, note: rel.note ?? null };
    }
  }
  return null;
}

/** The store's own "must use" note whose labels the search all passed, or undefined. */
function applicableMustUse(cand, searched) {
  return Object.values(cand.store.notes ?? {}).find(
    (n) => n.type === NoteType.MustUse && n.whenAll?.length && n.whenAll.every((id) => searched.includes(id)),
  );
}

/**
 * Section 7.4: a matching pair is a result of its own only when the search passed one of the part's own labels,
 * or when its place alone is not a match. Otherwise it becomes one line under its place, naming the label that
 * would select it; a part with no such label is left out. Returns the results and, by place id, those lines.
 */
function foldUnaskedParts(model, matches, inclusions) {
  const placeIds = new Set(matches.filter((c) => !c.place).map((c) => c.store.id));
  const results = [];
  const insideOf = new Map();
  for (const cand of matches) {
    const own = model.includesOf(cand.store);
    if (!cand.place || !placeIds.has(cand.place.id) || own.some((id) => inclusions.includes(id))) {
      results.push(cand);
      continue;
    }
    const placeLabels = model.includesOf(cand.place);
    const label = own.find((id) => model.isSuggested(id) && !placeLabels.includes(id) && model.labelById.has(id));
    if (!label) continue;
    if (!insideOf.has(cand.place.id)) insideOf.set(cand.place.id, []);
    insideOf.get(cand.place.id).push({ store: cand.store, label });
  }
  for (const list of insideOf.values()) list.sort((a, b) => (a.store.id < b.store.id ? -1 : a.store.id > b.store.id ? 1 : 0));
  return { results, insideOf };
}

/** A pair prints right after its place when the place matched too (section 7.4). */
function placePairsAfterTheirPlace(matches) {
  const placeIds = new Set(matches.filter((c) => !c.place).map((c) => c.store.id));
  const result = matches.filter((c) => !c.place || !placeIds.has(c.place.id));
  for (const pair of matches.filter((c) => c.place && placeIds.has(c.place.id))) {
    let at = result.findIndex((c) => !c.place && c.store.id === pair.place.id) + 1;
    while (at < result.length && result[at].place?.id === pair.place.id) at++;
    result.splice(at, 0, pair);
  }
  return result;
}

/** Everything printed for one match. */
function describeMatch(model, cand, searched, passed, excluded, pointed, matchIds, matches = [cand]) {
  const notes = collectNotes(model, cand, searched, { cut: true });
  let place = null;
  if (cand.place) {
    const placeVerdict = judge(candidate(model, cand.place, null, null), searched, excluded);
    place = {
      store: cand.place,
      livesIn: cand.livesIn,
      alsoMatched: matches.some((c) => !c.place && c.store.id === cand.place.id),
      missing: placeVerdict.missing,
    };
  }
  // A pair takes the part's own value; the place's is not passed on (section 5.3).
  const writable = model.writableOf(cand.store);
  return {
    cand,
    place,
    notes,
    writable,
    feeders: model.feedersOf(cand.store),
    ownLabels: passed.filter((id) => cand.labels.some((l) => l.label === id && l.from === cand.store)),
    placeLabels: passed.filter((id) => cand.labels.some((l) => l.label === id && l.from !== cand.store)),
    pointedBy: pointed.filter((w) => w.store.id === cand.store.id),
    links: linksBetweenMatches(model, cand, matchIds, writable),
  };
}

/** The relationships between a match and another match: "How this store relates to other stores". */
function linksBetweenMatches(model, cand, matchIds, writable) {
  const own = cand.store.id;
  return model.relationships.filter((rel) => {
    if (rel.type === StoreRelationshipType.LivesIn) return false;
    const [a, b] = rel.stores;
    const other = a === own ? b : b === own ? a : null;
    if (!other || other === own || !matchIds.has(other)) return false;
    // A store filled through another names its feeders in its writable line instead.
    return !(rel.type === StoreRelationshipType.AppearsIn && b === own && writable === Writable.Indirect);
  });
}

/** The store a relationship brings into the answer when `own` is a result, per the table in section 5.4. */
function broughtIn(rel, own) {
  const [a, b] = rel.stores;
  switch (rel.type) {
    case StoreRelationshipType.Paired:
    case StoreRelationshipType.AppearsIn:
      return a === own ? b : b === own ? a : null;
    case StoreRelationshipType.CopyOf:
    case StoreRelationshipType.MovesTo:
      return a === own ? b : null;
    case StoreRelationshipType.PointsTo:
      return b === own ? a : null;
    default:
      return null;
  }
}

/** Stores that are not matches but are related to one (section 7.5). Never a store the project excludes. */
function relatedStores(model, matches, matchIds, searched, excluded) {
  const found = new Map();
  for (const cand of matches) {
    for (const rel of model.relationships) {
      const other = broughtIn(rel, cand.store.id);
      if (!other || matchIds.has(other) || model.excludedIds.has(other) || !model.storeById.has(other)) continue;
      if (!found.has(other)) found.set(other, { store: model.storeById.get(other), relationships: [] });
      const entry = found.get(other);
      if (!entry.relationships.includes(rel)) entry.relationships.push(rel);
    }
  }
  return [...found.values()].map((entry) => {
    const cand = candidate(model, entry.store, null, null);
    const notes = collectNotes(model, cand, searched);
    return {
      ...entry,
      mustUse: notes.mustUse,
      neverUse: notes.groups[NoteType.NeverUse],
      excludedLabels: excluded.filter((id) => cand.labelIds.has(id)),
    };
  });
}

/**
 * Section 7.6. Only a store alone can be an "almost", and not the place of a matched part: the part's
 * "This store is listed because" already says why the place was not listed.
 */
function almostResults(model, all, matches, order, passed, pointed) {
  const placesOfMatchedParts = new Set(matches.filter((c) => c.place).map((c) => c.place.id));
  const misses = all.filter(
    ({ cand, verdict }) =>
      !verdict.isMatch &&
      !cand.place &&
      cand.store.kind === StoreKind.Place &&
      !isProjectExcluded(model, cand) &&
      !placesOfMatchedParts.has(cand.store.id),
  );
  const byLabel = [];
  if (passed.length >= settings.ALMOST_MIN_SEARCH_LABELS) {
    for (const { cand, verdict } of [...misses].sort((x, y) => order(x.cand, y.cand))) {
      const reasons = verdict.missing.length + verdict.excludedByStore.length;
      if (reasons !== 1 || verdict.excludedBySearch.length || verdict.contradicts) continue;
      byLabel.push({
        store: cand.store,
        label: verdict.missing[0] ?? verdict.excludedByStore[0],
        reason: verdict.missing.length ? "missing" : "excluded",
        verdict,
      });
    }
  }
  const result = byLabel.slice(0, settings.ALMOST_MAX_RESULTS);
  for (const w of pointed) {
    if (result.some((a) => a.store.id === w.store.id)) continue;
    const miss = misses.find((m) => m.cand.store.id === w.store.id);
    const isPart = w.store.kind !== StoreKind.Place;
    if (!miss && !isPart) continue; // it matched, or the project excludes it
    if (isPart && model.excludedIds.has(w.store.id)) continue;
    if (isPart && all.some((c) => c.verdict.isMatch && c.cand.store.id === w.store.id)) continue;
    result.push({ store: w.store, label: null, word: w, verdict: miss?.verdict ?? null });
  }
  return result;
}

/** Section 7.7: the suggested labels that split the matches most evenly. */
function splits(model, matches, inclusions, excluded) {
  const total = matches.length;
  return model.labels
    .filter((l) => model.isSuggested(l.id) && !inclusions.includes(l.id) && !excluded.includes(l.id))
    .map((l) => ({ label: l.id, have: matches.filter((c) => c.labelIds.has(l.id)).length }))
    .filter((s) => s.have > 0 && s.have < total)
    .sort((a, b) => Math.abs(2 * a.have - total) - Math.abs(2 * b.have - total) || (a.label < b.label ? -1 : 1))
    .slice(0, settings.NARROWING_LABELS)
    .map((s) => ({ ...s, total }));
}
