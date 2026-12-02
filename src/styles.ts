import * as stylex from "@stylexjs/stylex";
const confirm = stylex.keyframes({
  "0%": { filter: "blur(0.125rem)" },
  "100%": { filter: "blur(0)" },
});
const enter = stylex.keyframes({
  "0%": { transform: "translateY(0.35rem)", filter: "blur(0.09375rem)" },
  "100%": { transform: "translateY(0)", filter: "blur(0)" },
});
export const s = stylex.create({
  focusedClause: {
    backgroundColor: "var(--color-text-primary)",
    color: "var(--color-background-surface)",
    borderRadius: "var(--radius-element)",
    paddingInline: "var(--spacing-3)",
  },
  confirm: {
    animationName: confirm,
    animationDuration: {
      default: "320ms",
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    animationTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
  },
  root: {
    height: "100dvh",
    backgroundColor: "var(--color-background-surface)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-family-body)",
    caretColor: "var(--color-accent)",
    scrollbarColor: "var(--color-neutral) var(--color-background-surface)",
  },
  workspace: {
    minHeight: "100%",
    width: "100%",
    minWidth: 0,
    padding: {
      default: "var(--spacing-3)",
      "@media (min-width: 768px)": "clamp(1.25rem, 2vw, 2.5rem)",
    },
    backgroundColor: "var(--color-background-body)",
    backgroundImage:
      "linear-gradient(var(--discoverkeys-header-wash), transparent 9rem)",
  },
  pageName: { fontSize: "1.25rem", color: "var(--color-text-primary)" },
  searchControl: {
    borderRadius: "var(--radius-full)",
    backgroundColor: "var(--color-background-surface)",
  },
  mvpPanel: {
    minWidth: 0,
    backgroundColor: "var(--color-background-surface)",
    border: "0.0625rem solid var(--color-border)",
    borderRadius: "var(--radius-container)",
  },
  discoverLayout: {
    display: "grid",
    alignItems: "start",
    gap: "var(--spacing-4)",
  },
  discoverWide: {
    gridTemplateColumns: "clamp(15rem, 19vw, 19rem) minmax(0, 1fr)",
  },
  pitchHero: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 900px)": "minmax(0, 1fr) minmax(0, 1.04fr)",
    },
    alignItems: "center",
    gap: "clamp(var(--spacing-6), 4vw, 4rem)",
  },
  pitchSplit: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 66rem)": "minmax(18rem, 0.9fr) minmax(0, 1.1fr)",
    },
    alignItems: "start",
    gap: "var(--spacing-4)",
  },
  pitchReviewSplit: {
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 66rem)": "minmax(0, 1.85fr) minmax(15rem, 1fr)",
    },
  },
  pitchRevenue: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 66rem)": "repeat(3, minmax(0, 1fr))",
    },
    gap: "var(--spacing-4)",
  },
  partnerGrid: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 1020px)": "repeat(2,minmax(0,1fr))",
      "@media (min-width: 1840px)": "repeat(4,minmax(0,1fr))",
    },
    gap: "var(--spacing-4)",
  },
  sparsePartnerGrid: {
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 1840px)": "repeat(2,minmax(0,1fr))",
    },
  },
  singlePartnerGrid: { gridTemplateColumns: "minmax(0, 1fr)" },
  welcomeFrame: {
    borderBlockStart: "0.375rem solid var(--discoverkeys-header-wash)",
  },
  dashboardTitle: { fontSize: "clamp(1.2rem, 2.1vw, 1.7rem)", fontWeight: 700 },
  dashboardGrid: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0,1fr)",
      "@media (min-width: 1190px)": "minmax(0,2fr) minmax(0,1fr)",
    },
    alignItems: "start",
    gap: "var(--spacing-4)",
  },
  pipeline: { display: "grid" },
  pipelineRow: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0,1fr)",
      "@media (min-width: 900px)":
        "minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr)",
    },
    alignItems: "center",
    gap: "var(--spacing-3)",
    borderTop: "0.0625rem solid var(--color-border)",
    paddingBlock: "var(--spacing-4)",
  },
  pipelineLabels: {
    display: { default: "none", "@media (min-width: 900px)": "grid" },
  },
  status: {
    justifySelf: "start",
    fontSize: "0.875rem",
    fontWeight: 600,
    backgroundColor:
      "color-mix(in srgb, var(--color-accent-muted) 36%, var(--color-background-surface))",
    color: "var(--color-text-accent)",
    borderRadius: "2rem",
    padding: "var(--spacing-1) var(--spacing-3)",
  },
  statusAccepted: {
    backgroundColor: "var(--discoverkeys-green-wash)",
    color: "var(--discoverkeys-green-ink)",
  },
  statusReview: {
    backgroundColor: "var(--discoverkeys-amber-wash)",
    color: "var(--discoverkeys-amber-ink)",
  },
  messagePreview: {
    backgroundColor:
      "color-mix(in srgb, var(--color-accent) 8%, var(--color-background-surface))",
    borderRadius: "var(--radius-element)",
  },
  rail: {
    height: { default: "100%", "@media(max-width: 767px)": "auto" },
    width: { default: "15rem", "@media(max-width: 767px)": "100%" },
    backgroundColor: "var(--color-background-surface)",
    color: "var(--color-text-primary)",
    padding: "var(--spacing-6)",
    gap: "var(--spacing-4)",
  },
  brand: {
    display: "block",
    width: "100%",
    maxWidth: "13.75rem",
  },
  brandImage: { display: "block", width: "100%", height: "auto" },
  railLink: {
    display: "flex",
    alignItems: "center",
    gap: "var(--spacing-3)",
    minHeight: "3.25rem",
    paddingInline: "var(--spacing-3)",
    borderRadius: "var(--radius-element)",
    color: "inherit",
    textDecoration: "none",
    fontSize: "1rem",
    opacity: 0.78,
    backgroundColor: {
      default: "transparent",
      ":hover": "color-mix(in srgb, var(--color-accent) 10%, transparent)",
    },
    outlineOffset: "var(--spacing-1)",
    outlineColor: "var(--color-text-accent)",
  },
  selected: {
    opacity: 1,
    backgroundColor: {
      default: "var(--discoverkeys-teal-wash)",
      ":hover": "var(--discoverkeys-teal-wash)",
    },
    color: "var(--color-text-accent)",
    fontWeight: 600,
  },
  railMuted: {
    color: "inherit",
    opacity: 0.75,
    fontSize: "0.875rem",
    lineHeight: 1.5,
  },
  railBottom: {
    marginTop: "auto",
    paddingTop: "var(--spacing-5)",
    borderTopWidth: "0.0625rem",
    borderTopStyle: "solid",
    borderTopColor:
      "color-mix(in srgb, var(--color-text-primary) 15%, transparent)",
  },
  top: {
    minHeight: "4.5rem",
    paddingInline: {
      default: "var(--spacing-6)",
      "@media (max-width: 767px)": "var(--spacing-3)",
    },
    borderBottomWidth: "0.0625rem",
    borderBottomStyle: "solid",
    borderBottomColor: "var(--color-border)",
  },
  grow: { flex: 1, minWidth: 0 },
  title: {
    fontSize: "clamp(1.8rem, 2.7vw, 2.5rem)",
    lineHeight: 1.12,
    letterSpacing: "-0.035em",
    fontWeight: 600,
  },
  intro: {
    paddingBlock: "var(--spacing-6)",
    paddingInline: "var(--spacing-4)",
    gap: "var(--spacing-3)",
  },
  soft: { color: "var(--color-text-secondary)", lineHeight: 1.55 },
  tiny: {
    fontSize: "0.875rem",
    color: "var(--color-text-secondary)",
    lineHeight: 1.5,
  },
  heading: {
    fontSize: "1.125rem",
    letterSpacing: "-0.02em",
    lineHeight: 1.3,
    fontWeight: 600,
  },
  row: {
    paddingBlock: "var(--spacing-6)",
    borderBottomWidth: "0.0625rem",
    borderBottomStyle: "solid",
    borderBottomColor: "var(--color-border)",
    gap: "var(--spacing-4)",
    backgroundColor: {
      default: "transparent",
      ":hover":
        "color-mix(in srgb, var(--color-background-body) 42%, transparent)",
    },
  },
  collection: { paddingInline: "var(--spacing-4)" },
  filterPanel: {
    padding: "var(--spacing-4)",
    gap: "var(--spacing-4)",
  },
  filterMark: {
    display: "grid",
    placeItems: "center",
    width: "2.25rem",
    height: "2.25rem",
    flexShrink: 0,
    borderRadius: "var(--radius-element)",
    color: "var(--color-text-accent)",
    backgroundColor: "var(--discoverkeys-header-wash)",
  },
  filterTitle: {
    fontSize: "1.125rem",
    lineHeight: 1.15,
    color: "var(--color-text-accent)",
  },
  filterVerified: {
    padding: "var(--spacing-3)",
    borderRadius: "var(--radius-element)",
    backgroundColor: "var(--color-background-body)",
  },
  filterGroup: {
    minWidth: 0,
    margin: 0,
    padding: 0,
    border: 0,
    gap: "var(--spacing-2)",
  },
  filterLegend: {
    display: "block",
    width: "100%",
    marginBottom: "var(--spacing-2)",
    padding: 0,
    paddingTop: "var(--spacing-3)",
    borderTop: "0.0625rem solid var(--color-border)",
    fontSize: "0.875rem",
    fontWeight: 700,
    color: "var(--color-text-accent)",
  },
  filterOption: {
    minHeight: "2.125rem",
    paddingInline: "var(--spacing-1)",
    borderRadius: "var(--radius-inner)",
    backgroundColor: {
      default: "transparent",
      ":hover":
        "color-mix(in srgb, var(--color-accent) 7%, var(--color-background-surface))",
    },
  },
  filterOptionSelected: {
    backgroundColor:
      "color-mix(in srgb, var(--color-accent) 11%, var(--color-background-surface))",
  },
  filterCount: {
    display: "inline-grid",
    placeItems: "center",
    minWidth: "1.5rem",
    minHeight: "1.5rem",
    flexShrink: 0,
    fontVariantNumeric: "tabular-nums",
    fontWeight: 650,
    color: "var(--color-text-accent)",
    backgroundColor:
      "color-mix(in srgb, var(--color-accent) 10%, var(--color-background-surface))",
    borderRadius: "var(--radius-inner)",
  },
  filterChoice: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--spacing-1)",
    minHeight: {
      default: "2.125rem",
      "@media (pointer: coarse)": "2.75rem",
    },
    paddingInline: "var(--spacing-2)",
    borderRadius: "var(--radius-full)",
    border: "0.0625rem solid var(--color-border)",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    color: "var(--color-text-secondary)",
    backgroundColor: {
      default: "var(--color-background-body)",
      ":hover": "var(--color-background-muted)",
    },
    outline: {
      default: "none",
      ":focus-visible": "0.125rem solid var(--color-text-accent)",
    },
    outlineOffset: "0.125rem",
    transitionDuration: {
      default: "140ms",
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionProperty: "background-color, border-color",
  },
  filterChoiceSelected: {
    color: "var(--color-text-accent)",
    borderColor: "var(--color-accent)",
    backgroundColor: {
      default: "var(--discoverkeys-teal-wash)",
      ":hover": "var(--discoverkeys-teal-wash)",
    },
  },
  filterReachChoice: {
    minHeight: "2.75rem",
    fontVariantNumeric: "tabular-nums",
  },
  filterReach: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "var(--spacing-2)",
  },
  filterStack: {
    gap: "var(--spacing-2)",
    padding: "var(--spacing-4)",
    backgroundColor: "var(--color-background-surface)",
    borderRadius: "var(--radius-container)",
  },
  filterLine: {
    animationName: enter,
    animationDuration: {
      default: "280ms",
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    animationTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
    paddingBlock: "var(--spacing-2)",
    gap: "var(--spacing-2)",
  },
  section: { paddingBlock: "var(--spacing-6)", gap: "var(--spacing-4)" },
  rule: {
    borderTopWidth: "0.0625rem",
    borderTopStyle: "solid",
    borderTopColor: "var(--color-border)",
    paddingTop: "var(--spacing-5)",
  },
  canvas: {
    width: "100%",
    minHeight: "100%",
    backgroundColor: "var(--color-background-surface)",
  },
  tag: {
    fontSize: "0.875rem",
    color: "var(--color-text-secondary)",
    backgroundColor: "var(--color-background-body)",
    paddingInline: "var(--spacing-2)",
    paddingBlock: "var(--spacing-1)",
    borderRadius: "var(--radius-element)",
  },
  score: { color: "var(--color-text-accent)", whiteSpace: "nowrap" },
  meta: {
    display: "flex",
    alignItems: "center",
    gap: "var(--spacing-1)",
    fontSize: "0.875rem",
    color: "var(--color-text-secondary)",
  },
  partnerName: {
    padding: 0,
    border: 0,
    backgroundColor: "transparent",
    font: "inherit",
    color: "var(--color-text-primary)",
    textAlign: "start",
    cursor: "pointer",
    textDecoration: { default: "none", ":hover": "underline" },
    textUnderlineOffset: "0.2em",
  },
  welcome: {
    backgroundColor: "var(--color-text-accent)",
    color: "var(--color-on-accent)",
    borderRadius: "var(--radius-container)",
    padding: "var(--spacing-8)",
    gap: "var(--spacing-4)",
  },
  stat: {
    paddingBlock: "var(--spacing-5)",
    borderBottomWidth: "0.0625rem",
    borderBottomStyle: "solid",
    borderBottomColor: "var(--color-border)",
    gap: "var(--spacing-2)",
  },
  statNumber: {
    fontSize: "2rem",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    fontVariantNumeric: "tabular-nums",
  },
  notice: {
    position: "fixed",
    bottom: "var(--spacing-5)",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 100,
    width: "min(90vw, 34rem)",
    padding: "var(--spacing-4)",
    backgroundColor: "var(--color-text-primary)",
    color: "var(--color-background-surface)",
    borderRadius: "var(--radius-container)",
    boxShadow:
      "0 0.5rem 1.5rem color-mix(in srgb, var(--color-text-primary) 16%, transparent)",
  },
  empty: {
    paddingBlock: "var(--spacing-10)",
    maxWidth: "34rem",
    gap: "var(--spacing-4)",
  },
  sectionNav: { marginTop: "var(--spacing-4)" },
  switcher: {
    padding: "var(--spacing-3)",
    backgroundColor: "color-mix(in srgb, var(--color-accent) 10%, transparent)",
    borderRadius: "var(--radius-element)",
    gap: "var(--spacing-2)",
  },
  imageInitial: {
    borderRadius: "var(--radius-element)",
    backgroundColor: "var(--color-accent-muted)",
    color: "var(--color-text-accent)",
    width: "3.25rem",
    height: "3.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "1.1rem",
    flexShrink: 0,
  },
  mobileTop: {
    display: "none",
    "@media(max-width: 767px)": { display: "flex" },
  },
  desktopTop: {
    display: "flex",
    "@media(max-width: 767px)": { display: "none" },
  },
  landscape: { overflowX: "auto" },
  navCount: {
    marginLeft: "auto",
    fontVariantNumeric: "tabular-nums",
    fontSize: "0.875rem",
  },
  noShrink: { flexShrink: 0 },
  savedHint: {
    marginTop: "var(--spacing-6)",
    color: "var(--color-text-secondary)",
    fontSize: "0.875rem",
  },
});
