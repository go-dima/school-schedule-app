import { useEffect, useState } from "react";

/**
 * The height of the on-screen keyboard (or any bar) covering the bottom of the
 * layout viewport, in px: 0 while closed or with no visualViewport. iOS keeps
 * `100dvh` the same when the keyboard opens, so the visual viewport is the
 * only signal. Pinch zoom also shrinks it, so a zoomed page counts as 0.
 */
export function useKeyboardInset(open: boolean | undefined): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const vv =
      typeof window === "undefined" ? undefined : window.visualViewport;
    if (!open || !vv) {
      setInset(0);
      return;
    }
    const update = () => {
      if (vv.scale !== 1) return setInset(0);
      setInset(
        Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))
      );
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [open]);

  return inset;
}
