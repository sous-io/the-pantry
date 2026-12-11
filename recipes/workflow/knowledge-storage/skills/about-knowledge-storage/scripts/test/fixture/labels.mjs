// @ts-check
// The labels of the examples' data set. See README.md beside this file.
// Note keys start with the label's id, so that no two notes anywhere share a key.

/** @type {import('../../types.ts').Label[]} */
export const labels = [
  {
    id: "rule",
    notes: {
      "rule.is": { type: "INFORMATION_IS", text: "The information is a rule: something that agents and people must follow." },
      "rule.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a rule: it is not something that agents and people must follow." },
      "rule.store-is": { type: "STORE_IS", text: "This store holds rules: things that agents and people must follow." },
    },
  },
  {
    id: "law",
    notes: {
      "law.is": { type: "INFORMATION_IS", text: "The information is a law: a rule that is never broken, whatever the trade-off." },
      "law.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a law: it is not a rule that is never broken, whatever the trade-off." },
      "law.store-is": { type: "STORE_IS", text: "This store holds laws: rules that are never broken, whatever the trade-off." },
      "law.not-ideal": { type: "NOT_IDEAL", text: "The rule has exceptions, or the rule is only a preference. A law has neither." },
      "law.rule-statement": { type: "USAGE_RULE", text: "Write each law as one short statement, and name the user's ruling that the law comes from.", priority: 2 },
      "law.rule-ruling": { type: "USAGE_RULE", text: "Add or change a law only when the user has ruled on that change.", priority: 1 },
    },
    relationships: [{ type: "IMPLIES", labels: ["rule"] }],
  },
  {
    id: "this-project",
    notes: {
      "this-project.is": { type: "INFORMATION_IS", text: "The information applies to this project." },
      "this-project.is-not": { type: "INFORMATION_IS_NOT", text: "The information does NOT apply to this project." },
      "this-project.store-is": { type: "STORE_IS", text: "This store holds information that applies to this project." },
    },
  },
  {
    id: "several-projects",
    aliases: [{ id: "shared", name: "shared" }],
    notes: {
      "several-projects.is": { type: "INFORMATION_IS", text: "The information applies to several projects." },
      "several-projects.is-not": { type: "INFORMATION_IS_NOT", text: "The information does NOT apply to several projects." },
      "several-projects.store-is": { type: "STORE_IS", text: "This store holds information that applies to several projects." },
      "several-projects.can-use": { type: "CAN_USE", text: "More than one project needs the information, and no single project owns the information." },
      "several-projects.rule": { type: "USAGE_RULE", text: "Write the information so that a reader in any of the projects understands it." },
    },
  },
  {
    id: "this-machine",
    notes: {
      "this-machine.is": { type: "INFORMATION_IS", text: "The information applies only to this machine." },
      "this-machine.is-not": { type: "INFORMATION_IS_NOT", text: "The information does NOT apply only to this machine." },
      "this-machine.store-is": { type: "STORE_IS", text: "This store holds information that applies only to this machine." },
      "this-machine.rule": { type: "USAGE_RULE", text: "A file of this store exists on this machine only. If the secret must survive the loss of this machine, this store cannot hold the only copy of the secret." },
    },
  },
  {
    id: "every-session",
    notes: {
      "every-session.is": { type: "INFORMATION_IS", text: "The information is needed by every agent session in this project from the start, whatever the task." },
      "every-session.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT needed by every agent session in this project from the start, whatever the task." },
      "every-session.store-is": { type: "STORE_IS", text: "This store holds information that is needed by every agent session in this project from the start, whatever the task." },
      "every-session.not-ideal": { type: "NOT_IDEAL", text: "The information is needed only during some tasks. Every line in this store is loaded into every agent session, whether the session needs the line or not, and that wastes money on excessive tokens." },
      "every-session.rule": { type: "USAGE_RULE", text: "Add a line only when nearly every agent session needs that line." },
    },
  },
  {
    id: "secret",
    notes: {
      "secret.is": { type: "INFORMATION_IS", text: "The information is a secret: a password, token, key or recovery code, or anything that would reveal one." },
      "secret.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a secret: it is not a password, token, key or recovery code, and it would not reveal one." },
      "secret.store-is": { type: "STORE_IS", text: "This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one." },
      "secret.rule-never-print": { type: "USAGE_RULE", text: "Never print, log or paste a secret value." },
    },
    relationships: [{ type: "EXCLUDES", labels: ["public"], note: "A secret never goes anywhere the public can read." }],
  },
  {
    id: "public",
    notes: {
      "public.is": { type: "INFORMATION_IS", text: "The information is public: anyone in the world may read the information." },
      "public.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT public: not everyone in the world may read the information." },
      "public.store-is": { type: "STORE_IS", text: "This store holds information that is public: anyone in the world may read the information." },
    },
  },
  {
    id: "temporary",
    notes: {
      "temporary.is": { type: "INFORMATION_IS", text: "The information is temporary: the information stops mattering when the current work ends." },
      "temporary.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT temporary: the information keeps mattering after the current work ends." },
      "temporary.store-is": { type: "STORE_IS", text: "This store holds information that is temporary: the information stops mattering when the current work ends." },
    },
  },
  {
    // Not suggested: an agent says the same thing by excluding `temporary`.
    id: "lasting",
    suggested: false,
    notes: {
      "lasting.store-is": { type: "STORE_IS", text: "This store holds information that keeps mattering after the current work ends." },
    },
  },
  {
    id: "for-agents",
    notes: {
      "for-agents.is": { type: "INFORMATION_IS", text: "The information is written mainly for agents to read." },
      "for-agents.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT written mainly for agents to read." },
      "for-agents.store-is": { type: "STORE_IS", text: "This store holds information that is written mainly for agents to read." },
    },
  },
  {
    id: "for-users",
    notes: {
      "for-users.is": { type: "INFORMATION_IS", text: "The information is written mainly for the people who use the product." },
      "for-users.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT written mainly for the people who use the product." },
      "for-users.store-is": { type: "STORE_IS", text: "This store holds information that is written mainly for the people who use the product." },
      "for-users.can-use": { type: "CAN_USE", text: "The people who use the product must do something differently because of the information." },
      "for-users.not-ideal": { type: "NOT_IDEAL", text: "The people who use the product would not understand the information, or would have no use for the information." },
      "for-users.rule": { type: "USAGE_RULE", text: "Write the information in words that the people who use the product would use themselves." },
    },
  },
  {
    id: "for-maintainers",
    notes: {
      "for-maintainers.is": { type: "INFORMATION_IS", text: "The information is written mainly for the people who maintain the project's files." },
      "for-maintainers.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT written mainly for the people who maintain the project's files." },
      "for-maintainers.store-is": { type: "STORE_IS", text: "This store holds information that is written mainly for the people who maintain the project's files." },
      "for-maintainers.can-use": { type: "CAN_USE", text: "The people who maintain the project's files will later ask why the files are the way they are, and the information answers that question." },
      "for-maintainers.not-ideal": { type: "NOT_IDEAL", text: "The information is needed by people who do not maintain the project's files. Those people do not read this store." },
    },
  },
  {
    id: "for-reviewers",
    notes: {
      "for-reviewers.is": { type: "INFORMATION_IS", text: "The information is written mainly for the people who decide whether a change is accepted." },
      "for-reviewers.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT written mainly for the people who decide whether a change is accepted." },
      "for-reviewers.store-is": { type: "STORE_IS", text: "This store holds information that is written mainly for the people who decide whether a change is accepted." },
      "for-reviewers.can-use": { type: "CAN_USE", text: "The people who decide whether a change is accepted need the information to make that decision." },
    },
  },
  {
    id: "change",
    notes: {
      "change.is": { type: "INFORMATION_IS", text: "The information is a change: an account of what was changed in a project, and why." },
      "change.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a change: it is not an account of what was changed in a project, and why." },
      "change.store-is": { type: "STORE_IS", text: "This store holds changes: accounts of what was changed in a project, and why." },
      "change.rule": { type: "USAGE_RULE", text: "Say why the change was made, not only what was changed." },
    },
  },
  {
    // Not suggested: an agent never has information that is filled automatically.
    id: "filled-automatically",
    suggested: false,
    writable: "INDIRECT",
    displayPriority: -500,
    notes: {
      "filled-automatically.store-is": { type: "STORE_IS", text: "This store is filled automatically from what is written elsewhere." },
    },
  },
  {
    id: "file",
    notes: {
      "file.is": { type: "INFORMATION_IS", text: "The information is a file: something that has to be kept as a file, such as an image, a PDF or a spreadsheet." },
      "file.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a file: it is not something that has to be kept as a file, such as an image, a PDF or a spreadsheet." },
      "file.store-is": { type: "STORE_IS", text: "This store holds files: things that have to be kept as files, such as images, PDFs or spreadsheets." },
      "file.rule": { type: "USAGE_RULE", text: "Link the file from every record that needs the file, so that people can find the file." },
    },
  },
  {
    id: "finished",
    notes: {
      "finished.is": { type: "INFORMATION_IS", text: "The information is finished: nobody will edit the information again." },
      "finished.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT finished: somebody may still edit the information." },
      "finished.store-is": { type: "STORE_IS", text: "This store holds information that is finished: nobody will edit the information again." },
      "finished.can-use": { type: "CAN_USE", text: "Nobody will edit the information again, and the information must still be kept." },
      "finished.not-ideal": { type: "NOT_IDEAL", text: "Somebody still edits the information." },
    },
  },
  {
    id: "how-to",
    notes: {
      "how-to.is": { type: "INFORMATION_IS", text: "The information is a how-to: the steps for doing a task." },
      "how-to.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a how-to: it is not the steps for doing a task." },
      "how-to.store-is": { type: "STORE_IS", text: "This store holds how-tos: the steps for doing tasks." },
    },
  },
  {
    id: "how-it-works",
    notes: {
      "how-it-works.is": { type: "INFORMATION_IS", text: "The information is an explanation of how something works right now." },
      "how-it-works.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT an explanation of how something works right now." },
      "how-it-works.store-is": { type: "STORE_IS", text: "This store holds explanations of how something works right now." },
    },
  },
  {
    id: "load-trigger",
    notes: {
      "load-trigger.is": { type: "INFORMATION_IS", text: "The information is a load trigger: a statement of when an agent must load a skill." },
      "load-trigger.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a load trigger: it is not a statement of when an agent must load a skill." },
      "load-trigger.store-is": { type: "STORE_IS", text: "This store holds load triggers: statements of when an agent must load a skill." },
      "load-trigger.not-ideal": { type: "NOT_IDEAL", text: "The information is what an agent does after the skill is loaded. A load trigger says only when to load the skill." },
      "load-trigger.rule": { type: "USAGE_RULE", text: "Name the exact situations in which an agent must load the skill, so that an agent can decide without opening the skill." },
    },
  },
  {
    id: "decision",
    notes: {
      "decision.is": { type: "INFORMATION_IS", text: "The information is a decision: something that was decided, and why." },
      "decision.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a decision: it is not something that was decided, and why." },
      "decision.store-is": { type: "STORE_IS", text: "This store holds decisions: things that were decided, and why." },
    },
  },
  {
    id: "dated",
    notes: {
      "dated.is": { type: "INFORMATION_IS", text: "The information is dated: the information is true about the moment it was written, and nobody updates the information afterwards." },
      "dated.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT dated: the information has to stay true, and somebody updates the information when it changes." },
      "dated.store-is": { type: "STORE_IS", text: "This store holds information that is true about the moment it was written, and that nobody updates afterwards." },
      "dated.not-ideal": { type: "NOT_IDEAL", text: "The information has to be kept up to date. Nobody updates what is written in this store." },
      "dated.rule": { type: "USAGE_RULE", text: "Put the date on what you write. To correct something later, write a new entry that replaces the old entry. Do not rewrite the old entry." },
    },
  },
  {
    id: "plan",
    notes: {
      "plan.is": { type: "INFORMATION_IS", text: "The information is a plan: the steps someone intends to take, before those steps are settled." },
      "plan.is-not": { type: "INFORMATION_IS_NOT", text: "The information is NOT a plan: it is not the steps someone intends to take, before those steps are settled." },
      "plan.store-is": { type: "STORE_IS", text: "This store holds plans: the steps someone intends to take, before those steps are settled." },
    },
  },
];
