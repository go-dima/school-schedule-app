// Fails on a bare `vh` unit so the old unit does not come back (#301).
//
//   npm run check:vh              scan src for .css and .tsx files
//   tsx scripts/check-vh.ts a.css  check only the given files under src
//                                  (lint-staged)
//
// CSS: a number-then-vh declaration must be followed (next non-blank line) by
// the same property carrying a dvh value, so browsers without dvh keep the vh
// line. TSX: any number-then-vh string fails (a style object has one value per
// property).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface VhHit {
  line: number;
  text: string;
}

// Shell rules still on vh until #307 converts them; remove this entry there.
const ALLOWLIST = ["src/layouts/layouts.css"];

// A digit directly before "vh": 100vh, 12.5vh, calc(100vh - 48px). A letter
// between the digit and "vh" (dvh, svh, lvh) never matches.
const VH = /\dvh\b/;
const DVH = /\ddvh\b/;

const isAllowlisted = (file: string) => {
  const target = path.resolve(file);
  return ALLOWLIST.some(entry => path.resolve(entry) === target);
};

// Returns the part of each line that is code: block comments removed (they
// may span lines) and, for TSX, whole-line `//` and ` * ` comment lines.
const codeLines = (text: string, isCss: boolean) => {
  let inBlock = false;
  return text.split("\n").map(raw => {
    let rest = raw;
    let code = "";
    while (rest.length > 0) {
      if (inBlock) {
        const end = rest.indexOf("*/");
        if (end === -1) {
          rest = "";
        } else {
          rest = rest.slice(end + 2);
          inBlock = false;
        }
      } else {
        const start = rest.indexOf("/*");
        if (start === -1) {
          code += rest;
          rest = "";
        } else {
          code += rest.slice(0, start);
          rest = rest.slice(start + 2);
          inBlock = true;
        }
      }
    }
    const trimmed = code.trim();
    if (!isCss && (trimmed.startsWith("//") || trimmed.startsWith("*"))) {
      return "";
    }
    return code;
  });
};

const propertyOf = (line: string) => {
  const match = /^\s*([-\w]+)\s*:/.exec(line);
  return match ? match[1] : null;
};

export const checkVh = (file: string, text: string): VhHit[] => {
  if (isAllowlisted(file)) return [];
  const isCss = file.endsWith(".css");
  const raw = text.split("\n");
  const code = codeLines(text, isCss);
  const hits: VhHit[] = [];

  code.forEach((line, index) => {
    if (!VH.test(line)) return;
    if (isCss) {
      const property = propertyOf(line);
      let next = index + 1;
      while (next < code.length && code[next].trim() === "") next += 1;
      if (
        property !== null &&
        next < code.length &&
        propertyOf(code[next]) === property &&
        DVH.test(code[next])
      ) {
        return;
      }
    }
    hits.push({ line: index + 1, text: raw[index] });
  });
  return hits;
};

const collect = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collect(full);
    return /\.(css|tsx)$/.test(entry.name) ? [full] : [];
  });

const SRC = path.resolve("src");
const inSrc = (file: string) => {
  const relative = path.relative(SRC, path.resolve(file));
  return !relative.startsWith("..") && !path.isAbsolute(relative);
};

const main = (args: string[]) => {
  // Explicit files (lint-staged passes every staged file) are limited to src,
  // like the default scan: scripts and their tests mention vh on purpose.
  const files = args.length > 0 ? args.filter(inSrc) : collect("src");
  let failed = false;
  for (const file of files) {
    for (const hit of checkVh(file, readFileSync(file, "utf8"))) {
      failed = true;
      console.log(
        `${path.relative(process.cwd(), file)}:${hit.line} ${hit.text.trim()}`
      );
    }
  }
  if (failed) {
    console.log(
      "\nBare vh unit found. Use dvh; in CSS keep a vh fallback line directly above the dvh line of the same property."
    );
  }
  process.exit(failed ? 1 : 0);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
