import React from "react";
import {
  PrimitivesModeContext,
  type PrimitivesMode,
} from "./PrimitivesModeContext";

export interface PrimitivesModeProviderProps {
  mode: PrimitivesMode;
  children: React.ReactNode;
}

export const PrimitivesModeProvider: React.FC<PrimitivesModeProviderProps> = ({
  mode,
  children,
}) => (
  <PrimitivesModeContext.Provider value={mode}>
    {children}
  </PrimitivesModeContext.Provider>
);
