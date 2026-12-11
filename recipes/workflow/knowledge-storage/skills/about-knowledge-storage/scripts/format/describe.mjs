// The text of `describe-store` (examples 11 and 12) and `describe-label` (example 13).

import { NoteType, LabelRelationshipType } from "../lib/model.mjs";
import {
  SCRIPT,
  code,
  descriptionText,
  examplesLine,
  fillNote,
  guidanceBlocks,
  joinBlocks,
  lineText,
  named,
  plural,
  quoted,
  settingsWarning,
  sourceText,
  storeWordRelation,
  tag,
  writableLine,
  youRan,
} from "./common.mjs";

export function formatDescribeStore(model, d, args) {
  const blocks = [youRan(args), settingsWarning(model.unknownExclusionWords)];
  if (!d.found) {
    blocks.push(`That store type was not found. No store has the key, another name or an example called ${code(d.word)}.`);
    if (d.suggestions.length) {
      blocks.push(
        [
          "Did you mean:",
          ...d.suggestions.map(
            (s) => `- ${code(s.word)}: ${storeWordRelation({ ...s, number: null })} the store ${named(s.store)}. To read about that store, run: \`${SCRIPT} describe-store ${s.store.id}\``,
          ),
        ].join("\n"),
      );
    }
    return joinBlocks(blocks);
  }

  const store = d.store;
  if (d.reading) blocks.push(`${code(d.word)} is ${storeWordRelation(d.reading)} the store ${named(store)}.`);
  const aliases = (store.aliases ?? []).map((a) => code(a.id));
  blocks.push(
    `# Store: ${named(store)}`,
    examplesLine(model, store),
    descriptionText(model, store),
    aliases.length
      ? `Other names for this store: ${aliases.join(", ")}. The plural or the singular of each name works too.`
      : "Other names for this store: none.",
  );

  blocks.push(
    "# This store in this project",
    [
      d.projectExcludes
        ? "- This store type is excluded in this project: the setting `EXCLUDED_STORAGE_TYPES` names it. No search in this project returns this store."
        : "- This store type is switched on in this project.",
      d.describesProject
        ? `- The second sentence above describes this store in this project. To change it, set the variable \`${d.variable}\`.`
        : `- This project has not described its own ${quoted(store)}, so the second sentence above is the general one. To describe it, set the variable \`${d.variable}\`.`,
    ].join("\n"),
  );

  const kindLines = d.notes.storeIs.filter((l) => l.source.kind === "kind");
  const otherLines = d.notes.storeIs.filter((l) => l.source.kind !== "kind");
  blocks.push(
    "# What this store is",
    [
      ...kindLines.map(lineText),
      `- ${writableLine(d.writable, d.feeders) ?? "You write to this store directly."}`,
      ...otherLines.map(lineText),
    ].join("\n"),
  );

  blocks.push(
    "# Labels",
    [
      `- This store has these labels: ${d.labels.map(tag).join(", ")}.`,
      `- This store must not be used for information that has any of these labels: ${d.exclusions.length ? d.exclusions.map(tag).join(", ") : "none"}.`,
    ].join("\n"),
  );

  const notes = [
    ...d.notes.mustUse.map((note) =>
      ["You MUST use this store when all of these apply:", ...note.whenAll.map((id) => `- ${tag(id)}: ${model.sentence(id, NoteType.InformationIs)}`)].join("\n"),
    ),
    ...guidanceBlocks(d.notes, store.id),
  ];
  if (notes.length) blocks.push("# Notes", ...notes);

  if (d.relationships.length) {
    const nameOf = (s) => (s.id === store.id ? quoted(s) : named(s));
    blocks.push(
      "# How this store relates to other stores",
      d.relationships.map((rel) => `- ${fillNote(model, rel, nameOf)} ${sourceText({ kind: "relationship", type: rel.type })}`).join("\n"),
    );
  }
  return joinBlocks(blocks);
}

const LABEL_GROUP_HEADINGS = {
  [NoteType.CanUse]: "The store might be ideal when:",
  [NoteType.NotIdeal]: "The store is not ideal when:",
  [NoteType.NeverUse]: "You MUST NOT use the store when:",
  [NoteType.UsageRule]: "If you write to the store, follow these rules:",
};

