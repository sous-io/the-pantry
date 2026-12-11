// The text of a `where` answer. Its wording and layout are those of examples 01 to 10.

import { NoteType, StoreKind, Writable } from "../lib/model.mjs";
import {
  DESCRIBE_HINT,
  SCRIPT,
  code,
  descriptionText,
  examplesLine,
  fillNote,
  guidanceBlocks,
  joinBlocks,
  lineText,
  listAnd,
  named,
  plural,
  quoted,
  settingsWarning,
  sourceText,
  storeWordRelation,
  tag,
  whereCommand,
  writableLine,
  youRan,
} from "./common.mjs";

const BEFORE_YOU_CHOOSE = [
  "# Before you choose",
  "",
  "- You make the final choice. The notes under each store are there to help you choose.",
  "- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.",
  "- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.",
  '- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".',
  `- ${DESCRIBE_HINT}`,
].join("\n");

export function formatWhere(model, r, args) {
  const t = wording(r);
  const blocks = [youRan(args), settingsWarning(r.settingsWarnings)];
  if (r.showWords) blocks.push(wordsBlock(r));

  switch (r.shape) {
    case "no-labels":
      blocks.push("# Your search\n\nNone of your words was read as a label you passed, so no store was searched. Pass at least one label.");
      break;
    case "refused":
      blocks.push(...refusedBlocks(model, r));
      break;
    case "must-use-excluded":
      blocks.push(
        searchBlock(model, r, t),
        "# Verdict: You don't have a choice",
        `Only one store is available based on your description of the information and you MUST use it: ${named(r.store)}. This project's settings exclude ${quoted(r.store)}. Do not store the information anywhere else. Tell the user.`,
        DESCRIBE_HINT,
      );
      break;
    case "must-use":
      blocks.push(
        searchBlock(model, r, t),
        "# Verdict: You don't have a choice",
        "Only one store is available based on your description of the information and you MUST use it.",
        ...verdictStoreBlocks(model, r),
        relatedBlock(model, r),
        DESCRIBE_HINT,
      );
      break;
    case "too-many":
      blocks.push(searchBlock(model, r, t), ...tooManyBlocks(model, r), excludedBlock(r), DESCRIBE_HINT);
      break;
    case "no-matches":
      blocks.push(
        searchBlock(model, r, t),
        `# No store matched\n\nNo store fits ${fitsPhrase(t.assumptions)}.`,
        almostBlock(r, t),
        excludedBlock(r),
        nextStepsBlock(model, r, t),
      );
      break;
    default:
      blocks.push(
        searchBlock(model, r, t),
        `# ${plural(r.matches.length, "store", "stores")} matched`,
        ...r.matches.flatMap((m, i) => storeBlocks(model, m, r.matches.length > 1 ? i + 1 : null, r, t)),
        relatedBlock(model, r),
        almostBlock(r, t),
        excludedBlock(r),
        BEFORE_YOU_CHOOSE,
      );
  }
  return joinBlocks(blocks);
}

/** Wording that depends on how the words were read and on counts. */
function wording(r) {
  const viaWords = r.showWords;
  const labelsNoun = viaWords ? "labels that your words were read as" : "labels you passed";
  const n = r.passed.length;
  return {
    labelsNoun,
    allPassed: n === 1 ? `the ${viaWords ? "label that your words were read as" : "label you passed"}` : n === 2 ? `both of the ${labelsNoun}` : `all ${n} of the ${labelsNoun}`,
    allExcluded: r.excluded.length === 1 ? "the label you excluded" : `any of the ${r.excluded.length} labels you excluded`,
    assumptions: r.passed.length + r.excluded.length,
  };
}

function fitsPhrase(n) {
  if (n === 1) return "that assumption";
  if (n === 2) return "both of those assumptions together";
  return `all ${n} of those assumptions together`;
}

const tags = (ids) => ids.map(tag).join(", ");

function wordsBlock(r) {
  const lines = r.words.map((w) => {
    const word = code(w.word);
    if (w.as === "label") {
      let line = `- ${word}: read as the label ${tag(w.label)}.`;
      if (w.via === "alias") {
        line += w.number
          ? ` ${word} is the ${w.number} of ${code(w.base)}, another name for ${tag(w.label)}.`
          : ` ${word} is another name for ${tag(w.label)}.`;
      } else if (w.number) {
        line += ` ${word} is the ${w.number} of ${code(w.base)}.`;
      }
      return line;
    }
    if (w.as === "store") {
      return `- ${word}: not a label. ${word} is ${storeWordRelation(w)} the store ${named(w.store)}. A word like this never decides which stores match. It only moves that store up the list.`;
    }
    let line = `- ${word}: not read as anything, and ignored.`;
    const fix = r.misspellings.find((m) => m.word === w);
    if (fix) line += ` Did you mean the label ${tag(w.suggestion)}? If you did, run: \`${whereCommand(fix.command)}\``;
    return line;
  });
  return [`# How your ${plural(r.words.length, "word was", "words were")} read`, "", ...lines].join("\n");
}

