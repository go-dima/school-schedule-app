import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MobileAppLayout from "../../layouts/MobileAppLayout";
import { AuthContext } from "../../contexts/AuthContextObject";
import { mockParentAuth } from "./mockAuth";
import type { AuthContextType } from "../../contexts/AuthContextObject";
import { UiModeContext } from "../../contexts/UiModeContextObject";
import { UiModePrimitives } from "../../contexts/UiModePrimitives";
import type { UiMode } from "@/services/uiMode";

/** Renders `page` as the routed content of the real mobile app shell,
 * signed in as a parent (or `auth`), at `path` when given (the shell's
 * title follows the route). */
export const MobileShell: React.FC<{
  page: React.ReactNode;
  detected?: UiMode;
  auth?: AuthContextType;
  path?: string;
}> = ({ page, detected = "mobile", auth = mockParentAuth, path }) => (
  <AuthContext.Provider value={auth}>
    <UiModeContext.Provider
      value={{
        mode: "mobile",
        detected,
        override: null,
        setOverride: () => {},
      }}>
      <UiModePrimitives>
        <Routes>
          {path && <Route path="/" element={<Navigate to={path} replace />} />}
          <Route element={<MobileAppLayout />}>
            <Route path="*" element={page} />
          </Route>
        </Routes>
      </UiModePrimitives>
    </UiModeContext.Provider>
  </AuthContext.Provider>
);
