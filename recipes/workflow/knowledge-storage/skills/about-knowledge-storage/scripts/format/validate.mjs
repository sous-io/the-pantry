// The text of a `validate` answer (example 14).

import { NoteType } from "../lib/model.mjs";
import { SCRIPT, code, joinBlocks, listAnd, named, plural, settingsWarning, tag, youRan } from "./common.mjs";

const NOTE_TYPE_NAMES = {
  [NoteType.InformationIs]: '"The information is"',
  [NoteType.InformationIsNot]: '"The information is NOT"',
  [NoteType.StoreIs]: '"This store"',
};

const didYouMean = (p) => (p.suggestion ? ` Did you mean ${tag(p.suggestion)}?` : "");
const storeName = (store) => `the store ${named(store)}`;

function problemText(p) {
  switch (p.type) {
    case "store-unknown-label":
      return `The store ${named(p.store)} has a label that does not exist: ${tag(p.label)}.${didYouMean(p)}`;
    case "store-unknown-exclusion":
      return `The store ${named(p.store)} excludes a label that does not exist: ${tag(p.label)}.${didYouMean(p)}`;
    case "store-note-unknown-label":
      return `A note on ${storeName(p.store)} names a label that does not exist: ${tag(p.label)}.${didYouMean(p)}`;
    case "label-note-unknown-label":
      return `A note on the label ${tag(p.owner.id)} names a label that does not exist: ${tag(p.label)}.${didYouMean(p)}`;
    case "label-relationship-unknown-label":
      return `The label ${tag(p.owner.id)} has a "${p.relationship.type.toLowerCase()}" relationship with a label that does not exist: ${tag(p.label)}.${didYouMean(p)}`;
    case "relationship-unknown-store":
      return `A "${relationshipWords(p.relationship.type)}" relationship between ${code(p.relationship.stores[0])} and ${code(p.relationship.stores[1])} names a store that does not exist: ${code(p.id)}.`;
    case "store-contradicts":
      return `The store ${named(p.store)} has both ${tag(p.first)} and ${tag(p.second)}, and ${tag(p.first)} excludes ${tag(p.second)}.`;
    case "part-without-place":
      return p.store.kind === "FORMAT"
        ? `The store ${named(p.store)} is a format, and no "lives in" relationship says which place it is written in.`
        : `The store ${named(p.store)} is a part of a place, and no "lives in" relationship says which place it lives in.`;
    case "indirect-without-feeder":
      return `The store ${named(p.store)} is written to only through another store, and no "appears in" relationship says which store fills it.`;
    case "shared-name-labels":
      return `The labels ${listAnd(p.owners.map((l) => tag(l.id)))} share the key or other name ${code(p.word)}, so a search cannot tell which label is meant.`;
    case "shared-name-stores":
      return `The stores ${listAnd(p.owners.map(named))} share the key or other name ${code(p.word)}, so \`describe-store\` cannot tell which store is meant.`;
    case "label-missing-note":
      return p.noteType === NoteType.StoreIs
        ? `The label ${tag(p.label.id)} has no ${NOTE_TYPE_NAMES[p.noteType]} sentence (a note of type \`${p.noteType}\`).`
        : `The label ${tag(p.label.id)} is in the list of labels that the skill shows to agents, and has no ${NOTE_TYPE_NAMES[p.noteType]} sentence (a note of type \`${p.noteType}\`).`;
    case "must-use-on-label":
      return `The label ${tag(p.label.id)} has a "must use" note. A "must use" note belongs on a store, never on a label.`;
    case "must-use-without-labels":
      return `The "must use" note on ${storeName(p.store)} does not list the labels it applies to (\`whenAll\` is empty).`;
    case "must-use-not-one-store":
      return `The "must use" note on ${storeName(p.store)} does not leave one store. Its labels, ${listAnd(p.labels.map(tag))}, return ${plural(p.results.length, "store", "stores")} when they are used as a search: ${listAnd(p.results.map(named))}. A "must use" note is valid only when its labels return its own store and no other store.`;
    case "same-labels":
      return `The stores ${named(p.stores[0])} and ${named(p.stores[1])} have exactly the same labels, so no search can tell the two stores apart.`;
    case "excluded-must-use":
      return `This project's settings exclude ${storeName(p.store)}, and that store has a "must use" note. A search that meets that note will have nowhere to put the information.`;
    default:
      throw new Error(`Unknown problem: ${p.type}`);
  }
}

/** "LIVES_IN" -> "lives in". */
function relationshipWords(type) {
  return type.toLowerCase().replace(/_/g, " ");
}

export function formatValidate(model, v, args) {
  const { stores, labels, relationships } = v.counts;
  const blocks = [
    youRan(args),
    settingsWarning(model.unknownExclusionWords),
    `Checked ${plural(stores, "store", "stores")}, ${plural(labels, "label", "labels")} and ${plural(relationships, "relationship", "relationships")} between stores. Every check was run against all ${plural(stores, "store", "stores")}. The store types that this project's settings exclude were not left out.`,
  ];
  const numbered = (problems) => problems.map((p, i) => `${i + 1}. ${problemText(p)}`).join("\n");
  if (v.errors.length) blocks.push(`# ${plural(v.errors.length, "error", "errors")}`, numbered(v.errors));
  if (v.warnings.length) blocks.push(`# ${plural(v.warnings.length, "warning", "warnings")}`, numbered(v.warnings));
  blocks.push(
    "# Result",
    v.errors.length
      ? `The data is NOT valid: ${plural(v.errors.length, "error", "errors")}. Fix the ${v.errors.length === 1 ? "error" : "errors"}, then run: \`${SCRIPT} validate\``
      : "The data is valid.",
  );
  return joinBlocks(blocks);
}
