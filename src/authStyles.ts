// Auth-only composition, using the existing DiscoverKeys palette and spacing.
// No shared theme or workspace selectors are changed.
export const authStyles = String.raw`
.signup-page {
  width: 100%; height: 100%; min-height: 0; flex: 1; overflow: auto;
  position: relative; isolation: isolate; color: var(--color-text-primary);
  background: linear-gradient(145deg,
    color-mix(in srgb, var(--color-accent) 6%, var(--color-background-surface)),
    color-mix(in srgb, var(--color-accent) 13%, var(--color-background-surface)) 45%,
    color-mix(in srgb, var(--color-accent) 21%, var(--color-background-surface)));
}
.signup-page *, .signup-page *::before, .signup-page *::after { box-sizing: border-box; }
.signup-page .signup-stage {
  --auth-top-gap: clamp(var(--spacing-6), 6svh, 3.5rem);
  --auth-bottom-gap: var(--spacing-6);
  --auth-edge: clamp(var(--spacing-4), 4vw, 3.5rem);
  position: relative; height: 100%; min-height: min-content; display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(var(--auth-top-gap), 1fr) auto minmax(var(--auth-bottom-gap), 1fr);
  padding-inline: var(--spacing-5);
}
.signup-page .signup-backdrop {
  position: absolute; inset: 0; overflow: hidden; pointer-events: none; user-select: none;
  color: color-mix(in srgb, var(--color-accent) 52%, transparent);
  background: radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--color-background-surface) 70%, transparent), transparent 48%);
}
.signup-page .signup-backdrop::before, .signup-page .signup-backdrop::after {
  content: ''; position: absolute; border-radius: 50%;
  background: radial-gradient(circle at 65% 65%,
    color-mix(in srgb, var(--color-accent) 12%, var(--color-background-surface)),
    color-mix(in srgb, var(--color-accent) 30%, var(--color-background-surface)) 54%,
    color-mix(in srgb, var(--color-accent) 48%, var(--color-background-surface)));
}
.signup-page .signup-backdrop::before {
  width: max(68vw, 46.25rem); height: max(68vw, 46.25rem); left: -27vw; top: -28vw;
}
.signup-page .signup-backdrop::after {
  width: max(60vw, 40rem); height: max(60vw, 40rem); right: -22vw; bottom: -26vw;
  background: radial-gradient(circle at 32% 32%,
    color-mix(in srgb, var(--color-accent) 12%, var(--color-background-surface)),
    color-mix(in srgb, var(--color-accent) 26%, var(--color-background-surface)) 56%,
    color-mix(in srgb, var(--color-accent) 40%, var(--color-background-surface)));
}
.signup-page .signup-network {
  position: absolute; z-index: 1; width: min(73.75rem, 100%); height: auto;
  left: 50%; top: 50%; transform: translate(-50%, -50%); overflow: visible;
}
.signup-page .signup-orbits { opacity: .55; }
.signup-page .signup-flow { stroke-dasharray: 6 10; animation: auth-dash 18s linear infinite; }
.signup-page .signup-flow--reverse { animation-direction: reverse; }
.signup-page .signup-node { transform-box: fill-box; transform-origin: center; animation: auth-pulse 4.2s ease-in-out infinite; }
.signup-page .signup-node:nth-child(even) { animation-delay: -1.9s; }
.signup-page .signup-emblem {
  position: absolute; z-index: 2; top: 50%; transform: translateY(-50%);
  width: 6.75rem; align-items: center; gap: var(--spacing-4); color: var(--color-text-accent);
}
.signup-page .signup-emblem--student { left: max(calc((100% - 73.75rem) / 2 + 5.9rem), 8%); }
.signup-page .signup-emblem--company { right: max(calc((100% - 73.75rem) / 2 + 5.9rem), 8%); }
.signup-page .signup-emblem__core {
  width: 6.75rem; height: 6.75rem; position: relative; display: grid; place-items: center;
  border: .09375rem solid color-mix(in srgb, var(--color-accent) 32%, transparent);
  border-radius: var(--radius-full); animation: auth-float 6s ease-in-out infinite;
}
.signup-page .signup-emblem--company .signup-emblem__core { animation-delay: -3s; }
.signup-page .signup-emblem__core::before, .signup-page .signup-emblem__core::after {
  content: ''; position: absolute; border-radius: inherit;
}
.signup-page .signup-emblem__core::before {
  inset: var(--spacing-3);
  background: linear-gradient(145deg,
    color-mix(in srgb, var(--color-background-surface) 74%, transparent),
    color-mix(in srgb, var(--color-accent) 9%, var(--color-background-surface)));
  box-shadow: 0 1.25rem 2.75rem color-mix(in srgb, var(--color-accent) 12%, transparent);
}
.signup-page .signup-emblem__core::after {
  inset: calc(-1 * var(--spacing-2) - .125rem);
  border: .0625rem dashed color-mix(in srgb, var(--color-accent) 32%, transparent);
}
.signup-page .signup-emblem__core > svg { position: relative; width: 2.625rem; height: 2.625rem; stroke-width: 1.6; }
.signup-page .signup-mini-nodes { width: 3.125rem; height: .75rem; }
.signup-page .signup-navigation {
  position: absolute; top: var(--auth-top-gap); left: 0; right: 0;
  padding-inline: var(--auth-edge); z-index: 4; pointer-events: none;
}
.signup-page .signup-navigation > * { pointer-events: auto; }
.signup-page .signup-back {
  display: inline-flex; align-items: center; gap: var(--spacing-2);
  min-height: 2.625rem; font-size: .875rem; font-weight: 600;
  color: var(--color-text-accent); text-decoration: none;
}
.signup-page .signup-back > svg, .signup-page .signup-demo svg { width: 1.125rem; height: 1.125rem; }
.signup-page .signup-demo {
  min-height: 2.625rem; padding: var(--spacing-2) var(--spacing-4);
  border-radius: var(--radius-full); color: var(--color-text-accent);
  border: .0625rem solid color-mix(in srgb, var(--color-background-surface) 60%, transparent);
  background: color-mix(in srgb, var(--color-background-surface) 52%, transparent);
  font-size: .875rem; font-weight: 600; white-space: nowrap;
}
.signup-page .signup-form-panel {
  grid-row: 2; justify-self: center; position: relative; z-index: 3;
  width: min(35rem, 100%); min-width: 0; padding: var(--spacing-6) calc(var(--spacing-8) + .125rem) var(--spacing-6);
  background: var(--color-background-surface); border: .0625rem solid var(--color-background-surface);
  border-radius: calc(var(--radius-container) + .625rem);
  box-shadow: 0 1.375rem 4.375rem color-mix(in srgb, var(--color-accent) 14%, transparent),
    0 .25rem .875rem color-mix(in srgb, var(--color-accent) 6%, transparent);
}
.signup-page .signup-logo { display: block; width: 13.25rem; max-width: 80%; height: auto; margin: 0 auto calc(var(--spacing-5) + .125rem); }
.signup-page .signup-heading { margin-bottom: calc(var(--spacing-5) + .125rem); }
.signup-page .signup-heading h1 { margin: 0 0 var(--spacing-1); font-size: 2.25rem; line-height: 1.08; letter-spacing: -.0417em; font-weight: 770; }
.signup-page .signup-heading p { margin: 0; font-size: .875rem; line-height: 1.55; color: var(--color-text-secondary); }
.signup-page .signup-form { display: grid; gap: calc(var(--spacing-3) + .125rem); }
.signup-page .signup-field { min-width: 0; gap: calc(var(--spacing-1) + .125rem); }
.signup-page .signup-field > label, .signup-page legend { font-size: .8125rem; line-height: 1.35; font-weight: 650; }
.signup-page .signup-field > label { flex: 1; }
.signup-page .signup-optional { color: var(--color-text-secondary); font-size: .6875rem; font-weight: 500; white-space: nowrap; }
.signup-page .signup-field input {
  width: 100%; min-width: 0; height: 2.8125rem;
  border: .0625rem solid color-mix(in srgb, var(--color-accent) 20%, var(--color-background-surface));
  border-radius: var(--radius-element); padding: 0 var(--spacing-3);
  background: var(--color-background-surface); color: var(--color-text-primary);
  font: inherit; font-size: .875rem; transition: border-color .16s, box-shadow .16s;
}
.signup-page .signup-field input::placeholder { color: color-mix(in srgb, var(--color-text-secondary) 70%, var(--color-background-surface)); }
.signup-page .signup-field input:hover { border-color: color-mix(in srgb, var(--color-accent) 45%, var(--color-background-surface)); }
.signup-page .signup-field input:focus { border-color: var(--color-accent); box-shadow: 0 0 0 .1875rem color-mix(in srgb, var(--color-accent) 14%, transparent); outline: none; }
.signup-page .signup-password__control { position: relative; }
.signup-page .signup-password__control input { padding-right: var(--spacing-10); }
.signup-page .signup-password__control button {
  position: absolute; top: .25rem; right: .25rem; width: 2.25rem; height: 2.25rem;
  min-width: 0; min-height: 0; padding: 0; color: var(--color-text-secondary); border-radius: var(--radius-inner);
}
.signup-page .signup-password__control button svg { width: 1.1875rem; height: 1.1875rem; }
.signup-page .signup-password__control input::-ms-reveal { display: none; }
.signup-page .signup-names, .signup-page .signup-credentials, .signup-page .signup-roles {
  display: grid; gap: calc(var(--spacing-2) + .125rem); align-items: stretch; min-width: 0;
}
.signup-page .signup-names { grid-template-columns: minmax(0, 1.08fr) minmax(0, 1.08fr) minmax(0, .84fr); }
.signup-page .signup-credentials, .signup-page .signup-roles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.signup-page fieldset { margin: 0; padding: 0; min-width: 0; border: 0; }
.signup-page legend { padding: 0; margin-bottom: var(--spacing-2); }
.signup-page .signup-roles label {
  position: relative; display: flex; align-items: center; gap: calc(var(--spacing-2) + .125rem);
  padding: calc(var(--spacing-2) + .125rem) var(--spacing-3); min-height: 3rem;
  border: .0625rem solid color-mix(in srgb, var(--color-accent) 20%, var(--color-background-surface));
  border-radius: var(--radius-element); font-size: .8125rem; font-weight: 650; cursor: pointer;
}
.signup-page .signup-roles input { position: absolute; opacity: 0; width: 1rem; height: 1rem; }
.signup-page .signup-roles label > svg { flex: none; width: 1.375rem; height: 1.375rem; }
.signup-page .signup-roles label > .signup-role-check {
  margin-left: auto; width: 1rem; height: 1rem; border-radius: var(--radius-full);
  border: .09375rem solid color-mix(in srgb, var(--color-accent) 35%, var(--color-background-surface));
  stroke: transparent; padding: .0625rem;
}
.signup-page .signup-roles label:has(:checked) { color: var(--color-text-accent); border-color: var(--color-accent); background: var(--discoverkeys-teal-wash); }
.signup-page .signup-roles label:has(:checked) .signup-role-check { background: var(--color-accent); border-color: var(--color-accent); stroke: var(--color-on-accent); }
.signup-page .signup-roles label:has(:focus-visible) { outline: .1875rem solid var(--focus-outline-color); outline-offset: .125rem; }
.signup-page .signup-options { font-size: .8125rem; }
.signup-page .signup-remember { display: inline-flex; align-items: center; gap: var(--spacing-2); color: var(--color-text-secondary); cursor: pointer; }
.signup-page .signup-remember input { width: .9375rem; height: .9375rem; margin: 0; accent-color: var(--color-accent); }
.signup-page .signup-text-button { padding: 0; min-height: 1.75rem; color: var(--color-text-accent); font-size: .8125rem; font-weight: 680; }
.signup-page .signup-submit { width: 100%; min-height: 2.875rem; border-radius: var(--radius-element); font-size: .9375rem; font-weight: 700; }
.signup-page .signup-submit svg { width: 1.1875rem; height: 1.1875rem; }
.signup-page .signup-alternatives { margin: calc(var(--spacing-4) + .0625rem) 0 0; text-align: center; font-size: .8125rem; color: var(--color-text-secondary); line-height: 1.5; }
.signup-page .signup-alternatives a { color: var(--color-text-accent); font-weight: 680; text-decoration: none; }
.signup-page :is(.signup-alternatives a, .signup-back, .signup-text-button):hover { text-decoration: underline; text-underline-offset: .1875rem; }
.signup-page .signup-prototype {
  display: flex; align-items: center; justify-content: center; gap: var(--spacing-2);
  margin: calc(var(--spacing-4) + .125rem) 0 0; padding-top: calc(var(--spacing-3) + .125rem);
  border-top: .0625rem solid color-mix(in srgb, var(--color-accent) 9%, var(--color-background-surface));
  color: var(--color-text-secondary); text-align: center; font-size: .6875rem; line-height: 1.45;
}
.signup-page .signup-prototype > svg { flex: none; width: .9375rem; height: .9375rem; }
.signup-page :is(.signup-error, .signup-helper) { margin: 0; padding: var(--spacing-3); border-radius: var(--radius-element); font-size: .8125rem; line-height: 1.5; }
.signup-page .signup-error { color: var(--color-text-red); background: color-mix(in srgb, var(--color-text-red) 7%, var(--color-background-surface)); }
.signup-page .signup-helper { color: var(--color-text-accent); background: var(--discoverkeys-teal-wash); }
.signup-page :is(a, button, input):focus-visible { outline: .1875rem solid var(--focus-outline-color); outline-offset: .1875rem; }
@keyframes auth-dash { to { stroke-dashoffset: -180; } }
@keyframes auth-pulse { 0%,100% { opacity: .38; transform: scale(.72); } 50% { opacity: 1; transform: scale(1.08); } }
@keyframes auth-float { 0%,100% { transform: translateY(-.3125rem); } 50% { transform: translateY(.4375rem); } }
@media (max-width: 68.75rem) {
  .signup-page .signup-emblem--student { left: 4%; }
  .signup-page .signup-emblem--company { right: 4%; }
}
@media (max-width: 61.25rem) {
  .signup-page .signup-stage { --auth-nav-top: var(--spacing-4); --auth-top-gap: calc(var(--auth-nav-top) + 2.625rem + var(--spacing-4)); padding-inline: var(--spacing-4); }
  .signup-page .signup-navigation { top: var(--auth-nav-top); }
  .signup-page :is(.signup-network, .signup-emblem) { display: none; visibility: hidden; }
}
@media (min-width: 61.3125rem) and (max-height: 53.125rem) {
  .signup-page .signup-stage { --auth-top-gap: clamp(var(--spacing-4), 4svh, 1.875rem); }
}
@media (min-width: 35.0625rem) and (max-height: 53.125rem) {
  .signup-page .signup-form-panel { padding: calc(var(--spacing-5) + .125rem) calc(var(--spacing-8) - .125rem) var(--spacing-5); }
  .signup-page .signup-logo { width: 11.875rem; margin-bottom: var(--spacing-4); }
  .signup-page .signup-heading { margin-bottom: var(--spacing-4); }
  .signup-page .signup-heading h1 { font-size: 2rem; }
  .signup-page .signup-form { gap: calc(var(--spacing-3) - .0625rem); }
  .signup-page .signup-field { gap: calc(var(--spacing-1) + .0625rem); }
  .signup-page .signup-field input { height: 2.625rem; }
  .signup-page .signup-roles label { min-height: 2.75rem; padding: var(--spacing-2) calc(var(--spacing-2) + .125rem); }
  .signup-page .signup-password__control button { top: .1875rem; }
  .signup-page .signup-submit { min-height: 2.75rem; }
  .signup-page .signup-alternatives { margin-top: calc(var(--spacing-3) + .0625rem); }
  .signup-page .signup-prototype { margin-top: calc(var(--spacing-3) + .0625rem); padding-top: calc(var(--spacing-2) + .125rem); }
}
@media (min-width: 35.0625rem) and (max-height: 43.75rem) {
  .signup-page .signup-stage { --auth-top-gap: var(--spacing-4); --auth-bottom-gap: var(--spacing-4); }
  .signup-page .signup-form-panel { padding: calc(var(--spacing-4) + .125rem) var(--spacing-7, 1.75rem) var(--spacing-4); }
  .signup-page .signup-logo { width: 11rem; margin-bottom: var(--spacing-3); }
  .signup-page .signup-heading { margin-bottom: calc(var(--spacing-3) + .0625rem); }
  .signup-page .signup-heading h1 { font-size: 1.8125rem; }
  .signup-page .signup-form { gap: calc(var(--spacing-2) + .0625rem); }
  .signup-page .signup-field { gap: var(--spacing-1); }
  .signup-page .signup-field input { height: 2.5rem; }
  .signup-page .signup-roles label, .signup-page .signup-submit { min-height: 2.625rem; }
  .signup-page .signup-password__control button { top: .125rem; }
  .signup-page .signup-alternatives { margin-top: calc(var(--spacing-2) + .125rem); }
  .signup-page .signup-prototype { margin-top: calc(var(--spacing-2) + .125rem); padding-top: var(--spacing-2); }
  /* Below this width the nav is above the card, including at browser zoom. */
  @media (max-width: 61.25rem) { .signup-page .signup-stage { --auth-top-gap: calc(var(--auth-nav-top) + 2.625rem + var(--spacing-4)); } }
}
@media (max-width: 35rem) {
  .signup-page .signup-stage { --auth-nav-top: var(--spacing-3); --auth-top-gap: calc(var(--auth-nav-top) + 2.625rem + var(--spacing-2)); --auth-bottom-gap: var(--spacing-5); --auth-edge: var(--spacing-3); padding-inline: var(--spacing-3); }
  .signup-page .signup-navigation { gap: var(--spacing-2); }
  .signup-page .signup-back, .signup-page .signup-demo { font-size: .75rem; gap: var(--spacing-1); }
  .signup-page .signup-back > svg, .signup-page .signup-demo svg { width: 1rem; height: 1rem; }
  .signup-page .signup-demo { padding: var(--spacing-2) calc(var(--spacing-2) + .125rem); }
  .signup-page .signup-form-panel { padding: calc(var(--spacing-5) + .125rem) calc(var(--spacing-4) + .125rem) var(--spacing-5); border-radius: calc(var(--radius-container) + .375rem); }
  .signup-page .signup-logo { width: 11.5625rem; margin-bottom: calc(var(--spacing-4) + .125rem); }
  .signup-page .signup-heading { margin-bottom: calc(var(--spacing-4) + .125rem); }
  .signup-page .signup-heading h1 { font-size: 1.875rem; }
  .signup-page .signup-form { gap: var(--spacing-3); }
  .signup-page .signup-roles label { font-size: .75rem; padding: var(--spacing-2); gap: calc(var(--spacing-1) + .125rem); }
  .signup-page .signup-roles label > svg { width: 1.1875rem; height: 1.1875rem; }
  .signup-page .signup-roles label > .signup-role-check { width: .875rem; height: .875rem; }
  .signup-page .signup-names { gap: calc(var(--spacing-1) + .1875rem); }
  .signup-page .signup-names input { padding-inline: var(--spacing-2); }
  .signup-page .signup-field > label { font-size: .75rem; }
}
@media (max-width: 22.5rem) {
  .signup-page .signup-names { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .signup-page .signup-names > :first-child { grid-column: 1 / -1; }
  .signup-page .signup-credentials, .signup-page .signup-roles { grid-template-columns: minmax(0, 1fr); }
  .signup-page .signup-heading h1 { font-size: 1.75rem; }
}
@media (prefers-reduced-motion: reduce) {
  .signup-page *, .signup-page *::before, .signup-page *::after { animation: none !important; transition: none !important; }
}
`;
