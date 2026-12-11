// The numbers the script uses. See BUILD-SPEC.md, section 7.8.

/** Matches above which a `where` answer narrows the search instead of describing the stores. */
export const TOO_MANY_MATCHES = 4;

/** How many labels a "too many matches" answer suggests. */
export const NARROWING_LABELS = 3;

/** The fewest labels a search must pass before "almost" results are printed. */
export const ALMOST_MIN_SEARCH_LABELS = 3;

/** The most "almost" results printed. */
export const ALMOST_MAX_RESULTS = 3;

/** A store's default base display priority. */
export const DEFAULT_BASE_DISPLAY_PRIORITY = 1000;

/** The largest bonus for the share of a store's suggested labels that the search matched. */
export const LABEL_SHARE_BONUS_MAX = 200;

/** The bonus for a store that a non-label word in the search pointed at. */
export const WORD_BONUS = 100;

/** How many "might be ideal" notes, and how many "not ideal" notes, print per store before the rest are cut. */
export const WEAK_NOTES_MAX = 5;

/** How many examples of a store are printed. */
export const EXAMPLES_SHOWN = 3;
