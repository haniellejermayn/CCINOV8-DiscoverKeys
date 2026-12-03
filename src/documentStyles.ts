import * as stylex from "@stylexjs/stylex";

// Documents-only layout. Status rows, tabs, tags and panels reuse `cs`
// from collaborationStyles; these rules cover what Collaborations lacks.
const narrow = "@media (max-width: 65.99rem)";
const phone = "@media (max-width: 36rem)";
// The detail panel is a size container, so its header adapts to the panel's
// own width (zoom, sidebar, split ratio) rather than to the viewport alone.
const tight = "@container (max-width: 36rem)";

export const ds = stylex.create({
  split: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 66rem)": "minmax(18rem, 38fr) minmax(0, 62fr)",
    },
  },
  hiddenWhenNarrow: { display: { default: "flex", [narrow]: "none" } },
  container: { containerType: "inline-size" },
  backRow: { display: { default: "none", [narrow]: "flex" } },
  tools: {
    gap: "var(--spacing-2)",
    alignItems: "center",
    flexWrap: "nowrap",
    minWidth: 0,
    marginBottom: "var(--spacing-2)",
  },
  search: { flex: 1, minWidth: 0 },
  // Detail header, row 1: title left; type and status right.
  head: {
    gap: "var(--spacing-2) var(--spacing-3)",
    alignItems: "center",
    flexWrap: "wrap",
  },
  title: {
    flex: { default: "1 1 14rem", [tight]: "1 1 100%" },
    minWidth: 0,
    margin: 0,
    fontSize: { default: "1.625rem", [tight]: "1.375rem" },
    fontWeight: 700,
    letterSpacing: "-0.025em",
    lineHeight: 1.2,
    textWrap: "balance",
    overflowWrap: "anywhere",
  },
  headMeta: {
    marginInlineStart: { default: "auto", [tight]: 0 },
    gap: "var(--spacing-2)",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: { default: "flex-end", [tight]: "flex-start" },
    minWidth: 0,
  },
  kind: {
    fontSize: "0.8125rem",
    color: "var(--color-text-secondary)",
    lineHeight: 1.35,
  },
  // Row 2: partner, collaboration and date with subtle separators.
  meta: {
    margin: 0,
    gap: {
      default: "var(--spacing-2) 0",
      [tight]: "var(--spacing-3) var(--spacing-5)",
    },
    alignItems: "center",
    flexWrap: "wrap",
  },
  metaItem: {
    gap: "var(--spacing-2)",
    alignItems: "center",
    minWidth: 0,
    paddingInlineEnd: { default: "var(--spacing-3)", [tight]: 0 },
  },
  metaNext: {
    paddingInlineStart: { default: "var(--spacing-3)", [tight]: 0 },
    borderInlineStartWidth: { default: "0.0625rem", [tight]: 0 },
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "var(--color-border)",
  },
  partnerIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: "2.25rem",
    height: "2.25rem",
    borderRadius: "var(--radius-element)",
    backgroundColor: "var(--discoverkeys-teal-wash)",
    color: "var(--color-text-accent)",
  },
  metaText: { gap: "0.125rem", minWidth: 0 },
  metaLabel: {
    margin: 0,
    fontSize: "0.75rem",
    lineHeight: 1.35,
    color: "var(--color-text-secondary)",
  },
  metaValue: {
    margin: 0,
    fontSize: "0.875rem",
    fontWeight: 650,
    lineHeight: 1.35,
    overflowWrap: "anywhere",
  },
  link: {
    display: "inline-flex",
    alignItems: "center",
    gap: "var(--spacing-1)",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--color-text-accent)",
    fontFamily: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    textAlign: "start",
    textDecorationLine: { default: "none", ":hover": "underline" },
    cursor: "pointer",
    borderRadius: "var(--radius-inner)",
    outlineWidth: "0.125rem",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineColor: "var(--color-accent)",
    outlineOffset: "0.125rem",
  },
  muted: { color: "var(--color-text-secondary)", fontWeight: 400 },
  // Row 3: tabs left, actions right, one divider underneath.
  tabbar: {
    gap: "var(--spacing-2)",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    paddingBottom: "var(--spacing-2)",
    borderBottomWidth: "0.0625rem",
    borderBottomStyle: "solid",
    borderBottomColor: "var(--color-border)",
  },
  tabs: { gap: "0.125rem", alignItems: "center", minWidth: 0 },
  tab: {
    minHeight: "2.25rem",
    padding: {
      default: "var(--spacing-2) var(--spacing-3)",
      [tight]: "var(--spacing-2)",
    },
    borderWidth: 0,
    borderRadius: "var(--radius-element)",
    backgroundColor: {
      default: "transparent",
      ":hover": "var(--color-background-body)",
    },
    color: "var(--color-text-secondary)",
    fontFamily: "inherit",
    fontSize: "0.8125rem",
    fontWeight: 650,
    lineHeight: 1.3,
    cursor: "pointer",
    whiteSpace: "nowrap",
    outlineWidth: "0.125rem",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineColor: "var(--color-accent)",
    outlineOffset: "-0.125rem",
  },
  tabSelected: {
    backgroundColor: {
      default: "var(--discoverkeys-teal-wash)",
      ":hover": "var(--discoverkeys-teal-wash)",
    },
    color: "var(--color-text-accent)",
  },
  actions: {
    marginInlineStart: "auto",
    gap: "var(--spacing-2)",
    alignItems: "center",
    flexShrink: 0,
  },
  // Document contents.
  body: { gap: "var(--spacing-4)" },
  summary: {
    gap: "var(--spacing-1)",
    padding: "var(--spacing-3) var(--spacing-4)",
    borderWidth: "0.0625rem",
    borderStyle: "solid",
    borderColor: "var(--color-border)",
    borderRadius: "var(--radius-element)",
    backgroundColor:
      "color-mix(in srgb, var(--color-background-body) 45%, var(--color-background-surface))",
  },
  prose: {
    margin: 0,
    fontSize: "0.9375rem",
    lineHeight: 1.65,
    color: "var(--color-text-primary)",
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
  },
  sections: { gap: "var(--spacing-4)", margin: 0, padding: 0 },
  sectionTitle: {
    margin: 0,
    fontSize: "0.9375rem",
    fontWeight: 700,
    lineHeight: 1.4,
  },
  event: {
    gap: "var(--spacing-3)",
    alignItems: "flex-start",
    padding: "var(--spacing-3) 0",
    borderBottomWidth: "0.0625rem",
    borderBottomStyle: "solid",
    borderBottomColor: "var(--color-border)",
  },
  eventIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: "2rem",
    height: "2rem",
    borderRadius: "var(--radius-element)",
    backgroundColor: "var(--collab-pill)",
    color: "var(--collab-ink)",
  },
  note: {
    fontSize: "0.8125rem",
    lineHeight: 1.5,
    color: "var(--color-text-secondary)",
  },
});
