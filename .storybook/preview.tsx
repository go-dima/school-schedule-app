import type { Preview } from "@storybook/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import {
  ConfigProvider,
  heIL,
  theme,
  THEME_ROOT_CLASS,
} from "../src/primitives";
import "../src/utils/i18n";
import "../src/index.css";

// Same as src/main.tsx: expose antd CSS variables to every element.
document.documentElement.classList.add(THEME_ROOT_CLASS);
// Same as index.html (<html dir="rtl">): portals (modals, drawers,
// dropdowns) render under <body>, outside the decorator's dir="rtl" div.
document.documentElement.dir = "rtl";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    Story => (
      <ConfigProvider locale={heIL} direction="rtl" theme={theme}>
        <div dir="rtl">
          <MemoryRouter>
            <Story />
          </MemoryRouter>
        </div>
      </ConfigProvider>
    ),
  ],
};

export default preview;
