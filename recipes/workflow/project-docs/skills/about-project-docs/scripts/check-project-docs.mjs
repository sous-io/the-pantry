#!/usr/bin/env node
// Checks a repo's docs against the layout the about-project-docs skill describes. It only reads files.
// Needs Node.js 18 or later and no packages.
//
//   node check-project-docs.mjs [repo folder] [--docs <folder>] [--ignore <path>]... [--json]
//
// Exits with 0 when there is no error, 1 when there is one, 2 when it could not run.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_PAGES = ["README.md", "installation.md", "architecture.md", "usage.md"];
const PAIRED_PAGES = [["installation.md", "development.md"], ["usage.md", "api.md"]];
const EXTERNAL_PAGE = "external-resources.md";
const HOOKS_COMMAND = "git config core.hooksPath .githooks";
const HOOK_MANAGER_FILES = ["package.json", "lefthook.yml", "lefthook.yaml", ".lefthook.yml", "mise.toml", ".mise.toml",
  "Makefile", "justfile", ".envrc", "Taskfile.yml"];

// ---------------------------------------------------------------------------
// Reading markdown

const blank = (text) => text.replace(/[^\n]/g, " ");

// Splits a page into prose (code and comments blanked out, so every offset and line number still
// holds) and the lines of its fenced code blocks.
export function parsePage(source) {
  const text = source.replace(/\r\n/g, "\n");
  const codeLines = [];
  let fence = null;
  const kept = text.split("\n").map((line, index) => {
    const mark = line.match(/^\s*(?:>\s*)*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null;
      else codeLines.push({ line: index + 1, text: line.trim() });
      return blank(line);
    }
    if (mark && !(mark[1][0] === "`" && mark[2].includes("`"))) {
      fence = mark[1];
      return blank(line);
    }
    return line;
  }).join("\n").replace(/<!--[\s\S]*?-->/g, blank);
  // Inline code is blanked for finding links, and kept for reading a link's text or a heading.
  const prose = kept.replace(/(?<!`)(`+)(?!`)([^\n]*?[^`\n])\1(?!`)/g, blank);

  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") lineStarts.push(i + 1);
  const lineAt = (offset) => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (lineStarts[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return low + 1;
  };

  const headings = [];
  const keptLines = kept.split("\n");
  prose.split("\n").forEach((line, index) => {
    const heading = line.match(/^ {0,3}(#{1,6})\s/);
    if (heading) {
      const title = keptLines[index].replace(/^\s*#+\s+/, "").replace(/\s+#+\s*$/, "").trim();
      headings.push({ level: heading[1].length, title, line: index + 1 });
    } else if (/^ {0,3}(=+|-{2,})\s*$/.test(line) && index > 0 && /^ {0,3}[^\s>|#*+-]/.test(keptLines[index - 1])) {
      headings.push({ level: line.includes("=") ? 1 : 2, title: keptLines[index - 1].trim(), line: index });
    }
  });

  return { text, kept, prose, codeLines, headings, lines: keptLines, links: readLinks(kept, prose, lineAt), anchors: readAnchors(headings, kept) };
}

function readLinks(kept, prose, lineAt) {
  const links = [];
  const definitions = new Map();
  const definition = /^ {0,3}\[([^\]\n]+)\]:[ \t]*(?:<([^>\n]*)>|(\S+))/gm;
  for (const m of prose.matchAll(definition)) {
    const key = m[1].trim().toLowerCase();
    if (!m[1].startsWith("^") && !definitions.has(key)) definitions.set(key, m[2] ?? m[3]);
  }
  const body = prose.replace(definition, blank);
  const add = (offset, length, textOffset, textLength, target, image) => links.push({
    line: lineAt(offset), offset, text: kept.slice(textOffset, textOffset + textLength).replace(/\s+/g, " ").trim(), target, image,
  });
  // The text may hold one level of brackets, which covers an image used as a link's text.
  const label = String.raw`\[((?:[^\[\]]|\[[^\[\]]*\](?:\([^()]*\))?)*)\]`;
  const inline = new RegExp(String.raw`(!?)${label}\(\s*(?:<([^>\n]*)>|((?:[^\s()]|\([^\s()]*\))*))(?:\s+(?:"[^"]*"|'[^']*'|\([^()]*\)))?\s*\)`, "g");
  const seen = [];
  const read = (text, base) => {
    for (const m of text.matchAll(inline)) {
      const start = base + m.index;
      const textStart = start + m[1].length + 1;
      seen.push([start, start + m[0].length]);
      add(start, m[0].length, textStart, m[2].length, m[3] ?? m[4] ?? "", m[1] === "!");
      if (m[2].includes("](")) read(m[2], textStart);
    }
  };
  read(body, 0);
  const inside = (offset) => seen.some(([start, end]) => offset >= start && offset < end);
  for (const m of body.matchAll(new RegExp(String.raw`(!?)${label}(?:\[([^\[\]]*)\])?`, "g"))) {
    if (inside(m.index)) continue;
    const key = (m[3] || m[2]).replace(/\s+/g, " ").trim().toLowerCase();
    if (definitions.has(key)) add(m.index, m[0].length, m.index + m[1].length + 1, m[2].length, definitions.get(key), m[1] === "!");
  }
  for (const m of body.matchAll(/<(https?:\/\/[^\s>]+)>/g)) {
    if (!inside(m.index)) add(m.index, m[0].length, m.index + 1, m[1].length, m[1], false);
  }
  for (const m of body.matchAll(/<(a|img)\b[^>]*?\b(?:href|src)\s*=\s*["']([^"']*)["'][^>]*>/gi)) {
    const image = m[1].toLowerCase() === "img";
    const close = image ? -1 : body.indexOf("</a>", m.index);
    const from = m.index + m[0].length;
    add(m.index, m[0].length, from, close < 0 ? 0 : close - from, m[2], image);
  }
  return links.sort((a, b) => a.offset - b.offset);
}

// The anchors GitHub gives a page's headings, plus the ones written as HTML.
function readAnchors(headings, kept) {
  const anchors = new Set();
  const counts = new Map();
  for (const { title } of headings) {
    const plain = title.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "");
    const slug = plain.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-");
    const count = counts.get(slug) ?? 0;
    anchors.add(count ? `${slug}-${count}` : slug);
    counts.set(slug, count + 1);
  }
  for (const m of kept.matchAll(/<[a-z][^>]*?\b(?:id|name)\s*=\s*["']([^"']+)["']/gi)) anchors.add(m[1].toLowerCase());
  return anchors;
}

// The lines from a heading to the next heading of the same or a higher level.
function section(page, pattern) {
  const index = page.headings.findIndex((h) => pattern.test(h.title));
  if (index < 0) return null;
  const heading = page.headings[index];
  const next = page.headings.slice(index + 1).find((h) => h.level <= heading.level);
  const end = next ? next.line - 1 : page.lines.length;
  return { line: heading.line, end, holds: (line) => line >= heading.line && line <= end };
}

// ---------------------------------------------------------------------------
// The checks

const toPosix = (p) => p.split(path.sep).join("/");
const isExternal = (target) => /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target);
const isLocalAddress = (target) => /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?:[:/]|$)/i.test(target);
const isInside = (rel) => rel !== ".." && !rel.startsWith("../") && !path.isAbsolute(rel);

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function listMarkdown(root, folder, ignored) {
  const found = [];
  for (const entry of readdirSync(path.join(root, folder), { withFileTypes: true })) {
    const rel = path.posix.join(folder, entry.name);
    if (ignored(rel) || entry.name === "node_modules") continue;
    if (entry.isDirectory()) found.push(...listMarkdown(root, rel, ignored));
    else if (/\.(md|markdown)$/i.test(entry.name)) found.push(rel);
  }
  return found.sort();
}

