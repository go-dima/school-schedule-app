import React from "react";
import { ConfigProvider } from "antd";
import {
  PrimitivesModeContext,
  type PrimitivesMode,
} from "./PrimitivesModeContext";
import { mobileTheme } from "./theme";

export interface PrimitivesModeProviderProps {
  mode: PrimitivesMode;
  children: React.ReactNode;
}

// Provides the mode and, in mobile mode, the 44px control-height theme
// (ADR 0007). The nested ConfigProvider inherits the app theme and locale and
// renders no element; in desktop mode it has no theme, so antd renders as
// before. It is always mounted, so changing the mode does not remount the tree.
export const PrimitivesModeProvider: React.FC<PrimitivesModeProviderProps> = ({
  mode,
  children,
}) => (
  <PrimitivesModeContext.Provider value={mode}>
    <ConfigProvider theme={mode === "mobile" ? mobileTheme : undefined}>
      {children}
    </ConfigProvider>
  </PrimitivesModeContext.Provider>
);