function searchBlock(model, r, t) {
  const sentence = (id, type) => {
    const text = model.sentence(id, type);
    return text ? `- ${tag(id)}: ${text}` : `- ${tag(id)}`;
  };
  const passedNoun = r.passed.length === 1 ? t.labelsNoun.replace("labels", "label") : t.labelsNoun;
  const parts = [
    "# Your search",
    [
      `From the ${r.passed.length} ${passedNoun}, this script assumes the following about the information you want to store or find:`,
      ...r.passed.map((id) => sentence(id, NoteType.InformationIs)),
    ].join("\n"),
  ];
  if (r.excluded.length) {
    parts.push(
      [
        `From the ${plural(r.excluded.length, "label", "labels")} you excluded, this script also assumes:`,
        ...r.excluded.map((id) => sentence(id, NoteType.InformationIsNot)),
      ].join("\n"),
    );
  }
  const n = t.assumptions;
  parts.push(
    n === 1
      ? "If that assumption is wrong, change the label and search again."
      : `If ${n === 2 ? "either" : "any"} of those ${n} assumptions is wrong, change the labels and search again.`,
  );
  return joinBlocks(parts);
}

function refusedBlocks(model, r) {
  const { first, second, note, keepFirst, keepSecond } = r.conflict;
  const relation = `(from the relationship between ${tag(first)} and ${tag(second)}: ${tag(first)} excludes ${tag(second)})`;
  return [
    "# Your search was refused",
    [
      "Two of the labels you passed cannot both be true of the same information:",
      `- ${tag(first)}: ${model.sentence(first, NoteType.InformationIs)}`,
      `- ${tag(second)}: ${model.sentence(second, NoteType.InformationIs)}`,
    ].join("\n"),
    note ? `The reason: ${note} ${relation}` : `The reason is not written down. ${relation}`,
    "No store was searched.",
    [
      "# What to do next",
      "",
      "- Decide which of the two sentences above is true of the information, then search again with only that label.",
      `- If the first sentence is true, run: \`${whereCommand(keepFirst)}\``,
      `- If the second sentence is true, run: \`${whereCommand(keepSecond)}\``,
      "- If you believe both sentences are true, do not store the information anywhere. Tell the user which command you ran and what the information is.",
    ].join("\n"),
  ];
}

function heading(m, number) {
  const store = m.cand.store;
  const where = m.place ? `, in the store ${named(m.place.store)}` : "";
  return `## Store${number ? ` ${number}` : ""}: ${named(store)}${where}`;
}

/** The block saying that a part or a format lives in a place, with the place's description. */
function partBlock(model, m) {
  if (!m.place) return null;
  const part = m.cand.store;
  const place = m.place.store;
  const opening =
    part.kind === StoreKind.Format
      ? `${quoted(part)} is a format. It has no address of its own:`
      : `${quoted(part)} is a part of another store. It has no address of its own:`;
  return [
    opening,
    `- ${fillNote(model, m.place.livesIn)} ${sourceText({ kind: "relationship", type: m.place.livesIn.type })}`,
    `- ${named(place)}: ${descriptionText(model, place)}`,
  ].join("\n");
}

function storeBlocks(model, m, number, r, t) {
  const store = m.cand.store;
  const blocks = [heading(m, number), examplesLine(model, store), descriptionText(model, store), partBlock(model, m)];
  if (m.notes.storeIs.length) blocks.push(["What this store is:", ...m.notes.storeIs.map(lineText)].join("\n"));
  blocks.push(writableLine(m.writable, m.feeders));
  blocks.push(["This store is listed because:", ...listedBecause(m, r, t)].join("\n"));
  if (m.links.length) {
    blocks.push(
      [
        "How this store relates to other stores:",
        ...m.links.map((rel) => `- ${fillNote(model, rel)} ${sourceText({ kind: "relationship", type: rel.type })}`),
      ].join("\n"),
    );
  }
  if (m.moreSpecific?.length) {
    blocks.push(
      [
        "More specific places inside this store:",
        ...m.moreSpecific.map(
          (p) => `- Store: ${named(p.store)}: ${model.sentence(p.label, NoteType.InformationIs)} To search for this store, add: ${code(p.label)}`,
        ),
      ].join("\n"),
    );
  }
  for (const note of m.notes.mustUse) {
    blocks.push(
      [
        "You MUST use this store when all of these apply:",
        ...note.whenAll.map(
          (id) =>
            `- ${tag(id)}: ${model.sentence(id, NoteType.InformationIs)} (${r.inclusions.includes(id) ? "you passed this label" : "you did not pass this label"})`,
        ),
      ].join("\n"),
    );
  }
  // Rules for writing belong to the store the agent actually writes to (section 10, point 3).
  blocks.push(...guidanceBlocks(m.notes, store.id, m.writable === Writable.Direct ? [] : [NoteType.UsageRule]));
  return blocks;
}

