// The shape of the data in data/*.mjs. See BUILD-SPEC.md, section 5.

/** A key after normalizing: lower case, special characters removed. */
export type NormalizedKey = string;

/** Another word for a label or a store, or a real system that is an example of a store. */
export type NamedKey = {
  id: NormalizedKey;   // what is matched: "s3"
  name: string;        // what is printed: "Amazon S3"
};

export enum StorageNoteType {
  // Guidance about using a store.
  CanUse = "CAN_USE",
  MustUse = "MUST_USE",
  NotIdeal = "NOT_IDEAL",
  NeverUse = "NEVER_USE",
  UsageRule = "USAGE_RULE",
  // What a label means, said three ways (section 5.1).
  InformationIs = "INFORMATION_IS",
  InformationIsNot = "INFORMATION_IS_NOT",
  StoreIs = "STORE_IS",
}

export type StorageNote = {
  type: StorageNoteType;
  text: string;
  priority?: number;          // orders notes of the same type; higher prints first
  whenAll?: NormalizedKey[];  // labels that must all be in the search for the note to apply; required on MustUse
};

/** Notes by key. A note that arrives twice under one key prints once. */
export type StorageNoteLibrary = Record<NormalizedKey, StorageNote>;

export enum Writable {
  Direct = "DIRECT",          // the default
  Indirect = "INDIRECT",      // filled only through another store
  Impossible = "IMPOSSIBLE",  // cannot be written to
  Forbidden = "FORBIDDEN",    // must not be written to
}

export enum StoreKind {
  Place = "PLACE",
  PartOfPlace = "PART_OF_PLACE",
  Format = "FORMAT",
}

export enum LabelRelationshipType {
  Excludes = "EXCLUDES",
  Implies = "IMPLIES",
}

export type LabelRelationship = {
  type: LabelRelationshipType;
  labels: NormalizedKey[];   // the target labels
  note?: string;
};

export type Label = {
  id: NormalizedKey;
  aliases?: NamedKey[];
  notes: StorageNoteLibrary;   // all of a label's text is notes; it has no separate description
  relationships?: LabelRelationship[];
  displayPriority?: number;  // default 0; added to the priority of every store that carries the label
  suggested?: boolean;       // default true (the user's `filterable`, renamed)
  writable?: Writable;       // applied to every store that carries the label
};

export type Store = {
  id: NormalizedKey;
  name: string;              // Agent: added; the user's example prints "Local Memories (key: `local-memories`)"
  description: string;       // what the store is, the same for every project
  usualForm: string;         // what it usually looks like: "It is often a markdown file named `laws.md` ..." (Agent's field name)
  kind: StoreKind;
  writable?: Writable;       // overrides any value a label applies
  aliases?: NamedKey[];
  examples?: NamedKey[];
  notes?: StorageNoteLibrary;
  labels: {
    include: NormalizedKey[];
    exclude?: NormalizedKey[];
  };
  baseDisplayPriority?: number;  // default 1000; higher shows first
};

export enum StoreRelationshipType {
  Paired = "PAIRED",
  LivesIn = "LIVES_IN",
  CopyOf = "COPY_OF",
  PointsTo = "POINTS_TO",
  MovesTo = "MOVES_TO",
  AppearsIn = "APPEARS_IN",
}

export type StoreRelationship = {
  type: StoreRelationshipType;
  stores: [NormalizedKey, NormalizedKey];  // {a}, then {b}
  note: string;                            // may name the two stores as {a} and {b}
};

/** One entry per kind of store, holding what the removed labels `place`, `part-of-place` and `format` carried. */
export type StoreKindInfo = Record<StoreKind, { description: string; notes?: StorageNoteLibrary }>;
