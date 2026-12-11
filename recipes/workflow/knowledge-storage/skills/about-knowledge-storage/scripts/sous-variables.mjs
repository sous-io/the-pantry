// The project's own values. Sous renders the real file from sous-variables.tpl.mjs when a project is built.
// This stand-in sets nothing, so the script runs from the recipe's own source.

/** Store keys this project does not use, separated by commas. */
export const excludedStorageTypes = "";

/** Store key -> the second sentence of that store's description in this project. */
export const storeLines = {};

/** Store keys whose line above describes this project's own implementation (which hides the Examples line). */
export const projectDescribes = [];
