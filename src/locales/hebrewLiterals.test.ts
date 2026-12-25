import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import ts from "typescript";

// UI copy lives in he.json and is read with t(). A Hebrew string literal or
// JSX text in source is copy that bypassed i18n. Comments are not AST nodes,
// so Hebrew comments are fine. Tests are out of scope. Stories get a looser
// check (see findHebrewStoryCopy): their fixture data (names, class titles)
// is Hebrew on purpose.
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

const storyFiles = (): string[] =>
  (fs.readdirSync(SRC, { recursive: true }) as string[])
    .map(f => f.split(path.sep).join("/"))
    .filter(f => f.endsWith(".stories.tsx"))
    .filter(f => !f.startsWith("stories/fixtures/"));

const isLiteral = (node: ts.Node) =>
  ts.isStringLiteral(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isTemplateExpression(node);

// A literal written straight into JSX: an attribute value (`title="..."`,
// `title={"..."}`) or a child (`{"..."}`).
// A literal lands in a JSX slot directly, or through `a ? "x" : "y"`,
// `a || "x"`, `a && "x"` or parentheses.
const isJsxSlot = (node: ts.Node): boolean => {
  let parent = node.parent;
  while (
    ts.isConditionalExpression(parent) ||
    ts.isBinaryExpression(parent) ||
    ts.isParenthesizedExpression(parent)
  ) {
    parent = parent.parent;
  }
  return ts.isJsxAttribute(parent) || ts.isJsxExpression(parent);
};

/** `line: text` for each piece of Hebrew copy written into a story's JSX:
 * JSX text and literals that are JSX attribute values or children. Fixture
 * data in objects, arrays and args passes (copy passed that way is the known
 * gap: check it by eye). */
const findHebrewStoryCopy = (fileName: string, source: string): string[] => {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const hits: string[] = [];
  const visit = (node: ts.Node) => {
    const text = ts.isJsxText(node)
      ? node.text
      : isLiteral(node) && isJsxSlot(node)
        ? node.getText(file)
        : null;
    if (text !== null && HEBREW.test(text)) {
      const { line } = file.getLineAndCharacterOfPosition(node.getStart());
      hits.push(`${line + 1}: ${text.trim()}`);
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

  it("finds Hebrew copy in story JSX, not in fixture data", () => {
    const source = [
      "// שלום",
      "const a = <Button>פתח</Button>;",
      'const b = <Input placeholder="חיפוש" />;',
      'const c = <Card title={"כותרת"} />;',
      "const d = <p>{`נבחר: ${x}`}</p>;",
      'const e = { firstName: "נועה" };',
      'const f = [makeChild("c1", "נועה", "לוי", 3)];',
      'const g = <Story args={{ title: "מתמטיקה" }} />;',
      'const h = <p>{t("roles.child")}</p>;',
      'const i = <Card title={on ? "פעיל" : ""} />;',
      'const j = <p>{(name || "אורח")}</p>;',
    ].join("\n");
    expect(findHebrewStoryCopy("x.stories.tsx", source)).toEqual([
      "2: פתח",
      '3: "חיפוש"',
      '4: "כותרת"',
      "5: `נבחר: ${x}`",
      '10: "פעיל"',
      '11: "אורח"',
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

  it("stories have no Hebrew copy in their JSX", () => {
    const hits = storyFiles().flatMap(f =>
      findHebrewStoryCopy(f, fs.readFileSync(path.join(SRC, f), "utf8")).map(
        hit => `src/${f}:${hit}`
      )
    );
    expect(hits).toEqual([]);
  }, 20_000);
});
