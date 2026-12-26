import { createContext, useContext } from "react";

// The same two values as the app's `UiMode`; defined here because a primitive
// may not import `@/services` (ADR 0004). The app fills it in (ADR 0007).
export type PrimitivesMode = "desktop" | "mobile";

export const PrimitivesModeContext = createContext<PrimitivesMode>("desktop");

// Never throws: with no provider the mode is desktop.
export function usePrimitivesMode(): PrimitivesMode {
  return useContext(PrimitivesModeContext);
}
