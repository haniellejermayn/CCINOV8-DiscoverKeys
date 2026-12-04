/**
 * Progressive collapse for a horizontal tab row, based on its real width:
 * 1. full labels, 2. short labels, 3. unselected tabs become icon + count
 * (the selected tab keeps a label), 4. the row scrolls horizontally.
 * Each tab keeps its accessible name (aria-label) and tooltip (title).
 * Mark label spans with `data-tab-label` and optional short spans with `data-tab-short`.
 */
export function fitTabs(container: HTMLElement) {
  const tabs = Array.from(
    container.querySelectorAll<HTMLElement>('[role="tab"]'),
  );
  const show = (tab: HTMLElement, mode: "full" | "short" | "icon") => {
    const label = tab.querySelector<HTMLElement>("[data-tab-label]");
    const short = tab.querySelector<HTMLElement>("[data-tab-short]");
    if (label) label.style.display = mode === "full" || (mode === "short" && !short) ? "" : "none";
    if (short) short.style.display = mode === "short" ? "" : "none";
    tab.dataset.fit = mode;
  };
  const fits = () => container.scrollWidth <= container.clientWidth + 1;
  tabs.forEach((tab) => show(tab, "full"));
  if (!fits()) tabs.forEach((tab) => show(tab, "short"));
  for (const tab of [...tabs].reverse()) {
    if (fits()) break;
    if (tab.getAttribute("aria-selected") !== "true") show(tab, "icon");
  }
  const active = tabs.find((tab) => tab.getAttribute("aria-selected") === "true");
  if (active) {
    const start =
      active.getBoundingClientRect().left -
      container.getBoundingClientRect().left +
      container.scrollLeft;
    if (start < container.scrollLeft) container.scrollLeft = start;
    else if (start + active.offsetWidth > container.scrollLeft + container.clientWidth)
      container.scrollLeft = start + active.offsetWidth - container.clientWidth;
  }
}
