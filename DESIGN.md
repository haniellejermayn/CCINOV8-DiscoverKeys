---
name: DiscoverKeys
description: A clear campus partnership directory and local collaboration workspace.
colors:
  "accent": "light-dark(#0b777c, #58bdc3)"
  "accent-muted": "light-dark(#8ae6eb, #005255)"
  "text-accent": "light-dark(#055d61, #82d7dc)"
  "on-accent": "light-dark(#ffffff, #000000)"
  "background-surface": "light-dark(#ffffff, #262626)"
  "background-body": "light-dark(#f1f1f1, #1b1b1b)"
  "text-primary": "light-dark(#000000, #ffffff)"
  "text-secondary": "light-dark(#474747, #9e9e9e)"
  "border": "light-dark(#00000014, #ffffff1A)"
  "border-emphasized": "light-dark(#d4d4d4, #525252)"
typography:
  headline:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "clamp(1.8rem, 2.7vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  supporting:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  "inner": "0.375rem"
  "element": "0.625rem"
  "container": "0.75rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "8": "2rem"
  "10": "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.element}"
    padding: "0.5rem 0.75rem"
  button-secondary:
    backgroundColor: "{colors.background-body}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.element}"
    padding: "0.5rem 0.75rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.element}"
    padding: "0.5rem 0.75rem"
  search-input:
    backgroundColor: "{colors.background-surface}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.element}"
  navigation:
    backgroundColor: "{colors.text-accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.element}"
    height: "2.75rem"
  scope-chip:
    backgroundColor: "{colors.background-body}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.element}"
    padding: "0.25rem 0.5rem"
  partner-record:
    textColor: "{colors.text-primary}"
    padding: "1.5rem 0"
  filter-stack:
    backgroundColor: "{colors.background-surface}"
    rounded: "{rounded.container}"
    padding: "{spacing.4}"
---
# Design System: DiscoverKeys

## Overview

**Creative North Star: "Partnership directory"**

A university partnership directory: deep teal navigation, a white reading field, Figtree typography, open records and plain-language status. DiscoverKeys makes a relevant campus partnership legible as a relationship record with an obvious next action.

The interface is spacious around partner evidence and direct around controls. Tonal panels group refinement and conversation; record dividers and consistent alignment do the work of repeated card frames. The same shell and readable hierarchy carry discovery, collaborations, messages, documents, reviews and profiles.

**Key Characteristics:**
- Deep teal navigation with a white selected destination.
- Open partner records with visible industry, opportunity and scope.
- Readable body and secondary text, with compact native controls.
- A focused filter stack and explicit local-save feedback.

## Colors

The palette combines deep teal wayfinding, a brighter teal action color and neutral white/gray reading surfaces. Frontmatter preserves the generated theme’s canonical `light-dark()` expressions; the shipped app explicitly selects light mode. Token keys map directly to `--color-<key>` in `themes/discoverkeys/discoverkeys.css`.

### Primary
- **Teal Action** (`accent`): primary collaboration and save actions; also the control focus color.
- **Deep Teal Anchor** (`text-accent`): navigation rail, welcome panel, outgoing messages and accent text.
- **Pale Teal Identity** (`accent-muted`): partner initials blocks.
- **On Accent** (`on-accent`): text against teal and the selected navigation background.

### Neutral
- **White Reading Field** (`background-surface`): workspace, fields and filter-stack surface.
- **Soft Gray Ground** (`background-body`): tags, incoming messages and the source for muted filter-panel and row-hover mixes.
- **Black Ink** (`text-primary`): headings, primary text, active filter clause and save notice.
- **Secondary Ink** (`text-secondary`): descriptions and metadata.
- **Fine Divider** (`border`): record and region separation.
- **Field Edge** (`border-emphasized`): emphasized neutral control edges.

**The Reading Field Rule.** Keep partner evidence on the white reading field; use teal to anchor navigation and deliberate actions.

## Typography

**Heading and Body Font:** Figtree, with the system sans-serif fallback stack in frontmatter. The theme uses the same family for labels; there is no separate display face.

The typography is direct and friendly. The main discovery title is the strongest element; compact semibold record names sit above ordinary prose and quieter metadata.

### Hierarchy
- **Headline:** the fluid frontmatter scale is applied to the discovery h1; its authored two-line title remains prominent on mobile.
- **Title:** compact record headings use the `title` role; native Astryx section headings retain the generated heading scale.
- **Body:** 16px at the default root, regular weight. Descriptive copy may use the observed 1.55 line height; document previews use 1.65.
- **Supporting:** 14px at the default root, regular weight; metadata and local-demo hints remain readable. Native supporting leading is 1.5385; custom secondary copy uses 1.5.
- **Label:** 16px medium for default controls. Brand lettering is a distinct 1.3rem, weight 700; statistical numbers use 2rem and tabular figures.

## Layout

