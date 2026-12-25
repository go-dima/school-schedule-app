import type { Preview } from "@storybook/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import {
  ConfigProvider,
  heIL,
  PrimitivesModeProvider,
  theme,
  THEME_ROOT_CLASS,
} from "../src/primitives";
import "../src/utils/i18n";
import "../src/index.css";
import "./preview.css";

// Same as src/main.tsx: expose antd CSS variables to every element.
document.documentElement.classList.add(THEME_ROOT_CLASS);
// Same as index.html (<html dir="rtl">): portals (modals, drawers,
// dropdowns) render under <body>, outside the decorator's dir="rtl" div.
document.documentElement.dir = "rtl";

// Pages render inside the shell's `content` size container in the app
// (ADR 0005). The decorator's div is one too, so a page story without the
// shell gets the same `@container content` rules at its canvas width.
const contentContainer: React.CSSProperties = {
  container: "content / inline-size",
};

const MODES = ["desktop", "mobile"] as const;
const CONTAINERS = ["compact", "medium", "expanded"] as const;
type StoryMode = (typeof MODES)[number];
type StoryContainer = (typeof CONTAINERS)[number];

// ADR 0007. `parameters.mode` / `parameters.container` set it per story (the
// visual runner opens plain iframe URLs, so only a parameter reaches it); the
// toolbar globals are for browsing. A parameter wins over the toolbar.
const preview: Preview = {
  globalTypes: {
    mode: {
      description: "Primitives mode (ADR 0007)",
      toolbar: {
        title: "Mode",
        icon: "mobile",
        items: [...MODES],
        dynamicTitle: true,
      },
      defaultValue: "desktop",
    },
    container: {
      description: "Canvas width (ADR 0005 container)",
      toolbar: {
        title: "Container",
        icon: "browser",
        items: ["none", ...CONTAINERS],
        dynamicTitle: true,
      },
      defaultValue: "none",
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const mode: StoryMode =
        [context.parameters.mode, context.globals.mode].find(m =>
          MODES.includes(m)
        ) ?? "desktop";
      const container: StoryContainer | undefined = [
        context.parameters.container,
        context.globals.container,
      ].find(c => CONTAINERS.includes(c));
      const story = (
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      );
      return (
        <ConfigProvider locale={heIL} direction="rtl" theme={theme}>
          <PrimitivesModeProvider mode={mode}>
            <div dir="rtl" style={contentContainer}>
              {container ? (
                <div
                  className={`story-container story-container--${container}`}>
                  {story}
                </div>
              ) : (
                story
              )}
            </div>
          </PrimitivesModeProvider>
        </ConfigProvider>
      );
    },
  ],
};

export default preview;
