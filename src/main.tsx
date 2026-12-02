import React from "react";
import ReactDOM from "react-dom/client";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Theme } from "@astryxdesign/core/theme";
import { workspaceTheme } from "./themes/workspaceTheme";
import App from "./App";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Theme theme={workspaceTheme} mode="light">
      <App />
    </Theme>
  </React.StrictMode>,
);
