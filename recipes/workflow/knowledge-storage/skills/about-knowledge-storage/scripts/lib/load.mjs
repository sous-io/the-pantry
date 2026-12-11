// Loads the data and the project's values (BUILD-SPEC.md, section 17.2).

import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptsFolder = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** Reads `data\` (or the folder named by KNOWLEDGE_STORES_DATA) and `sous-variables.mjs` (or KNOWLEDGE_STORES_VARIABLES). */
export async function load(env = process.env) {
  const dataFolder = path.resolve(env.KNOWLEDGE_STORES_DATA || path.join(scriptsFolder, "data"));
  const variablesFile = path.resolve(env.KNOWLEDGE_STORES_VARIABLES || path.join(scriptsFolder, "sous-variables.mjs"));
  const from = (file) => import(pathToFileURL(path.join(dataFolder, file)).href);
  const [{ labels }, { stores }, { relationships }, { kinds }, variables] = await Promise.all([
    from("labels.mjs"),
    from("stores.mjs"),
    from("relationships.mjs"),
    from("kinds.mjs"),
    import(pathToFileURL(variablesFile).href),
  ]);
  return { data: { labels, stores, relationships, kinds }, variables };
}