function listedBecause(m, r, t) {
  const lines = [];
  if (!m.place) {
    lines.push(`- This store has ${t.allPassed}: ${tags(r.passed)}.`);
    if (r.excluded.length) lines.push(`- This store does not have ${t.allExcluded}: ${tags(r.excluded)}.`);
  } else {
    const part = quoted(m.cand.store);
    const place = quoted(m.place.store);
    const whose = (ids, store) => `${listAnd(ids.map(tag))} ${ids.length === 1 ? "is a label" : "are labels"} of ${store}`;
    const owners = [];
    if (m.ownLabels.length) owners.push(whose(m.ownLabels, part));
    if (m.placeLabels.length) owners.push(whose(m.placeLabels, place));
    lines.push(`- ${part} and ${place} together have ${t.allPassed}: ${owners.join("; ")}.`);
    lines.push(
      m.place.alsoMatched
        ? `- ${place} is also listed as a store of its own.`
        : `- ${place} is not listed as a store of its own, because ${place} does not have ${m.place.missing.length} of the ${t.labelsNoun}: ${tags(m.place.missing)}.`,
    );
    if (r.excluded.length) lines.push(`- ${part} and ${place} do not have ${t.allExcluded}: ${tags(r.excluded)}.`);
  }
  for (const w of m.pointedBy) {
    lines.push(`- You mentioned ${code(w.word)}, which is ${storeWordRelation(w)} this store. That moved this store up the list.`);
  }
  return lines;
}

/** The single store of a "must use" answer, cut down as section 10.1 says. */
function verdictStoreBlocks(model, r) {
  const m = r.match;
  return [
    heading(m, null),
    examplesLine(model, m.cand.store),
    descriptionText(model, m.cand.store),
    [
      "You MUST use this store, because all of these apply to your search:",
      ...r.mustUseLabels.map((id) => `- ${tag(id)}: ${model.sentence(id, NoteType.InformationIs)}`),
    ].join("\n"),
    ...guidanceBlocks(m.notes, m.cand.store.id, [NoteType.CanUse, NoteType.NotIdeal, ...(m.writable === Writable.Direct ? [] : [NoteType.UsageRule])]),
  ];
}

/** Stores brought in by a relationship (section 7.5). */
function relatedBlock(model, r) {
  if (!r.related.length) return null;
  const n = r.related.length;
  const head = `# ${plural(n, "related store", "related stores")}`;
  let intro =
    n === 1
      ? "This store did not match your search. It is shown because a store that matched is related to it."
      : `These ${n} stores did not match your search. Each one is shown because a store that matched is related to it.`;
  const despite = r.related
    .filter((x) => x.excludedLabels.length)
    .map((x) => `${quoted(x.store)} has the ${x.excludedLabels.length === 1 ? "label" : "labels"} ${listAnd(x.excludedLabels.map(tag))}`);
  if (despite.length) intro += ` A related store is shown whatever labels you excluded: ${despite.join("; ")}.`;
  const items = r.related.map((x) => {
    const name = quoted(x.store);
    return [
      `- Store: ${named(x.store)}`,
      ...x.relationships.map((rel) => `  - ${fillNote(model, rel)} ${sourceText({ kind: "relationship", type: rel.type })}`),
      ...x.mustUse.map((note) => `  - You MUST use ${name} when all of these apply: ${tags(note.whenAll)}. (from this store)`),
      ...x.neverUse.map((line) => `  - You MUST NOT use ${name} when: ${line.text} ${sourceText(line.source)}`),
    ].join("\n");
  });
  return joinBlocks([head, intro, items.join("\n")]);
}

function almostBlock(r, t) {
  if (!r.almost.length) return null;
  const n = r.almost.length;
  const parts = [`# ${plural(n, "store", "stores")} almost matched`];
  if (r.shape === "no-matches" && r.almost.every((a) => a.label)) {
    const p = r.passed.length;
    parts.push(
      `${n === 1 ? "This store fits" : `Each of these ${n} stores fits`} ${p - 1} of the ${p} ${t.labelsNoun}, and was left out because of 1 label.`,
    );
  }
  parts.push(r.almost.map((a) => `- Store: ${named(a.store)}: ${almostReason(a, t)}`).join("\n"));
  return joinBlocks(parts);
}

