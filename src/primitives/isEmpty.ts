import type { ReactNode } from "react";

/** Nothing to show: React renders none of these. `0` and `"0"` are values. */
export const isEmpty = (node: ReactNode): boolean =>
  node === null || node === undefined || node === false || node === "";
