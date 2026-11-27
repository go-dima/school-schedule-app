import { describe, expect, it } from "vitest";
import { checkVh } from "./check-vh";

const css = (text: string) => checkVh("src/pages/Some.css", text);
const tsx = (text: string) => checkVh("src/pages/Some.tsx", text);

describe("checkVh (CSS)", () => {
  it("fails on a bare 100vh", () => {
    const hits = css(".a {\n  min-height: 100vh;\n}\n");
    expect(hits).toEqual([{ line: 2, text: "  min-height: 100vh;" }]);
  });

  it("passes a vh line followed by a dvh line of the same property", () => {
    expect(
      css(".a {\n  min-height: 100vh;\n  min-height: 100dvh;\n}\n")
    ).toEqual([]);
  });

  it("skips blank lines between the pair", () => {
    expect(
      css(".a {\n  min-height: 100vh;\n\n  min-height: 100dvh;\n}\n")
    ).toEqual([]);
  });

  it("fails when the next line is a different property", () => {
    const hits = css(".a {\n  min-height: 100vh;\n  height: 100dvh;\n}\n");
    expect(hits).toHaveLength(1);
    expect(hits[0].line).toBe(2);
  });

  it("fails when the dvh line is two lines below", () => {
    const hits = css(
      ".a {\n  min-height: 100vh;\n  color: red;\n  min-height: 100dvh;\n}\n"
    );
    expect(hits).toHaveLength(1);
  });

  it("fails when the vh line is the last one in the file", () => {
    expect(css(".a { }\n.b {\n  height: 50vh;")).toHaveLength(1);
  });

  it("passes calc(100vh - 48px) with a dvh pair", () => {
    expect(
      css(
        ".a {\n  height: calc(100vh - 48px) !important;\n  height: calc(100dvh - 48px) !important;\n}\n"
      )
    ).toEqual([]);
  });

  it("fails calc(100vh - 48px) without a pair", () => {
    expect(css(".a {\n  height: calc(100vh - 48px);\n}\n")).toHaveLength(1);
  });

  it("passes 100dvh alone", () => {
    expect(css(".a {\n  min-height: 100dvh;\n}\n")).toEqual([]);
  });

  it("passes svh and lvh", () => {
    expect(css(".a {\n  height: 100svh;\n  height: 100lvh;\n}\n")).toEqual([]);
  });

  it("matches fractional values", () => {
    expect(css(".a {\n  height: 12.5vh;\n}\n")).toHaveLength(1);
  });

  it("skips comment lines that mention 100vh", () => {
    expect(
      css("/* was 100vh */\n.a {\n  /* 100vh */\n  color: red;\n}\n")
    ).toEqual([]);
  });

  it("skips lines inside a multi-line block comment", () => {
    expect(css("/* one\n   uses 100vh here\n*/\n.a { color: red; }\n")).toEqual(
      []
    );
  });
});

describe("checkVh (TSX)", () => {
  it('fails on "100vh"', () => {
    const hits = tsx('const s = { minHeight: "100vh" };\n');
    expect(hits).toEqual([
      { line: 1, text: 'const s = { minHeight: "100vh" };' },
    ]);
  });

  it('fails on "50vh"', () => {
    expect(tsx('const s = { minHeight: "50vh" };\n')).toHaveLength(1);
  });

  it('passes "100dvh"', () => {
    expect(tsx('const s = { minHeight: "100dvh" };\n')).toEqual([]);
  });

  it("skips comment lines", () => {
    expect(tsx("// was 100vh\n/* 100vh */\n * 100vh\n")).toEqual([]);
  });

  it("does not accept a following dvh line as a fallback", () => {
    const hits = tsx('const a = "100vh";\nconst b = "100dvh";\n');
    expect(hits).toHaveLength(1);
  });
});

describe("checkVh allowlist", () => {
  it("allows src/layouts/layouts.css", () => {
    expect(
      checkVh("src/layouts/layouts.css", ".a {\n  height: 100vh;\n}\n")
    ).toEqual([]);
  });

  it("allows it by absolute path too", () => {
    expect(
      checkVh(
        `${process.cwd()}/src/layouts/layouts.css`,
        ".a {\n  height: 100vh;\n}\n"
      )
    ).toEqual([]);
  });

  it("does not allow other layout files", () => {
    expect(
      checkVh("src/layouts/Other.css", ".a {\n  height: 100vh;\n}\n")
    ).toHaveLength(1);
  });
});
