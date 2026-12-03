import { defineTheme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "../astryx-themes";

export const workspaceTheme = defineTheme({
  name: "discoverkeys-workspace",
  extends: themes[defaultThemeSlug],
  tokens: {
    "--color-background-body": ["#f7f6f3", "#1b1b1b"],
    "--color-background-muted": ["#efeeeb", "#262626"],
    "--color-border": ["#e6e2de", "#ffffff1a"],
    "--color-border-emphasized": ["#c9c3bd", "#525252"],
    "--color-neutral": ["#26201a12", "#ffffff1a"],
    "--radius-container": "0.875rem",
  },
  localTokens: {
    "--discoverkeys-header-wash": "#e2effa",
    "--discoverkeys-teal-wash": "#e7f4f3",
    "--discoverkeys-amber-wash": "#fff5dc",
    "--discoverkeys-amber-ink": "#78511a",
    "--discoverkeys-green-wash": "#e9f3ec",
    "--discoverkeys-green-ink": "#275b40",
    // Landing illustration palette: muted teal companions, gold for money.
    "--discoverkeys-art-mist": "#dcece9",
    "--discoverkeys-art-line": "#a6c8c3",
    "--discoverkeys-art-sage": "#8fc1b9",
    "--discoverkeys-art-sage-deep": "#5a9a91",
    "--discoverkeys-art-slate": "#8fafb8",
    "--discoverkeys-art-gold": "#e4bd6b",
    "--discoverkeys-art-gold-light": "#f3d898",
    "--discoverkeys-art-gold-deep": "#c3944a",
    "--discoverkeys-art-skin": "#cfa283",
    "--discoverkeys-art-skin-shade": "#ad7f64",
    "--discoverkeys-art-hair": "#283f40",
    "--discoverkeys-art-rose": "#c98f86",
  },
  components: {
    button: {
      "variant:secondary": {
        backgroundColor: "var(--color-background-surface)",
        boxShadow: "inset 0 0 0 0.0625rem var(--color-border-emphasized)",
      },
    },
  },
});