/** "The information is public: anyone ..." -> "information that is public". */
function informationThat(model, id) {
  const text = model.sentence(id, NoteType.InformationIs);
  if (!text) return `information that has ${tag(id)}`;
  const clause = text.replace(/^The information /, "");
  const colon = clause.indexOf(":");
  return `information that ${colon === -1 ? clause.replace(/\.$/, "") : clause.slice(0, colon)}`;
}

export function formatDescribeLabel(model, d, args) {
  const blocks = [youRan(args), settingsWarning(model.unknownExclusionWords)];
  if (!d.found) {
    blocks.push(`That label was not found. No label has the key or another name ${code(d.word)}.`);
    if (d.suggestion) blocks.push(`Did you mean the label ${tag(d.suggestion)}? If you did, run: \`${SCRIPT} describe-label ${d.suggestion}\``);
    return joinBlocks(blocks);
  }

  const id = d.label.id;
  if (d.reading) {
    let line = `${code(d.word)} was read as the label ${tag(id)}.`;
    if (d.reading.via === "alias") {
      line += d.reading.number
        ? ` ${code(d.word)} is the ${d.reading.number} of ${code(d.reading.word)}, another name for ${tag(id)}.`
        : ` ${code(d.word)} is another name for ${tag(id)}.`;
    } else if (d.reading.number) {
      line += ` ${code(d.word)} is the ${d.reading.number} of ${code(d.reading.word)}.`;
    }
    blocks.push(line);
  }

  blocks.push(`# Label: ${tag(id)}`);
  if (d.informationIs.length) blocks.push([`When you pass ${tag(id)} in a search, this script assumes:`, ...d.informationIs.map((t) => `- ${t}`)].join("\n"));
  if (d.informationIsNot.length) blocks.push([`When you exclude ${tag(id)} in a search, this script assumes:`, ...d.informationIsNot.map((t) => `- ${t}`)].join("\n"));

  const about = [];
  if (d.storeIs.length) about.push(["What the store is:", ...d.storeIs.map((t) => `- ${t}`)].join("\n"));
  for (const [type, heading] of Object.entries(LABEL_GROUP_HEADINGS)) {
    if (d.guidance[type].length) about.push([heading, ...d.guidance[type].map((t) => `- ${t}`)].join("\n"));
  }
  if (about.length) blocks.push(`# About any store that has ${tag(id)}`, ...about);

  if (d.relationships.length) {
    const lines = d.relationships.map(({ from, to, type, note }) => {
      const reason = note ? ` The reason: ${note}` : "";
      return type === LabelRelationshipType.Excludes
        ? `- ${tag(from)} excludes ${tag(to)}. A store that has ${tag(from)} must not be used for ${informationThat(model, to)}, and a search cannot pass both labels.${reason}`
        : `- ${tag(from)} implies ${tag(to)}. A store or a search that has ${tag(from)} also has ${tag(to)}.${reason}`;
    });
    blocks.push(`# How ${tag(id)} relates to other labels`, lines.join("\n"));
  }

  const storeCount = d.stores.length;
  const storesLine =
    storeCount === 0
      ? `- No store has ${tag(id)}.`
      : `- ${plural(storeCount, "store has", "stores have")} ${tag(id)}: ${d.stores.map(named).join(", ")}.`;
  let excludingLine = `- ${plural(d.excludingCount, "store", "stores")} must not be used for information that has ${tag(id)}.`;
  if (d.excludingCount) excludingLine += ` To see whether one store is among them, run: \`${SCRIPT} describe-store <key>\``;
  blocks.push("# Stores", [storesLine, excludingLine].join("\n"));

  const p = d.displayPriority;
  blocks.push(
    `# Other facts about ${tag(id)}`,
    [
      d.aliases.length
        ? `- Other names for this label: ${d.aliases.map(code).join(", ")}. The plural or the singular of each name works too.`
        : `- Other names for this label: none. The plural, ${code(d.plural)}, works too.`,
      d.suggested
        ? "- This label is in the list of labels that the skill shows to agents."
        : "- This label is not in the list of labels that the skill shows to agents.",
      p === 0
        ? "- This label does not move a store up or down the list of results."
        : `- This label moves every store that has it ${p > 0 ? "up" : "down"} the list of results, by ${Math.abs(p)}.`,
    ].join("\n"),
  );
  return joinBlocks(blocks);
}