function hasTrackedHooks(root) {
  try {
    return execFileSync("git", ["-C", root, "ls-files", "--", ".githooks"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== "";
  } catch {
    return existsSync(path.join(root, ".githooks"));
  }
}

const hooksHaveManager = (root) => HOOK_MANAGER_FILES.some((name) => {
  const file = path.join(root, name);
  return existsSync(file) && /core\.hooksPath|\.githooks/.test(readFileSync(file, "utf8"));
});

// What a command of "Setup" does, read from the repo itself: the command, then the script it starts (a file, a
// package.json script or a make target) and every script that one names, comments left out.
function readCommand(root, command) {
  const seen = new Set();
  const parts = [];
  const read = (name) => {
    const file = path.join(root, name);
    return existsSync(file) && statSync(file).isFile() ? readFileSync(file, "utf8") : "";
  };
  let scripts = {};
  try {
    scripts = JSON.parse(read("package.json") || "{}").scripts ?? {};
  } catch {
    // A package.json that cannot be read has no scripts to follow.
  }
  const follow = (text, folder) => {
    const code = text.split("\n").filter((line) => !/^\s*(?:#|\/\/|\/?\*)/.test(line)).join("\n");
    parts.push(code);
    for (const [, name] of code.matchAll(/\b(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?([\w:.-]+)/g)) {
      if (typeof scripts[name] === "string" && !seen.has(`script ${name}`)) {
        seen.add(`script ${name}`);
        follow(scripts[name], ".");
      }
    }
    for (const [, name] of code.matchAll(/\bmake\s+([\w.-]+)/g)) {
      const target = read("Makefile").split(/^(?=[^\s#][^\n=]*:)/m).find((rule) => rule.startsWith(`${name}:`));
      if (target && !seen.has(`make ${name}`)) {
        seen.add(`make ${name}`);
        follow(target, ".");
      }
    }
    for (const [name] of code.matchAll(/[\w.@/-]+\.(?:sh|bash|[cm]?[jt]s|py|rb|ps1)\b/g)) {
      for (const rel of [path.posix.normalize(name), path.posix.join(folder, name)]) {
        if (!isInside(rel) || seen.has(rel)) continue;
        seen.add(rel);
        const content = read(rel);
        if (content) follow(content, path.posix.dirname(rel));
      }
    }
  };
  follow(command, ".");
  return parts.join("\n");
}

export function checkProjectDocs(rootFolder, { docs = "docs/markdown", ignore = [] } = {}) {
  const root = path.resolve(rootFolder);
  const relative = (value) => {
    const rel = toPosix(path.relative(root, path.resolve(root, value)));
    if (!isInside(rel)) throw new Error(`"${value}" is outside the repo folder "${root}".`);
    return rel;
  };
  const docsFolder = relative(docs);
  if (!docsFolder) throw new Error("The docs folder cannot be the root of the repo.");
  const ignoredPaths = ignore.map(relative);
  const ignored = (rel) => ignoredPaths.some((p) => rel === p || rel.startsWith(`${p}/`));

  const findings = [];
  const report = (severity, rule, file, line, message) => findings.push({ severity, rule, file, line, message });
  const error = (...args) => report("error", ...args);
  const warning = (...args) => report("warning", ...args);

  const inDocs = (name) => `${docsFolder}/${name}`;
  const tocPath = inDocs("README.md");
  const pages = new Map();
  const load = (rel) => pages.set(rel, parsePage(readFileSync(path.join(root, rel), "utf8")));
  const isFile = (rel) => existsSync(path.join(root, rel)) && statSync(path.join(root, rel)).isFile();

  if (isFile("README.md")) load("README.md");
  else error("missing-page", "README.md", null, "The repo has no README.md at its root.");
  const docsPages = existsSync(path.join(root, docsFolder)) ? listMarkdown(root, docsFolder, ignored) : [];
  docsPages.forEach(load);
  for (const name of REQUIRED_PAGES) {
    if (!pages.has(inDocs(name))) error("missing-page", inDocs(name), null, "This page is required, and it does not exist.");
  }

  // Where each link goes. `rel` is the target's path from the root of the repo, or null for an external link.
  for (const [file, page] of pages) {
    for (const link of page.links) {
      if (isExternal(link.target)) {
        link.rel = null;
        continue;
      }
      const [, rawPath, , rawAnchor] = link.target.match(/^([^?#]*)(\?[^#]*)?(?:#(.*))?$/s) ?? [null, link.target];
      const targetPath = decode(rawPath);
      link.anchor = rawAnchor ? decode(rawAnchor) : "";
      if (!targetPath) link.rel = file;
      else if (targetPath.startsWith("/")) link.rel = path.posix.normalize(targetPath.slice(1) || ".");
      else link.rel = path.posix.normalize(path.posix.join(path.posix.dirname(file), targetPath));
      link.rel = link.rel.replace(/\/$/, "") || ".";
      link.samePage = !targetPath;
    }
  }
  const linksTo = (file, target) => pages.get(file).links.some((l) => l.rel === target && !l.samePage);

  for (const [file, page] of pages) {
    checkLinks(file, page);
    const match = page.kept.match(/<<[^<>\n]+(?:\n[^<>\n]+)*>>/);
    if (match) error("unfilled-template", file, page.kept.slice(0, match.index).split("\n").length, "A <<...>> part of the template was never replaced.");
  }
  if (pages.has("README.md")) checkRootReadme(pages.get("README.md"));
  for (const file of docsPages) checkDocsPage(file, pages.get(file));
  if (pages.has(inDocs("installation.md"))) checkInstallation(inDocs("installation.md"), pages.get(inDocs("installation.md")));
  for (const [a, b] of PAIRED_PAGES) {
    for (const [from, to] of [[a, b], [b, a]]) {
      if (pages.has(inDocs(from)) && pages.has(inDocs(to)) && !linksTo(inDocs(from), inDocs(to))) {
        error("missing-pair-link", inDocs(from), null, `This page must link to "${to}".`);
      }
    }
  }
  if (!isFile("LICENSE.md")) warning("license", "LICENSE.md", null, "Most repositories should have a LICENSE.md at their root.");

  const order = [...pages.keys()];
  const rank = (file) => (order.includes(file) ? order.indexOf(file) : -1);
  findings.sort((a, b) => rank(a.file) - rank(b.file) || (a.line ?? 0) - (b.line ?? 0));
  return { root, docs: docsFolder, pagesChecked: pages.size, findings };

  function checkLinks(file, page) {
    for (const link of page.links) {
      if (link.rel === null) continue;
      if (!link.target) {
        error("dead-link", file, link.line, `The link "${link.text}" has no target.`);
        continue;
      }
      if (!isInside(link.rel)) {
        error("dead-link", file, link.line, `The link to "${link.target}" points outside the repo.`);
        continue;
      }
      if (!existsSync(path.join(root, link.rel))) {
        error("dead-link", file, link.line, `The link to "${link.target}" is dead: "${link.rel}" does not exist.`);
        continue;
      }
      if (link.anchor && /\.(md|markdown)$/i.test(link.rel) && isFile(link.rel)) {
        const target = pages.get(link.rel) ?? parsePage(readFileSync(path.join(root, link.rel), "utf8"));
        if (!target.anchors.has(link.anchor.toLowerCase())) {
          error("dead-link", file, link.line, `The link to "${link.target}" is dead: "${link.rel}" has no heading "#${link.anchor}".`);
        }
      }
      if (link.image || link.samePage) continue;
      // The root README.md labels its one link to the table of contents "Project Documentation".
      if (file === "README.md" && link.rel === tocPath && /^project documentation$/i.test(link.text)) continue;
      const name = path.posix.basename(link.rel === "." ? root : link.rel);
      if (!link.text.toLowerCase().includes(name.toLowerCase())) {
        error("link-text", file, link.line, `The text of the link "${link.text}" does not show the file it goes to, "${name}".`);
      }
    }
  }

  function checkRootReadme(page) {
    const quickstart = section(page, /^quick[ -]?start\b/i);
    if (!quickstart) error("root-readme", "README.md", null, 'There is no "Quickstart" section.');
    if (!page.links.some((l) => l.rel === null && /sous\.io|github\.com\/sous-io\//i.test(l.target))) {
      error("root-readme", "README.md", null, "There is no note with a link saying that the project uses Sous (https://sous.io).");
    }
    const toc = page.links.filter((l) => l.rel === tocPath);
    if (toc.length !== 1) {
      error("root-readme", "README.md", toc[1]?.line ?? null, `There must be exactly one link to "${tocPath}", and there are ${toc.length}.`);
    } else {
      const title = page.headings.filter((h) => h.line <= toc[0].line).at(-1)?.title ?? "";
      const shown = `${title}\n${page.lines[toc[0].line - 1]}`;
      if (!/project documentation/i.test(shown)) {
        error("root-readme", "README.md", toc[0].line, `The link to "${tocPath}" must be labelled "Project Documentation".`);
      }
    }
    for (const link of page.links) {
      if (link.rel && link.rel !== tocPath && docsPages.includes(link.rel) && !quickstart?.holds(link.line)) {
        error("root-readme", "README.md", link.line, `Only the Quickstart may link to a docs page other than the table of contents, and this links to "${link.rel}".`);
      }
    }
  }

  function checkDocsPage(file, page) {
    if (file === tocPath) {
      for (const other of docsPages) {
        if (other !== tocPath && !linksTo(tocPath, other)) error("table-of-contents", file, null, `The table of contents does not list "${other}".`);
      }
    } else {
      if (/^(readme|index)\.(md|markdown)$/i.test(path.posix.basename(file))) {
        error("table-of-contents", file, null, `"${tocPath}" is the only table of contents, so no other folder has a README.md or an index.md.`);
      }
      const contents = page.headings.find((h) => /^(table of )?contents$/i.test(h.title.replace(/[*_:]/g, "").trim()));
      if (contents) error("table-of-contents", file, contents.line, `"${tocPath}" is the only table of contents, and this page has one too.`);
      if (!linksTo(file, tocPath)) error("back-link", file, null, `This page does not link back to "${tocPath}".`);
    }
    if (file === inDocs(EXTERNAL_PAGE)) return;
    for (const link of page.links) {
      if (link.rel === null && !link.image && /^(https?:)?\/\//i.test(link.target) && !isLocalAddress(link.target)) {
        warning("external-link", file, link.line, `The external link to "${link.target}" belongs in "${EXTERNAL_PAGE}".`);
      }
    }
  }

  function checkInstallation(file, page) {
    const prerequisites = section(page, /^prerequisites$/i);
    if (!prerequisites) {
      error("installation", file, null, 'There is no "Prerequisites" section.');
    } else {
      const lines = page.text.split("\n").slice(prerequisites.line, prerequisites.end);
      const items = lines.filter((l) => /^(?:[-*+]|\d+[.)])\s|^#{3,6}\s/.test(l));
      const text = lines.join("\n");
      const sous = text.search(/npm (?:install|i) (?:-g|--global) @sous-io\/sous/);
      const node = text.search(/\bnode(?:\.?js)?\b[^\n]*\b22\b/i);
      if (sous < 0) error("installation", file, prerequisites.line, '"Prerequisites" does not name Sous with its command, "npm install -g @sous-io/sous".');
      if (node < 0) error("installation", file, prerequisites.line, '"Prerequisites" does not name Node.js 22.');
      if (sous >= 0 && node >= 0 && items.length > 0) {
        const firstTwo = items.slice(0, 2).join("\n");
        if (!/sous/i.test(firstTwo) || !/node/i.test(firstTwo)) {
          error("installation", file, prerequisites.line, '"Prerequisites" must start with Sous and Node.js 22.');
        }
      }
    }
    const setup = section(page, /^set[ -]?up$/i);
    if (!setup) {
      error("installation", file, null, 'There is no "Setup" section.');
      return;
    }
    const commands = page.codeLines.filter((l) => setup.holds(l.line)).map((l) => l.text.replace(/^\$\s+/, "").replace(/\s+#.*$/, "")).filter((l) => l && !l.startsWith("#"));
    // A setup script of the repo may build the agent instructions and turn on the hooks.
    const does = new Map(commands.map((c) => [c, readCommand(root, c)]));
    const builds = (c) => /^sous build\b/.test(c) || (does.get(c) !== c && /\bsous\b["',\s[]+build\b/.test(does.get(c)));
    const needsHooks = hasTrackedHooks(root) && !hooksHaveManager(root);
    if (needsHooks && !commands.some((c) => c === HOOKS_COMMAND || (does.get(c) !== c && does.get(c).includes("core.hooksPath")))) {
      error("installation", file, setup.line, `The repo tracks a .githooks folder, so "Setup" must end with "${HOOKS_COMMAND}", or run a script of the repo that sets core.hooksPath.`);
    }
    const rest = commands.filter((c) => c !== HOOKS_COMMAND);
    if (!commands.some(builds)) {
      error("installation", file, setup.line, '"Setup" has no "sous build" command in a code block, and no script of the repo that runs it.');
    } else if (!builds(rest.at(-1)) && !commands.some((c) => does.get(c) !== c && builds(c))) {
      // Steps may follow a setup script, because it needs a fresh clone and nothing else.
      error("installation", file, setup.line, `"Setup" must end with "sous build", or with the script that runs it, and "${rest.at(-1)}" comes after it.`);
    } else if (commands.includes(HOOKS_COMMAND) && commands.at(-1) !== HOOKS_COMMAND) {
      error("installation", file, setup.line, `"${HOOKS_COMMAND}" must be the last command of "Setup".`);
    }
  }
}

// ---------------------------------------------------------------------------
// The command line

const USAGE = "Usage: node check-project-docs.mjs [repo folder] [--docs <folder>] [--ignore <path>]... [--json]";

export function formatReport({ root, docs, pagesChecked, findings }) {
  const errors = findings.filter((f) => f.severity === "error").length;
  const lines = [`Checked ${pagesChecked} page(s) in "${root}" (docs folder: "${docs}").`, ""];
  for (const f of findings) lines.push(`${f.severity.toUpperCase()} ${f.file}${f.line ? `:${f.line}` : ""} [${f.rule}] ${f.message}`);
  if (findings.length) lines.push("");
  lines.push(findings.length ? `${errors} error(s), ${findings.length - errors} warning(s).` : "No problems found.");
  return lines.join("\n");
}

function parseArguments(args) {
  const options = { folder: null, docs: undefined, ignore: [], json: false, help: false };
  for (let i = 0; i < args.length; i++) {
    const [flag, joined] = args[i].startsWith("--") ? args[i].split(/=(.*)/s) : [args[i]];
    const value = () => {
      const result = joined ?? args[++i];
      if (!result) throw new Error(`${flag} needs a value.`);
      return result;
    };
    if (flag === "--docs") options.docs = value();
    else if (flag === "--ignore") options.ignore.push(value());
    else if (flag === "--json") options.json = true;
    else if (flag === "--help" || flag === "-h") options.help = true;
    else if (flag.startsWith("-")) throw new Error(`Unknown option "${flag}".`);
    else if (options.folder !== null) throw new Error(`Only one repo folder can be checked at a time; "${flag}" is a second one.`);
    else options.folder = flag;
  }
  return options;
}

export function main(args) {
  try {
    const options = parseArguments(args);
    if (options.help) return { code: 0, text: USAGE };
    const folder = options.folder ?? ".";
    if (!existsSync(folder) || !statSync(folder).isDirectory()) throw new Error(`The repo folder "${folder}" does not exist.`);
    const result = checkProjectDocs(folder, options);
    const code = result.findings.some((f) => f.severity === "error") ? 1 : 0;
    return { code, text: options.json ? JSON.stringify(result, null, 2) : formatReport(result) };
  } catch (problem) {
    return { code: 2, text: `${problem.message}\n${USAGE}` };
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { code, text } = main(process.argv.slice(2));
  (code === 2 ? console.error : console.log)(text);
  process.exitCode = code;
}
