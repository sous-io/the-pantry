// Reading the words of a command (BUILD-SPEC.md, section 7.1).

/** Lower case, spaces and underscores as hyphens, every other special character removed. */
export function normalize(word) {
  return String(word)
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

/**
 * The other grammatical numbers a word may be. `relation` says what the word is to `form`:
 * "plural" when the word is the plural of `form`, "singular" when the word is the singular of `form`.
 */
export function numberForms(word) {
  const forms = [];
  if (word.endsWith("ies")) forms.push({ form: word.slice(0, -3) + "y", relation: "plural" });
  if (word.endsWith("es")) forms.push({ form: word.slice(0, -2), relation: "plural" });
  if (word.endsWith("s")) forms.push({ form: word.slice(0, -1), relation: "plural" });
  forms.push({ form: pluralOf(word), relation: "singular" });
  forms.push({ form: word + "s", relation: "singular" });
  return forms.filter((f, i) => f.form && f.form !== word && forms.findIndex((g) => g.form === f.form) === i);
}

/** The usual English plural of a word. */
export function pluralOf(word) {
  if (/(s|x|z|ch|sh)$/.test(word)) return word + "es";
  if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + "ies";
  return word + "s";
}

/** Levenshtein distance. */
export function distance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

/** Whether `candidate` is close enough to `word` to be what was meant. */
export function isClose(word, candidate) {
  const d = distance(word, candidate);
  return d > 0 && d <= 2 && d < word.length / 2;
}

/** The words of `candidates` (strings) closest to `word`, nearest first, ties by spelling. */
export function closest(word, candidates, limit = 1) {
  return [...new Set(candidates)]
    .filter((c) => isClose(word, c))
    .sort((a, b) => distance(word, a) - distance(word, b) || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, limit);
}
