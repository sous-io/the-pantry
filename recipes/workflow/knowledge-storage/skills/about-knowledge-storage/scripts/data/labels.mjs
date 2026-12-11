// @ts-check
// Every label. See BUILD-SPEC.md, sections 5.2 and 6, for what a label is and how its sentences are written.
//
// A label's three sentences state one definition, word for word:
//   is     "The information ..."        printed when an agent passes the label in a search
//   isNot  "The information ... NOT ..." printed when an agent excludes the label
//   store  "This store ..."             printed under every store that has the label
// A label that agents do not search by (suggested: false) has only the third.

/** @typedef {import("../types.ts").Label} Label */

/**
 * Builds one label. Note keys are made from the label's id, so each note is unique across the whole data set.
 * @param {string} id
 * @param {{ is?: string, isNot?: string, store: string, aliases?: [string, string][],
 *   notes?: [string, string, number?][], relationships?: Label["relationships"],
 *   displayPriority?: number, suggested?: boolean, writable?: string }} parts
 * @returns {Label}
 */
function label(id, parts) {
  /** @type {Record<string, any>} */
  const notes = {};
  if (parts.is) notes[`${id}-is`] = { type: "INFORMATION_IS", text: parts.is };
  if (parts.isNot) notes[`${id}-is-not`] = { type: "INFORMATION_IS_NOT", text: parts.isNot };
  notes[`${id}-store`] = { type: "STORE_IS", text: parts.store };
  (parts.notes ?? []).forEach(([type, text, priority], index) => {
    notes[`${id}-${index + 1}`] = priority === undefined ? { type, text } : { type, text, priority };
  });
  /** @type {any} */
  const result = { id, notes };
  if (parts.aliases) result.aliases = parts.aliases.map(([aliasId, name]) => ({ id: aliasId, name }));
  if (parts.relationships) result.relationships = parts.relationships;
  if (parts.displayPriority !== undefined) result.displayPriority = parts.displayPriority;
  if (parts.suggested === false) result.suggested = false;
  if (parts.writable) result.writable = parts.writable;
  return result;
}

const CAN = "CAN_USE";
const NOT_IDEAL = "NOT_IDEAL";
const RULE = "USAGE_RULE";

