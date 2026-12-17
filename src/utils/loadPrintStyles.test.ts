import { describe, expect, it } from "vitest";
import scheduleColorsCss from "../styles/schedule-colors.css?raw";
import printTableBaseCss from "../styles/print-table-base.css?raw";
import printableScheduleCss from "../components/PrintableSchedule.css?raw";
import printableClassRosterCss from "../components/PrintableClassRoster.css?raw";
import { getClassRosterPrintStyles, getPrintStyles } from "./loadPrintStyles";

// Custom property definitions (`--name: value;`) in a CSS string.
const definitions = (css: string): Map<string, string> =>
  new Map(
    [...css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map(m => [m[1], m[2]])
  );

const references = (css: string): string[] => [
  ...new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1])),
];

// Every variable a print-only file reads must resolve, transitively, to a
// definition in the assembled styles; the popup has no other source.
const unresolved = (styles: string, printOnly: string[]): string[] => {
  const defs = definitions(styles);
  const missing: string[] = [];
  const visit = (name: string, seen: Set<string>) => {
    if (seen.has(name)) return;
    seen.add(name);
    const value = defs.get(name);
    if (value === undefined) {
      missing.push(name);
      return;
    }
    references(value).forEach(ref => visit(ref, seen));
  };
  printOnly.flatMap(references).forEach(name => visit(name, new Set()));
  return missing;
};

describe("print styles", () => {
  it("define every variable the schedule print reads", () => {
    expect(
      unresolved(getPrintStyles(), [printTableBaseCss, printableScheduleCss])
    ).toEqual([]);
  });

  it("define every variable the roster print reads", () => {
    expect(
      unresolved(getClassRosterPrintStyles(), [printableClassRosterCss])
    ).toEqual([]);
  });

  it("take the primary colour from the theme", () => {
    expect(getClassRosterPrintStyles()).toContain(
      "--ant-color-primary:#1890ff"
    );
    expect(scheduleColorsCss).toContain("--schedule-primary");
  });
});