The React/TypeScript/Vite app uses Astryx 0.7.17 with StyleX. `AppShell` occupies `100dvh`, has zero content padding and a top navigation region with a minimum height of 4.5rem. The desktop rail is 15rem wide. The scaffolded `Layout` preserves separate header, scrolling content and end-panel regions; header/content insets use spacing-4. Inner discovery introduction and collection align through another spacing-4 inset. Repeated gaps and section padding follow the frontmatter quarter-rem spacing scale.

At widths below 768px, the rail becomes a navigation dialog and the compact top bar shows the menu, brand and first name. Search and selectors wrap without hiding filter access. Partner rows wrap their actions and metadata while preserving reading order. At widths from 768px through 1239px, navigation remains visible and detail/filter access uses dialogs. At 1240px and above, a right panel shows filters (19rem) or selected partner detail (22rem). The top-level Filters action also remains available. Non-discovery pages share the shell and an inset content stack capped at 90rem.

Dialogs use the native Astryx `Dialog` with a zero-padding `Layout`, a padded header region and a content region. Navigation is 19rem wide, filters 24rem, and responsive partner detail 32rem, subject to native viewport constraints. Preserve native focus trapping/restoration. Page navigation moves focus to the destination h1 after rendering, with no forced scroll.

## Elevation & Depth

The workspace is flat by default. White and gray tonal layering, fine dividers and whitespace distinguish records and panels. Native Astryx overlays retain their library elevation. The custom save notice uses `0 0.5rem 1.5rem color-mix(in srgb, var(--color-text-primary) 16%, transparent)`; do not transfer this overlay shadow to records.

**The Open Record Rule.** Keep dense collections in aligned rows with fine dividers rather than individually framed cards.

## Shapes

Controls, navigation selections, tags and initial marks share gently curved element corners. Filter stacks, message bubbles, notices and preview surfaces use the slightly larger container radius. Fine one-pixel dividers carry structure without enclosing every record. Partner initial marks are 3.25rem squares; navigation targets have a minimum height of 2.75rem.

## Components

### Buttons

Use native Astryx primary, secondary and ghost variants, with labels and Lucide SVG icons where useful. Default buttons use spacing-2 vertically and spacing-3 horizontally; compact sizes remain library-owned. Primary actions carry Teal Action and On Accent, neutral actions carry the gray ground, and ghost actions sit on the reading field. Native hover overlays, visible focus outlines and press feedback remain intact; reduced motion suppresses press scaling.

### Inputs / Fields

Search uses a native large `TextInput`, a search icon and clear action, with a visually hidden accessible label. Secondary `Selector` controls choose partner type and industry. Switches and checkbox inputs refine verification and partnership formats. Keep native outlines, disabled states and label associations; compose forms with the same controls and Layout regions rather than substitutes.

### Navigation

The teal rail contains icon-and-text links, a white selected destination and subdued inactive links. Hover adds a translucent white surface. Counts remain textual counts. Mobile reuses the same navigation inside a native focus-managed dialog; selecting a destination closes it and focuses the new page heading.

### Chips / Tags

Scope tags are soft gray and quiet; they convey partner facts rather than numeric badges. Do not truncate sample scope meaning to make records uniform. Canonical matching groups Silver/Bronze Tier Package under Tier Sponsorships and singular/plural keynote labels under Keynote Speaker; displayed sample facts retain their own wording.

### Partner Records / Containers

Partner records are open rows with a fine bottom divider and a subtle gray hover mix. Identity, name, industry, opportunity, scope and actions form a consistent stack; preserve the responsive wrap. There is no canonical card primitive for directory collections. Filter stacks, welcome panels and message bubbles are tonal containers with the existing element/container corner vocabulary.

### Filter Stack and Confirmation

The filter stack lists partner type, industry, verification and selected scopes. Its first clause is black with white text; other clauses stay quiet. Clauses enter over 280ms with a small upward translation and blur resolving to sharp text; save notices sharpen over 320ms. Both use `cubic-bezier(0.16,1,0.3,1)` and become 0ms under `prefers-reduced-motion: reduce`. Useful content is present throughout.

Save confirmations explicitly say the change is local. Durable demo state is stored in localStorage; successful request/document/message/profile/membership mutations stay in this browser. This is a UI boundary, not a shared account or delivery service; keep storage errors visible and use the reset confirmation to clear demo work.

## Do's and Don'ts

### Do:
- Do reuse Astryx controls and the generated DiscoverKeys theme.
- Do keep names, industry, scope and next actions visible in partner records.
- Do preserve the separate header, content and panel regions at each width.
- Do retain reduced-motion behavior, dialog focus management and destination-heading focus.
- Do state that saves and requests belong to this browser’s demo.

### Don't:
- Don’t use badges for categories or status; badges are for counts.
- Don’t turn directory collections into grids of decorative cards.
- Don’t imply that demo messages, requests or documents reach real partners.
- Don’t replace canonical scope matching with literal package-label matching.
