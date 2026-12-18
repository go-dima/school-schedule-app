import React, { Suspense } from "react";
import { PageLoading } from "../primitives";
import { useUiMode } from "../contexts/UiModeContext";

// Renders a route's desktop or mobile element by UI Mode, on the same URL.
// Pass React.lazy components so each mode only downloads its own code.
// `fullScreen` is for the instance that picks the shell itself: its fallback
// renders before any shell exists, so it has to fill the viewport.
export const ByUiMode: React.FC<{
  desktop: React.ReactNode;
  mobile: React.ReactNode;
  fullScreen?: boolean;
}> = ({ desktop, mobile, fullScreen = false }) => {
  const { mode } = useUiMode();
  return (
    <Suspense fallback={<PageLoading fullScreen={fullScreen} />}>
      {mode === "mobile" ? mobile : desktop}
    </Suspense>
  );
};
