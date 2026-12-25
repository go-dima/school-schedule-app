import fs from "node:fs";

// Paths and ports inside the Playwright container (see
// docker-compose.visual.yml). The base build is `main` (or --base), the
// branch build is the working tree.
export const BASE_DIR = "/builds/base";
export const BRANCH_DIR = "/builds/branch";
export const SNAPSHOT_DIR = "/work/snapshots";
export const REPORT_DIR = "/work/visual-report";
export const BASE_PORT = 6101;
export const BRANCH_PORT = 6102;

interface Viewport {
  name: string;
  width: number;
  height: number;
  /** The tag that limits a story to this viewport, if any. */
  tag?: "visual-desktop" | "visual-mobile";
}

// Extra widths for responsive work (opt-in, so the normal run stays fast):
// VISUAL_WIDTHS=1 adds 320, 768, 1024 and 1440; VISUAL_WIDTHS=320,600 adds
// those widths. The variable reaches the container through
// docker-compose.visual.yml and is part of the cache key.
const DEFAULT_EXTRA_WIDTHS = [320, 768, 1024, 1440];

function extraWidths(raw: string | undefined): number[] {
  const value = (raw ?? "").trim();
  if (!value || value === "0") return [];
  if (value === "1") return DEFAULT_EXTRA_WIDTHS;
  const widths = value.split(",").map(w => Number(w.trim()));
  if (widths.some(w => !Number.isInteger(w) || w <= 0)) {
    // A typo must not pass as a sweep that shot nothing extra.
    throw new Error(
      `VISUAL_WIDTHS must be 1 or a comma list of widths in px, got "${value}"`
    );
  }
  return [...new Set(widths)].sort((a, b) => a - b);
}

export const VIEWPORTS: Viewport[] = [
  { name: "desktop", width: 1280, height: 800, tag: "visual-desktop" },
  { name: "mobile", width: 375, height: 812, tag: "visual-mobile" },
  ...extraWidths(process.env.VISUAL_WIDTHS)
    .filter(w => w !== 1280 && w !== 375)
    .map(w => ({ name: `w${w}`, width: w, height: w <= 768 ? 812 : 800 })),
];

export type ViewportName = string;

export interface StoryEntry {
  id: string;
  tags: string[];
}

// Stories of one build: `index.json` entries of type story (not docs).
export function readStories(dir: string): Map<string, StoryEntry> {
  const index = JSON.parse(fs.readFileSync(`${dir}/index.json`, "utf8")) as {
    entries: Record<string, { id: string; type: string; tags?: string[] }>;
  };
  const stories = new Map<string, StoryEntry>();
  for (const entry of Object.values(index.entries)) {
    if (entry.type === "story") {
      stories.set(entry.id, { id: entry.id, tags: entry.tags ?? [] });
    }
  }
  return stories;
}

// `visual-mobile` = only the mobile viewport, `visual-desktop` = only the
// desktop one, untagged = all. Extra widths (VISUAL_WIDTHS) follow the tag:
// up to 768px for `visual-mobile`, from 768px for `visual-desktop`.
// `index.json` carries tags but not parameters.
export function viewportsFor(tags: string[]): ViewportName[] {
  const mobileOnly = tags.includes("visual-mobile");
  const desktopOnly = tags.includes("visual-desktop");
  return VIEWPORTS.filter(v => {
    if (v.tag) return (!mobileOnly && !desktopOnly) || tags.includes(v.tag);
    if (mobileOnly) return v.width <= 768;
    if (desktopOnly) return v.width >= 768;
    return true;
  }).map(v => v.name);
}

export interface StorySets {
  base: Map<string, StoryEntry>;
  branch: Map<string, StoryEntry>;
  compared: string[];
  added: string[];
  removed: string[];
}

export function loadStorySets(): StorySets {
  const base = readStories(BASE_DIR);
  const branch = readStories(BRANCH_DIR);
  const sorted = (ids: Iterable<string>) => [...ids].sort();
  return {
    base,
    branch,
    compared: sorted([...branch.keys()].filter(id => base.has(id))),
    added: sorted([...branch.keys()].filter(id => !base.has(id))),
    removed: sorted([...base.keys()].filter(id => !branch.has(id))),
  };
}

export const markerPath = (viewport: string, id: string) =>
  `${SNAPSHOT_DIR}/${viewport}/${id}.unstable`;
