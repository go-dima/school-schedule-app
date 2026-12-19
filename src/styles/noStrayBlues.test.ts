import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

// Blues must come from the antd theme (var(--ant-color-primary*), presets
// var(--ant-blue-*)) and the brand gradient (--brand-gradient in index.css),
// never from literals. See docs/adr/0003-antd-theme-is-the-color-source.md.
// The meeting colours (#e6f7ff, #91d5ff in schedule-colors.css) are their own
// semantic colour, not the brand blue, so they are not in this list. Neither
// are the brand gradient's indigo-purple stops (#667eea, #764ba2 in index.css).
const HEX = [
  "1677ff",
  "1890ff",
  "2563eb",
  "3b82f6",
  "1d4ed8",
  "dbeafe",
  "bfdbfe",
  "e6f4ff",
  "40a9ff",
  "0958d9",
  "d6ecff",
  "4096ff",
  "bae0ff",
  "91caff",
  "f0f8ff",
  "bfe3ff",
];
const HEX_RE = new RegExp(`#(${HEX.join("|")})\\b`, "gi");
// rgb()/rgba() of the same blues, comma or space syntax, any alpha.
const RGB_RE =
  /rgba?\(\s*(22[\s,]+119[\s,]+255|24[\s,]+144[\s,]+255|59[\s,]+130[\s,]+246|37[\s,]+99[\s,]+235)\b/gi;

const SRC = path.resolve(__dirname, "..");

const sourceFiles = (): string[] =>
  (fs.readdirSync(SRC, { recursive: true }) as string[])
    .filter(f => /\.(css|ts|tsx)$/.test(f))
    .filter(f => !/\.(test|stories)\./.test(f))
    .filter(f => f !== "primitives/theme.ts");

// Blank out comments, keeping line breaks so line numbers stay right.
const stripComments = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, m => m.replace(/[^\n]/g, " "));

describe("blue literals", () => {
  it("appear nowhere in src outside the antd theme", () => {
    const found: string[] = [];
    for (const file of sourceFiles()) {
      const lines = stripComments(
        fs.readFileSync(path.join(SRC, file), "utf8")
      ).split("\n");
      lines.forEach((line, i) => {
        for (const m of [...line.matchAll(HEX_RE), ...line.matchAll(RGB_RE)]) {
          found.push(`src/${file}:${i + 1} ${m[0]}`);
        }
      });
    }
    expect(found, "use var(--ant-color-primary*) instead").toEqual([]);
  });
});
