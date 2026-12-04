import * as stylex from "@stylexjs/stylex";

// Resolve Core's display/color defaults through its supported xstyle override.
// The page stylesheet owns the scoped composition and container breakpoints.
export const membershipStyles = stylex.create({
  grid: { display: "grid" },
  button: { color: "var(--color-text-accent)" },
  saveButton: {
    color: {
      default: "var(--color-text-accent)",
      ":hover": "var(--color-on-accent)",
    },
  },
  activeButton: { color: "var(--color-on-accent)" },
  moreToggle: {
    position: "absolute",
    minHeight: "2.25rem",
    color: "var(--color-on-accent)",
  },
  moreLabel: {
    display: "inline-flex",
    color: "var(--color-on-accent)",
  },
});
