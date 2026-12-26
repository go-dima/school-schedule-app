import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { presetPalettes } from "@ant-design/colors";
import { describe, expect, it } from "vitest";
import type { ToggleGroupColor } from "./ToggleGroup";

// A tinted ToggleGroup paints role colours from antd preset steps
// (ToggleGroup.css). This reads those steps from the CSS and checks WCAG AA
// text contrast (4.5:1) of an option's label, off and on. Run with
// CONTRAST_TABLE=1 to print the ratios.

const css = readFileSync(resolve(__dirname, "ToggleGroup.css"), "utf8");
const sheetCss = readFileSync(resolve(__dirname, "FiltersSheet.css"), "utf8");

const channel = (hex: string, i: number) =>
  parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;

const luminance = (hex: string) => {
  const [r, g, b] = [0, 1, 2].map(i => {
    const c = channel(hex, i);
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// `share` of `a` over the rest of `b`, as color-mix(in srgb) does.
const mix = (a: string, share: number, b: string) =>
  "#" +
  [0, 1, 2]
    .map(i =>
      Math.round(255 * (channel(a, i) * share + channel(b, i) * (1 - share)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("");

const step = (color: string, name: "bg" | "fg") => {
  const block = css.match(
    new RegExp(`toggle-group__option--color-${color} \\{([^}]*)\\}`)
  );
  const n = block?.[1].match(
    new RegExp(`--tint-${name}: var\\(--ant-${color}-(\\d+)\\)`)
  );
  if (!n) throw new Error(`no --tint-${name} step for ${color}`);
  return presetPalettes[color][Number(n[1]) - 1];
};

// "color-mix(in srgb, var(--tint-bg) 50%, #fff)": the share of the wash when off.
const offShare =
  Number(css.match(/var\(--tint-bg\) (\d+)%, #fff\)/)?.[1] ?? NaN) / 100;

describe("tinted toggle contrast", () => {
  // Every colour a role can have (ROLE_TAG_COLORS values are these).
  const colors: ToggleGroupColor[] = [
    "red",
    "orange",
    "blue",
    "green",
    "purple",
  ];
  const rows = colors.map(color => {
    const bg = step(color, "bg");
    const fg = step(color, "fg");
    return {
      color,
      off: contrast(fg, mix(bg, offShare, "#ffffff")),
      on: contrast(fg, bg),
    };
  });

  it("lives in ToggleGroup.css, scoped to the tinted group, not to a host", () => {
    expect(css).toMatch(
      /\.toggle-group--tinted \.toggle-group__option--color-red/
    );
    expect(css).toMatch(
      /\.toggle-group--tinted \.toggle-group__option--tinted\.toggle-group__option--on/
    );
    expect(css).not.toContain(".filters-sheet");
    // The sheet keeps its density only: no palette, no tinted states.
    expect(sheetCss).not.toMatch(/--tint-|--tinted|--color-/);
  });

  it("reads the off wash from the CSS", () => {
    expect(offShare).toBeGreaterThan(0);
    expect(offShare).toBeLessThan(1);
  });

  it.each(rows)("$color: label is at least 4.5:1 off and on", row => {
    if (process.env.CONTRAST_TABLE) {
      console.log(
        `${row.color}: off ${row.off.toFixed(2)}, on ${row.on.toFixed(2)}`
      );
    }
    expect(row.off).toBeGreaterThanOrEqual(4.5);
    expect(row.on).toBeGreaterThanOrEqual(4.5);
  });
});
