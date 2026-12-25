import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import ts from "typescript";

// UI copy lives in he.json and is read with t(). A Hebrew string literal or
// JSX text in source is copy that bypassed i18n. Comments are not AST nodes,
// so Hebrew comments are fine. Stories, tests and their fixtures are out of
// scope here.
const HEBREW = /[֐-׿]/;

// Domain data: Hebrew values compared against DB values, not UI copy.
const ALLOWED = new Set([
  // TIME_SLOT_CATEGORIES and the default slots match time_slots.name.
  "utils/timeSlots.ts",
  // Special class titles matched against classes.title.
  "services/scheduleService.ts",
  // HIDDEN_TEACHER_NAMES matched against the teacher name.
  "services/staffScheduleService.ts",
]);

const SRC = path.resolve(__dirname, "..");

const sourceFiles = (): string[] =>
  (fs.readdirSync(SRC, { recursive: true }) as string[])
    .map(f => f.split(path.sep).join("/"))
    .filter(f => /\.(ts|tsx)$/.test(f))
    .filter(f => !/\.(test|stories)\./.test(f))
    .filter(f => !f.startsWith("locales/") && !f.startsWith("stories/"))
    .filter(f => !ALLOWED.has(f));

const isTextNode = (
  node: ts.Node
): node is ts.LiteralLikeNode | ts.JsxText | ts.Identifier =>
  ts.isStringLiteral(node) ||
  ts.isRegularExpressionLiteral(node) ||
  ts.isIdentifier(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isTemplateHead(node) ||
  ts.isTemplateMiddle(node) ||
  ts.isTemplateTail(node) ||
  ts.isJsxText(node);

/** `line: text` for each Hebrew literal, identifier or JSX text in the source. */
const findHebrewLiterals = (fileName: string, source: string): string[] => {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const hits: string[] = [];
  const visit = (node: ts.Node) => {
    if (isTextNode(node) && HEBREW.test(node.text)) {
      const { line } = file.getLineAndCharacterOfPosition(node.getStart());
      hits.push(`${line + 1}: ${node.text.trim()}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return hits;
};

describe("Hebrew literals", () => {
  it("finds Hebrew in strings, templates and JSX text, not comments", () => {
    const source = [
      "// שלום",
      'const a = "שלום";',
      "const b = `יום ${a}`;",
      "const c = <p>שלום</p>;",
      'const d = "hello";',
      'const e = <input placeholder="חיפוש" />;',
      "const f = tag`ראשון`;",
      "const g = /שני/;",
      "const h = { כותרת: 1 };",
    ].join("\n");
    expect(findHebrewLiterals("x.tsx", source)).toEqual([
      "2: שלום",
      "3: יום",
      "4: שלום",
      "6: חיפוש",
      "7: ראשון",
      "8: /שני/",
      "9: כותרת",
    ]);
  });

  it("every allowlisted file exists", () => {
    for (const f of ALLOWED) {
      expect(fs.existsSync(path.join(SRC, f)), f).toBe(true);
    }
  });

  it("source outside locales has no Hebrew UI copy", () => {
    const hits = sourceFiles().flatMap(f =>
      findHebrewLiterals(f, fs.readFileSync(path.join(SRC, f), "utf8")).map(
        hit => `src/${f}:${hit}`
      )
    );
    expect(hits).toEqual([]);
  }, 20_000);
});