/** @type {Label[]} */
export const labels = [
  // ---------------------------------------------------------------------------------------------
  // What the information is
  // ---------------------------------------------------------------------------------------------
  label("rule", {
    is: "The information is a rule: something that agents and people must follow.",
    isNot: "The information is NOT a rule: it is not something that agents and people must follow.",
    store: "This store holds rules: things that agents and people must follow.",
    aliases: [["convention", "convention"], ["instruction", "instruction"]],
    notes: [[RULE, "Write each rule as an instruction that says exactly what to do, or what never to do."]],
  }),
  label("law", {
    is: "The information is a law: a rule that is never broken, whatever the trade-off.",
    isNot: "The information is NOT a law: it is not a rule that is never broken, whatever the trade-off.",
    store: "This store holds laws: rules that are never broken, whatever the trade-off.",
    relationships: [{ type: "IMPLIES", labels: ["rule"], note: "Every law is a rule." }],
    notes: [
      [NOT_IDEAL, "The rule has exceptions, or the rule is only a preference. A law has neither."],
      [RULE, "Write each law as one short statement, and name the user's ruling that the law comes from."],
      [RULE, "Add or change a law only when the user has ruled on that change."],
    ],
  }),
  label("principle", {
    is: "The information is a principle: a value used to weigh a trade-off that no rule settles.",
    isNot: "The information is NOT a principle: it is not a value used to weigh a trade-off that no rule settles.",
    store: "This store holds principles: values used to weigh a trade-off that no rule settles.",
    aliases: [["tenet", "tenet"], ["value", "value"]],
    notes: [[NOT_IDEAL, "The information says exactly what to do in one situation. A principle only helps to choose."]],
  }),
  label("goal", {
    is: "The information is a goal: something that a project or a team is trying to achieve.",
    isNot: "The information is NOT a goal: it is not something that a project or a team is trying to achieve.",
    store: "This store holds goals: things that a project or a team is trying to achieve.",
    aliases: [["objective", "objective"], ["aim", "aim"]],
    notes: [[RULE, "Write each goal so that a reader can tell whether the goal has been reached."]],
  }),
  label("how-to", {
    is: "The information is a how-to: the steps for doing a task.",
    isNot: "The information is NOT a how-to: it is not the steps for doing a task.",
    store: "This store holds how-tos: the steps for doing tasks.",
    aliases: [["procedure", "procedure"], ["runbook", "runbook"], ["steps", "steps"]],
    notes: [[RULE, "Write the steps in the order they are done, one action in each step."]],
  }),
  label("how-it-works", {
    is: "The information is an explanation of how something works right now.",
    isNot: "The information is NOT an explanation of how something works right now.",
    store: "This store holds explanations of how something works right now.",
    aliases: [["explanation", "explanation"], ["design", "design"], ["architecture", "architecture"]],
    notes: [
      [NOT_IDEAL, "The information is about how something used to work, or about why it was changed."],
      [RULE, "When the thing that is explained changes, change the explanation in the same piece of work."],
    ],
  }),
  label("what-exists", {
    is: "The information is a record of what exists right now, such as accounts, machines, domains or other resources.",
    isNot: "The information is NOT a record of what exists right now, such as accounts, machines, domains or other resources.",
    store: "This store holds records of what exists right now, such as accounts, machines, domains or other resources.",
    aliases: [["inventory", "inventory"], ["catalog", "catalog"]],
    notes: [[RULE, "Keep each record in one place only, and show it elsewhere by generating it from that place."]],
  }),
  label("setting", {
    is: "The information is a setting: a value that a program reads while it runs.",
    isNot: "The information is NOT a setting: it is not a value that a program reads while it runs.",
    store: "This store holds settings: values that a program reads while it runs.",
    aliases: [["runtime-value", "runtime value"], ["config-value", "configuration value"], ["parameter", "parameter"]],
    notes: [[RULE, "Keep each setting in one place only. Everything else that needs the setting reads it from that place."]],
  }),
  label("decision", {
    is: "The information is a decision: something that was decided, and why.",
    isNot: "The information is NOT a decision: it is not something that was decided, and why.",
    store: "This store holds decisions: things that were decided, and why.",
    aliases: [["ruling", "ruling"]],
    notes: [[RULE, "Write down who decided, the date, the reasons, and the options that were turned down."]],
  }),
  label("work", {
    is: "The information is work: something to be done, such as a feature to build or a problem to fix, and what the result must satisfy.",
    isNot: "The information is NOT work: it is not something to be done, such as a feature to build or a problem to fix.",
    store: "This store holds work: things to be done, such as features to build or problems to fix, and what each result must satisfy.",
    aliases: [["requirement", "requirement"], ["ticket", "ticket"], ["todo", "to-do"], ["bug", "bug"], ["bug-report", "bug report"], ["defect", "defect"]],
    notes: [[RULE, "State what the result must satisfy so that someone else can check the finished work against it."]],
  }),
  label("plan", {
    is: "The information is a plan: an idea or a design that is not settled yet.",
    isNot: "The information is NOT a plan: it is not an idea or a design that is not settled yet.",
    store: "This store holds plans: ideas and designs that are not settled yet.",
    aliases: [["proposal", "proposal"], ["brainstorm", "brainstorm"], ["spec", "specification"]],
    notes: [[NOT_IDEAL, "The idea or the design is settled. A settled plan is no longer a plan."]],
  }),
  label("progress", {
    is: "The information is progress: where a piece of work stands, what is done and what is left.",
    isNot: "The information is NOT progress: it is not where a piece of work stands, what is done and what is left.",
    store: "This store holds progress: where a piece of work stands, what is done and what is left.",
    aliases: [["status", "status"]],
    notes: [[RULE, "Write progress so that someone who was not there can continue the work from it."]],
  }),
  label("finding", {
    is: "The information is a finding: something learned from research or debugging, true at the time it was found. A problem that still has to be fixed is `work`, not a finding.",
    isNot: "The information is NOT a finding: it is not something learned from research or debugging, true at the time it was found.",
    store: "This store holds findings: things learned from research or debugging, true at the time they were found.",
    aliases: [["discovery", "discovery"], ["result", "result"]],
    notes: [[RULE, "Write down the date of the finding and how the finding was reached."]],
  }),
  label("change", {
    is: "The information is a change: an account of what was changed in a project, and why.",
    isNot: "The information is NOT a change: it is not an account of what was changed in a project, and why.",
    store: "This store holds changes: accounts of what was changed in a project, and why.",
    notes: [[RULE, "Say why the change was made, not only what was changed."]],
  }),
  label("secret", {
    is: "The information is a secret: a password, token, key or recovery code, or anything that would reveal one.",
    isNot: "The information is NOT a secret: it is not a password, token, key or recovery code, and it would not reveal one.",
    store: "This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one.",
    aliases: [["credential", "credential"], ["password", "password"], ["token", "token"]],
    relationships: [
      { type: "EXCLUDES", labels: ["public"], note: "A secret never goes anywhere the public can read." },
    ],
    notes: [[RULE, "Never print, log or paste a secret value."]],
  }),
  label("about-a-secret", {
    is: "The information is about a secret, such as where the secret is used or how to replace the secret, and does not reveal the secret.",
    isNot: "The information is NOT about a secret, such as where the secret is used or how to replace the secret.",
    store: "This store holds information about secrets, such as where a secret is used or how to replace the secret, that does not reveal the secret.",
    notes: [[RULE, "Write the name of the secret, never the value of the secret."]],
  }),
  label("file", {
    is: "The information is a file: something that has to be kept as a file, such as an image, a PDF or a spreadsheet.",
    isNot: "The information is NOT a file: it is not something that has to be kept as a file, such as an image, a PDF or a spreadsheet.",
    store: "This store holds files: things that have to be kept as files, such as images, PDFs or spreadsheets.",
    aliases: [["attachment", "attachment"]],
    notes: [[RULE, "Link the file from every record that needs the file, so that people can find the file."]],
  }),
  label("diagram", {
    is: "The information is a diagram: a picture of how parts fit together.",
    isNot: "The information is NOT a diagram: it is not a picture of how parts fit together.",
    store: "This store holds diagrams: pictures of how parts fit together.",
    aliases: [["chart", "chart"], ["drawing", "drawing"]],
    notes: [[RULE, "Write the diagram as text when the place the diagram lives in can show the diagram from text, so that a change to the diagram can be reviewed."]],
  }),
  label("conversation", {
    is: "The information is a conversation: something that people said to each other.",
    isNot: "The information is NOT a conversation: it is not something that people said to each other.",
    store: "This store holds conversations: things that people said to each other.",
    aliases: [["discussion", "discussion"]],
    notes: [[RULE, "When a conversation settles something, write what was settled in the store where that kind of information belongs."]],
  }),
  label("review", {
    is: "The information is a review: a reviewer's question or request about a proposed change, or the reply to one.",
    isNot: "The information is NOT a review: it is not a reviewer's question or request about a proposed change, or the reply to one.",
    store: "This store holds reviews: reviewers' questions and requests about a proposed change, and the replies to them.",
    aliases: [["review-comment", "review comment"]],
  }),
  label("event", {
    is: "The information is an event: something that happens at a set time, such as a meeting or a deadline.",
    isNot: "The information is NOT an event: it is not something that happens at a set time, such as a meeting or a deadline.",
    store: "This store holds events: things that happen at a set time, such as meetings or deadlines.",
    aliases: [["meeting", "meeting"], ["deadline", "deadline"]],
  }),
  label("history", {
    is: "The information is history: a record, kept automatically, of what was changed, when, and by whom.",
    isNot: "The information is NOT history: it is not a record, kept automatically, of what was changed, when, and by whom.",
    store: "This store holds history: a record, kept automatically, of what was changed, when, and by whom.",
    notes: [[NOT_IDEAL, "The information is needed to know how something is right now. History says how something was."]],
  }),
  label("research", {
    is: "The information is research: raw material gathered for one piece of work, such as notes, downloads or drafts.",
    isNot: "The information is NOT research: it is not raw material gathered for one piece of work, such as notes, downloads or drafts.",
    store: "This store holds research: raw material gathered for one piece of work, such as notes, downloads or drafts.",
    notes: [[RULE, "Before the work ends, move anything that later work will need out of the research and into the store where it belongs."]],
  }),

  // ---------------------------------------------------------------------------------------------
  // What a part of a place is about. Each of these sets one part apart from the place it lives in.
  // ---------------------------------------------------------------------------------------------
  label("load-trigger", {
    is: "The information is a load trigger: a statement of when an agent must load a skill.",
    isNot: "The information is NOT a load trigger: it is not a statement of when an agent must load a skill.",
    store: "This store holds load triggers: statements of when an agent must load a skill.",
    notes: [
      [NOT_IDEAL, "The information is what an agent does after the skill is loaded. A load trigger says only when to load the skill."],
      [RULE, "Name the exact situations in which an agent must load the skill, so that an agent can decide without opening the skill."],
    ],
  }),
  label("repeated-text", {
    is: "The information is repeated text: wording that several instructions must contain, word for word.",
    isNot: "The information is NOT repeated text: it is not wording that several instructions must contain, word for word.",
    store: "This store holds repeated text: wording that several instructions must contain, word for word.",
    notes: [[RULE, "Write the wording once, and include it wherever it is needed. Never paste a second copy."]],
  }),
  label("about-a-line", {
    is: "The information explains one line or a few lines of code or configuration.",
    isNot: "The information does NOT explain one line or a few lines of code or configuration.",
    store: "This store holds explanations of one line or a few lines of code or configuration.",
    notes: [[RULE, "Explain why the lines are the way they are. The lines themselves already say what they do."]],
  }),
  label("about-a-function", {
    is: "The information explains one function or one type: its purpose, its inputs and its result.",
    isNot: "The information does NOT explain one function or one type: its purpose, its inputs and its result.",
    store: "This store holds explanations of one function or one type: its purpose, its inputs and its result.",
  }),
  label("about-a-file", {
    is: "The information explains one file: what the file is for.",
    isNot: "The information does NOT explain one file: what the file is for.",
    store: "This store holds explanations of one file: what the file is for.",
  }),
  label("about-a-folder", {
    is: "The information introduces one folder or one repository: its contents and how to start.",
    isNot: "The information does NOT introduce one folder or one repository: its contents and how to start.",
    store: "This store holds introductions to one folder or one repository: its contents and how to start.",
  }),
  label("about-a-command", {
    is: "The information says how to use one command: what the command does and what it accepts.",
    isNot: "The information does NOT say how to use one command: what the command does and what it accepts.",
    store: "This store holds descriptions of how to use one command: what the command does and what it accepts.",
  }),
  label("about-a-failure", {
    is: "The information says what went wrong when a program failed, and what to do about the failure.",
    isNot: "The information does NOT say what went wrong when a program failed, and what to do about the failure.",
    store: "This store holds statements of what went wrong when a program failed, and what to do about the failure.",
    notes: [[RULE, "Say what the person who sees the failure can do next."]],
  }),
  label("about-a-resource", {
    is: "The information describes one resource in a running system, such as what the resource is for or who owns the resource.",
    isNot: "The information does NOT describe one resource in a running system, such as what the resource is for or who owns the resource.",
    store: "This store holds descriptions of one resource in a running system, such as what the resource is for or who owns the resource.",
  }),
  label("about-a-package", {
    is: "The information describes one package: its purpose, its commands and its dependencies.",
    isNot: "The information does NOT describe one package: its purpose, its commands and its dependencies.",
    store: "This store holds descriptions of one package: its purpose, its commands and its dependencies.",
  }),
  label("shape-of-data", {
    is: "The information is the exact shape of data: the names, types and allowed values of its fields.",
    isNot: "The information is NOT the exact shape of data: the names, types and allowed values of its fields.",
    store: "This store holds the exact shape of data: the names, types and allowed values of its fields.",
    aliases: [["schema", "schema"], ["type-definition", "type definition"]],
  }),
  label("expected-behavior", {
    is: "The information is expected behavior: a statement of what a program must do, written so that a machine can check it.",
    isNot: "The information is NOT expected behavior: it is not a statement of what a program must do, written so that a machine can check it.",
    store: "This store holds expected behavior: statements of what a program must do, written so that a machine can check them.",
    aliases: [["test-case", "test case"]],
  }),
  label("short-marker", {
    is: "The information is a short marker: a state, a version number or a ticket number that fits in a few words.",
    isNot: "The information is NOT a short marker: it is not a state, a version number or a ticket number that fits in a few words.",
    store: "This store holds short markers: states, version numbers or ticket numbers that fit in a few words.",
    notes: [[NOT_IDEAL, "The information needs a sentence or more. A short marker has no room for an explanation."]],
  }),

  // ---------------------------------------------------------------------------------------------
  // Facts about the information. Where stores exist for both ends of a question, each end is its own label.
  // `public` and `personal` have no opposite label. Most stores are neutral: a project's docs are public in an
  // open project and private in a closed one. A label for the opposite end would have to sit on every neutral
  // store, and its sentence ("This store holds information that anyone in the world may read") would be false for
  // half of them. An agent rules public or personal stores out with a search exclusion instead.
  // ---------------------------------------------------------------------------------------------
  label("this-project", {
    is: "The information applies to this project.",
    isNot: "The information does NOT apply to this project.",
    store: "This store holds information that applies to this project.",
  }),
  label("several-projects", {
    is: "The information applies to several projects.",
    isNot: "The information does NOT apply to several projects.",
    store: "This store holds information that applies to several projects.",
    aliases: [["cross-project", "cross-project"]],
    notes: [
      [CAN, "More than one project needs the information, and no single project owns the information."],
      [RULE, "Write the information so that a reader in any of the projects understands the information."],
    ],
  }),
  label("this-machine", {
    is: "The information applies only to this machine.",
    isNot: "The information does NOT apply only to this machine.",
    store: "This store holds information that applies only to this machine.",
    aliases: [["machine-local", "machine-local"], ["local", "local"]],
  }),
  label("temporary", {
    is: "The information is temporary: the information stops mattering when the current work ends.",
    isNot: "The information is NOT temporary: the information keeps mattering after the current work ends.",
    store: "This store holds information that is temporary: the information stops mattering when the current work ends.",
    aliases: [["in-progress", "in progress"]],
    notes: [[RULE, "Before the current work ends, move anything that keeps mattering into a store that holds lasting information."]],
  }),
  label("lasting", {
    is: "The information is lasting: the information keeps mattering after the current work ends.",
    isNot: "The information is NOT lasting: the information stops mattering when the current work ends.",
    store: "This store holds information that keeps mattering after the current work ends.",
    aliases: [["permanent", "permanent"], ["durable", "durable"]],
  }),
  label("personal", {
    is: "The information is personal: the information belongs to one person, and nobody else relies on the information.",
    isNot: "The information is NOT personal: other people rely on the information.",
    store: "This store holds information that belongs to one person, and that nobody else relies on.",
    relationships: [
      { type: "EXCLUDES", labels: ["public"], note: "Information that belongs to one person is not for anyone in the world to read." },
    ],
  }),
  label("public", {
    is: "The information is public: anyone in the world may read the information.",
    isNot: "The information is NOT public: not everyone in the world may read the information.",
    store: "This store holds information that anyone in the world may read.",
    notes: [[RULE, "Never name a real organization, project, person or address that is not already public. Use made-up names in examples."]],
  }),
  label("for-agents", {
    is: "The information is written mainly for agents to read.",
    isNot: "The information is NOT written mainly for agents to read.",
    store: "This store holds information that is written mainly for agents to read.",
    notes: [[RULE, "Word the information for an agent to act on: say what to do, exactly, in as few words as stay clear."]],
  }),
  label("for-people", {
    is: "The information is written mainly for people to read.",
    isNot: "The information is NOT written mainly for people to read.",
    store: "This store holds information that is written mainly for people to read.",
  }),
  label("for-users", {
    is: "The information is written mainly for the people who use the product.",
    isNot: "The information is NOT written mainly for the people who use the product.",
    store: "This store holds information that is written mainly for the people who use the product.",
    relationships: [{ type: "IMPLIES", labels: ["for-people"], note: "The people who use the product are people." }],
    notes: [
      [CAN, "The people who use the product must do something differently because of the information."],
      [NOT_IDEAL, "The people who use the product would not understand the information, or would have no use for the information."],
      [RULE, "Write the information in words that the people who use the product would use themselves."],
    ],
  }),
  label("for-maintainers", {
    is: "The information is written mainly for the people who maintain the project's files.",
    isNot: "The information is NOT written mainly for the people who maintain the project's files.",
    store: "This store holds information that is written mainly for the people who maintain the project's files.",
    relationships: [{ type: "IMPLIES", labels: ["for-people"], note: "The people who maintain the project's files are people." }],
    notes: [
      [CAN, "The people who maintain the project's files will later ask why the files are the way they are, and the information answers that question."],
      [NOT_IDEAL, "The information is needed by people who do not maintain the project's files. Those people do not read this store."],
    ],
  }),
  label("for-reviewers", {
    is: "The information is written mainly for the people who decide whether a change is accepted.",
    isNot: "The information is NOT written mainly for the people who decide whether a change is accepted.",
    store: "This store holds information that is written mainly for the people who decide whether a change is accepted.",
    relationships: [{ type: "IMPLIES", labels: ["for-people"], note: "The people who decide whether a change is accepted are people." }],
    notes: [[CAN, "The people who decide whether a change is accepted need the information to make that decision."]],
  }),
  label("every-session", {
    is: "The information is needed by every agent session in this project from the start, whatever the task.",
    isNot: "The information is NOT needed by every agent session in this project from the start, whatever the task.",
    store: "This store holds information that is needed by every agent session in this project from the start, whatever the task.",
    aliases: [["always-loaded", "always loaded"], ["auto-loaded", "auto-loaded"]],
    relationships: [{ type: "IMPLIES", labels: ["for-agents"], note: "Only agents have agent sessions." }],
    notes: [
      [NOT_IDEAL, "The information is needed only during some tasks. Whatever this store gives to every agent session is loaded whether the session needs it or not, and that wastes money on excessive tokens."],
      [RULE, "Give a line to every agent session only when nearly every agent session needs that line."],
    ],
  }),
  label("some-tasks", {
    is: "The information is needed only during some tasks.",
    isNot: "The information is NOT needed only during some tasks.",
    store: "This store holds information that is needed only during some tasks.",
    aliases: [["on-demand", "on demand"]],
    notes: [[CAN, "The information is long, or only one kind of task needs the information."]],
  }),
  label("others-must-see", {
    is: "The information must be seen by other people, such as teammates or stakeholders.",
    isNot: "The information does NOT have to be seen by other people, such as teammates or stakeholders.",
    store: "This store holds information that other people, such as teammates or stakeholders, must see.",
    aliases: [["announce", "announce"]],
  }),
  label("changes-often", {
    is: "The information changes often.",
    isNot: "The information does NOT change often.",
    store: "This store holds information that changes often.",
    aliases: [["volatile", "volatile"]],
    notes: [[RULE, "When it matters that the information is right, check the information against the system itself before you rely on the information."]],
  }),
  label("finished", {
    is: "The information is finished: nobody will edit the information again.",
    isNot: "The information is NOT finished: somebody still edits the information.",
    store: "This store holds information that is finished: nobody will edit the information again.",
    aliases: [["archived", "archived"], ["final", "final"]],
    notes: [
      [CAN, "Nobody will edit the information again, and the information must still be kept."],
      [NOT_IDEAL, "Somebody still edits the information."],
    ],
  }),
  label("still-edited", {
    is: "The information is still edited: people keep changing the information.",
    isNot: "The information is NOT still edited: nobody will change the information again.",
    store: "This store holds information that people keep changing.",
    aliases: [["living", "living"]],
  }),

  label("run-record", {
    is: "The information is a run record: what a program did while the program ran.",
    isNot: "The information is NOT a run record: it is not what a program did while the program ran.",
    store: "This store holds run records: what programs did while the programs ran.",
    aliases: [["log", "log"], ["output", "output"]],
  }),

  // ---------------------------------------------------------------------------------------------
  // Labels that describe a store and that an agent would not search by.
  // ---------------------------------------------------------------------------------------------
  label("kept-on-one-machine", {
    store: "This store is kept on one machine only: no other machine and no other person can read this store.",
    suggested: false,
    notes: [[RULE, "Whatever is in this store is lost if the machine is lost. Before the work ends, move anything that must last to a store that other machines can reach."]],
  }),
  label("most-accurate", {
    store: "This store is the most accurate one: when another store disagrees with this store, this store is right.",
    suggested: false,
    displayPriority: 100,
    notes: [[RULE, "When another store disagrees with this store, correct the other store."]],
  }),
  label("part-of-the-code", {
    store: "This store is written inside a project's source code, and is changed in the same commit as the code that this store belongs to.",
    suggested: false,
    notes: [[RULE, "Change what is written in this store in the same commit as the code that this store belongs to."]],
  }),
  label("dated", {
    store: "This store holds information that is true about the moment it was written, and that nobody updates afterwards.",
    suggested: false,
    notes: [
      [NOT_IDEAL, "The information has to be kept up to date. Nobody updates what is written in this store."],
      [RULE, "Do not rewrite an entry that is already written. To correct an entry, write a new entry that replaces the old entry."],
    ],
  }),
  label("last-resort", {
    store: "This store is read only when no other store answers the question.",
    suggested: false,
    displayPriority: -500,
    notes: [[RULE, "When you find information in this store that will be needed again, write that information in the store where that kind of information belongs."]],
  }),
  label("unofficial", {
    store: "This store is not a record that anyone may rely on: nothing in this store counts as decided or current.",
    suggested: false,
    displayPriority: -100,
    notes: [[RULE, "When something in this store is decided or must last, write that information in the store where that kind of information belongs, and say where the information came from."]],
  }),
  label("read-only-when-pointed-to", {
    store: "This store is read only by the work it belongs to, or when the user points to it.",
    suggested: false,
    displayPriority: -500,
    notes: [[RULE, "Ask the user before you read anything in this store that your own current work did not put there."]],
  }),
  label("seen-by-others", {
    store: "This store is seen by other people as soon as something is written in it, and what is written is hard to take back.",
    suggested: false,
    notes: [[RULE, "Write to this store only when the user asked for it or approved the exact text, or when the project's own instructions allow it."]],
  }),
  label("filled-automatically", {
    store: "This store is filled automatically from what is written elsewhere.",
    suggested: false,
    displayPriority: -100,
    writable: "INDIRECT",
  }),
  label("recorded-automatically", {
    store: "This store is recorded automatically while people or agents work, and nobody can add to it by hand.",
    suggested: false,
    displayPriority: -100,
    writable: "IMPOSSIBLE",
  }),
  label("practically-forbidden", {
    store: "This store must not be written to, except when the user says so for one specific piece of information.",
    suggested: false,
    displayPriority: -500,
    writable: "FORBIDDEN",
    notes: [[RULE, "When you find information in this store, tell the user, so that the information can be moved to the store where the information belongs."]],
  }),
  label("kept-short", {
    store: "This store is kept short on purpose: this store states things without explaining them at length.",
    suggested: false,
    notes: [[RULE, "Write one statement per line. Give a reason only when the reason changes how the statement is applied."]],
  }),
];
