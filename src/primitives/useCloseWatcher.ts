import { useEffect, useRef, useState } from "react";

// `CloseWatcher` (Chromium) is not in TypeScript's lib.dom yet.
interface CloseWatcherLike {
  onclose: (() => void) | null;
  destroy(): void;
}
type CloseWatcherCtor = new () => CloseWatcherLike;

const closeWatcherCtor = (): CloseWatcherCtor | undefined =>
  (globalThis as { CloseWatcher?: CloseWatcherCtor }).CloseWatcher;

/**
 * Calls `onClose` on the platform's close gesture while `open`: Android back
 * (a CloseWatcher receives Esc too, which the sheet's own Esc handling also
 * sees, so `onClose` must be safe to run twice). Watchers fire last-created
 * first and are browser-global: they know nothing of a dialog opened over the
 * sheet, so the caller's `onClose` must itself ignore a request meant for
 * another layer. Without an `onClose`, or a CloseWatcher (Safari, Firefox),
 * nothing happens and the sheet's close button and backdrop stay the way out.
 */
export function useCloseWatcher(
  open: boolean | undefined,
  onClose: (() => void) | undefined
): void {
  const enabled = onClose !== undefined;
  // A watcher that fired is destroyed; if the sheet stays open (onClose
  // refused, e.g. while submitting) a new one is made.
  const [generation, setGeneration] = useState(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const Ctor = closeWatcherCtor();
    if (!open || !enabled || !Ctor) return;
    const watcher = new Ctor();
    watcher.onclose = () => {
      onCloseRef.current?.();
      setGeneration(g => g + 1);
    };
    return () => watcher.destroy();
  }, [open, enabled, generation]);
}
