// Wording shared by every answer (BUILD-SPEC.md, section 10).

import { NoteType, StoreKind, Writable } from "../lib/model.mjs";
import * as settings from "../settings.mjs";

export const SCRIPT = "node knowledge-stores.mjs";
export const DESCRIBE_HINT = `To read everything about one store, run: \`${SCRIPT} describe-store <key>\``;

export const tag = (id) => `\`#${id}\``;
export const code = (text) => `\`${text}\``;
export const quoted = (store) => `"${store.name}"`;
export const named = (store) => `"${store.name}" (key: \`${store.id}\`)`;

/** "a", "a and b", "a, b and c". */
export function listAnd(items) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** The answer's text: blocks separated by one blank line. */
export function joinBlocks(blocks) {
  return blocks.filter((b) => b !== null && b !== undefined && b !== "").join("\n\n");
}

export function youRan(args) {
  return `You ran: \`knowledge-stores.mjs ${args.join(" ")}\``;
}

/** `{ include, exclude }` as a command line. */
export function whereCommand({ include, exclude }) {
  const words = [...include, ...(exclude.length ? ["--exclude", ...exclude] : [])];
  return `${SCRIPT} where ${words.join(" ")}`;
}

const KIND_NAMES = {
  [StoreKind.Place]: "a place",
  [StoreKind.PartOfPlace]: "a part of a place",
  [StoreKind.Format]: "a format",
};

export function kindName(kind) {
  return KIND_NAMES[kind] ?? kind;
}

/** "PAIRED" -> "paired", "APPEARS_IN" -> "appears-in". */
export function relationshipName(type) {
  return type.toLowerCase().replace(/_/g, "-");
}

/** Where a line came from (section 9). */
export function sourceText(source) {
  switch (source.kind) {
    case "label":
      return source.place ? `(from ${tag(source.label)}, a label of ${quoted(source.place)})` : `(from ${tag(source.label)})`;
    case "self":
      return "(from this store)";
    case "kind":
      return `(from the kind of this store: ${kindName(source.storeKind)})`;
    case "place":
      return `(from the store ${quoted(source.place)})`;
    case "exclusion":
      return source.place
        ? `(from exclusion: ${tag(source.label)}, a label that ${quoted(source.place)} excludes)`
        : `(from exclusion: ${tag(source.label)})`;
    case "relationship":
      return `(from relationship: ${relationshipName(source.type)})`;
    default:
      throw new Error(`Unknown source: ${source.kind}`);
  }
}

export const lineText = (line) => `- ${line.text} ${sourceText(line.source)}`;

/** A relationship's note with `{a}` and `{b}` replaced by the stores' names. */
export function fillNote(model, rel, nameOf = quoted) {
  return rel.note.replace(/\{(a|b)\}/g, (_, which) => {
    const id = rel.stores[which === "a" ? 0 : 1];
    const store = model.storeById.get(id);
    return store ? nameOf(store) : `"${id}"`;
  });
}

export const GROUP_HEADINGS = {
  [NoteType.CanUse]: "This store might be ideal when:",
  [NoteType.NotIdeal]: "This store is not ideal when:",
  [NoteType.NeverUse]: "You MUST NOT use this store when:",
  [NoteType.UsageRule]: "If you write to this store, follow these rules:",
};

/** The groups of guidance notes, in order; empty groups are left out. `skip` holds types not to print. */
export function guidanceBlocks(notes, key, skip = []) {
  const blocks = [];
  for (const [type, heading] of Object.entries(GROUP_HEADINGS)) {
    const lines = notes.groups[type] ?? [];
    if (skip.includes(type) || !lines.length) continue;
    const body = lines.map(lineText);
    if (notes.cut[type]) {
      body.push(`- ${plural(notes.cut[type], "more note was", "more notes were")} left out. To read every note, run: \`${SCRIPT} describe-store ${key}\``);
    }
    blocks.push([heading, ...body].join("\n"));
  }
  return blocks;
}

/** The line that says how a store is written to, or null for a store written to directly. */
export function writableLine(writable, feeders) {
  switch (writable) {
    case Writable.Indirect:
      return feeders.length
        ? `You cannot write to this store directly. You write to this store only through: ${feeders.map(quoted).join(", ")}.`
        : "You cannot write to this store directly.";
    case Writable.Impossible:
      return "You cannot write to this store.";
    case Writable.Forbidden:
      return "You MUST NOT write to this store.";
    default:
      return null;
  }
}

/** The answer's first section when EXCLUDED_STORAGE_TYPES names a word that is no store (section 12.1). */
export function settingsWarning(words) {
  if (!words.length) return null;
  const paragraphs = words.map(
    (w) =>
      `The setting \`EXCLUDED_STORAGE_TYPES\` names \`${w}\`. \`${w}\` is not the key or another name of any store, so no store was excluded for that word. Tell the user.`,
  );
  return joinBlocks(["# Warning: a problem in this project's settings", ...paragraphs]);
}

/**
 * How a word names a store: "an example of", "another name for", "the key of"; for a plural or a singular,
 * "the plural of `x`, an example of". `w` has `via`, `number` and `base`, as lookUp in lib/model.mjs returns.
 */
export function storeWordRelation(w) {
  const relation = { example: "an example of", alias: "another name for", key: "the key of" }[w.via];
  return w.number ? `the ${w.number} of ${code(w.base ?? w.word)}, ${relation}` : relation;
}

export function examplesLine(model, store) {
  const examples = (store.examples ?? []).slice(0, settings.EXAMPLES_SHOWN);
  if (!examples.length || !model.showsExamples(store)) return null;
  // A part's examples name products. When the project describes every place the part lives in,
  // those products may not be the project's own, so the examples are left out too.
  const places = model.placesOf(store);
  if (places.length && places.every(({ place }) => !model.showsExamples(place))) return null;
  return `Examples: ${examples.map((e) => e.name).join(", ")}.`;
}

export function descriptionText(model, store) {
  return `${store.description} ${model.storeLine(store)}`;
}