function almostReason(a, t) {
  const q = quoted(a.store);
  if (a.label) {
    return a.reason === "missing"
      ? `${q} was left out because ${q} does not have 1 of the ${t.labelsNoun}: ${tag(a.label)}.`
      : `${q} was left out because ${q} must not be used for information with 1 of the ${t.labelsNoun}: ${tag(a.label)}.`;
  }
  const clauses = [];
  const v = a.verdict;
  if (!v) clauses.push(`${q} is a part of another store, and no place it lives in matched together with it`);
  else {
    if (v.missing.length) clauses.push(`${q} does not have ${v.missing.length} of the ${t.labelsNoun}: ${tags(v.missing)}`);
    if (v.excludedByStore.length) clauses.push(`${q} must not be used for information with ${v.excludedByStore.length} of the ${t.labelsNoun}: ${tags(v.excludedByStore)}`);
    if (v.excludedBySearch.length) clauses.push(`${q} has ${v.excludedBySearch.length} of the labels you excluded: ${tags(v.excludedBySearch)}`);
  }
  return `${q} was left out because ${clauses.join(", and ")}. You mentioned ${code(a.word.word)}, which is ${storeWordRelation(a.word)} ${q}.`;
}

function nextStepsBlock(model, r, t) {
  const lines = ["# What to do next", ""];
  const n = r.almost.length;
  if (r.checkFirst) {
    const { label, count, command } = r.checkFirst;
    let lead;
    if (n === 1) lead = `The store above was left out because of the label ${tag(label)}.`;
    else if (count === n) lead = `${n === 2 ? "Both stores" : `All ${n} stores`} above were left out because of the same label: ${tag(label)}.`;
    else lead = `${count} of the ${n} stores above were left out because of the label ${tag(label)}.`;
    lines.push(`- ${lead} Check that assumption first: "${model.sentence(label, NoteType.InformationIs)}"`);
    lines.push(`- If that assumption is wrong, run: \`${whereCommand(command)}\``);
  }
  const a = t.assumptions;
  const allRight = a === 1 ? "that assumption is right" : a === 2 ? "both assumptions are right" : `all ${a} assumptions are right`;
  const dontPick = n === 0 ? "" : n === 1 ? " Do not pick the store above anyway." : ` Do not pick one of the ${n} stores above anyway.`;
  lines.push(`- If ${allRight}, no store in this data fits the information.${dontPick} Tell the user which command you ran and what you need to store or find.`);
  lines.push(`- ${DESCRIBE_HINT}`);
  return lines.join("\n");
}

function tooManyBlocks(model, r) {
  const total = r.matches.length;
  const blocks = [
    "# Too many stores matched",
    `${total} stores matched. That is too many to describe in full, so this answer does not describe them. Add one or more labels to narrow the search.`,
  ];
  if (r.splits.length) {
    blocks.push(
      "## Labels that would narrow the search",
      `${r.splits.length === 1 ? "This label splits" : `These ${r.splits.length} labels split`} the ${total} matched stores most evenly. For each label, decide which of its two sentences is true of the information, then search again with the command shown under that sentence.`,
    );
    for (const s of r.splits) {
      blocks.push(
        `### ${tag(s.label)}: ${s.have} of the ${total} matched stores have this label, and ${total - s.have} do not`,
        [
          `- "${model.sentence(s.label, NoteType.InformationIs)}"`,
          `  If that sentence is true, run: \`${whereCommand(s.includeCommand)}\``,
          `- "${model.sentence(s.label, NoteType.InformationIsNot)}"`,
          `  If that sentence is true, run: \`${whereCommand(s.excludeCommand)}\``,
        ].join("\n"),
      );
    }
    blocks.push("If you cannot tell which sentence of a label is true, leave that label out and use another label. You can add more than one label to the same search.");
  }
  blocks.push(
    `## The ${total} stores that matched`,
    r.matches.map((c) => `- Store: ${named(c.store)}${c.place ? `, in the store ${named(c.place)}` : ""}`).join("\n"),
  );
  return blocks;
}

/** The footnote for store types the project excluded that would have matched (section 12.1). */
function excludedBlock(r) {
  const ids = r.excludedMatches;
  if (!ids.length) return null;
  const one = ids.length === 1;
  return joinBlocks([
    `# ${one ? "1 store type is" : `${ids.length} store types are`} excluded in this project`,
    `This project's settings excluded ${plural(ids.length, "store type", "store types")} that would otherwise have matched: ${ids.map(code).join(", ")}.`,
    [
      `- Do not store the information in an excluded store type. The setting says that this project does not use ${one ? "it" : "them"}.`,
      one
        ? `- To read about the excluded store type, run: \`${SCRIPT} describe-store ${ids[0]}\``
        : `- To read about an excluded store type, run: \`${SCRIPT} describe-store <key>\``,
    ].join("\n"),
  ]);
}
