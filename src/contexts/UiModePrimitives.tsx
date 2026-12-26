import React from "react";
import { PrimitivesModeProvider } from "@/primitives";
import { useUiMode } from "./UiModeContext";

/** Feeds the app's UI Mode to the primitives (ADR 0007). Mounted once in
 * `App.tsx`; the shell stories mount it too, so they run the real wiring. */
export const UiModePrimitives: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { mode } = useUiMode();
  return (
    <PrimitivesModeProvider mode={mode}>{children}</PrimitivesModeProvider>
  );
};
