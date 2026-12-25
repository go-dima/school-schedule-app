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
 * Closes an open sheet on the platform's close gesture: Android back, and Esc
 * (a CloseWatcher receives both). Watchers close last-created first, which is
 * the right order for a sheet over a dialog. Progressive enhancement: with no
 * CloseWatcher (Safari, Firefox) nothing happens and the sheet's own close
 * button and backdrop stay the way out. Returns whether the watcher is in
 * charge, so the caller can switch the sheet's own Esc handling off.
 */
export function useCloseWatcher(
  open: boolean | undefined,
  onClose: (() => void) | undefined
): boolean {
  const supported = closeWatcherCtor() !== undefined;
  // A watcher that fired is destroyed; if the sheet stays open (onClose
  // refused, e.g. while submitting) a new one is made.
  const [generation, setGeneration] = useState(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const Ctor = closeWatcherCtor();
    if (!open || !Ctor) return;
    const watcher = new Ctor();
    watcher.onclose = () => {
      onCloseRef.current?.();
      setGeneration(g => g + 1);
    };
    return () => watcher.destroy();
  }, [open, generation]);

  return supported;
}
