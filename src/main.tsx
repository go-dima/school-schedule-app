import React from "react";
import ReactDOM from "react-dom/client";
import { ConfigProvider } from "antd";
import { Analytics } from "@vercel/analytics/react";
import heIL from "antd/locale/he_IL";
import { env } from "./utils/env";
import "./utils/i18n";
import { theme, THEME_ROOT_CLASS } from "./theme";
import App from "./App.tsx";
import "./index.css";

// Update document title
document.title = env.appTitle;

// Expose antd CSS variables (var(--ant-*)) to every element. See src/theme.ts.
document.documentElement.classList.add(THEME_ROOT_CLASS);

// Static message.* / Modal.confirm render outside the tree; give them the theme.
ConfigProvider.config({
  holderRender: children => (
    <ConfigProvider locale={heIL} direction="rtl" theme={theme}>
      {children}
    </ConfigProvider>
  ),
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfigProvider locale={heIL} direction="rtl" theme={theme}>
      <App />
      <Analytics />
    </ConfigProvider>
  </React.StrictMode>
);
