// Shared Discover page shell used by Partners and Opportunities: the sticky
// toolbar (search, Feed/Compact, Sort, Filter, Saved, optional action), the
// three-column Feed layout (Saved | results | More to discover), Compact
// grid, empty state and all the measuring that keeps them fitted.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Text } from "@astryxdesign/core/Text";
import { Stack } from "@astryxdesign/core/Stack";
import {
  ArrowUpDown,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  Megaphone,
  Rows2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cardsThatFit, type DiscoverView } from "./discoverLogic";
import "./partnersDiscovery.css";

type Popover = "filter" | "sort" | null;
type RailMode = "wide" | "medium" | "none";

const NARROW_TOOLBAR = 790;
/** Extra toolbar width an action button needs before the toolbar wraps. */
const ACTION_ROOM = 175;
const RAIL_WIDE = 1000;
const RAIL_MEDIUM = 760;
const FEED_MAX = 500;
const FEED_MIN = 390;
const NEXT_CARD_PEEK = 88;
const VIEW_MORE_RESERVE = 44;

/** A stable portal target keeps the controls (including open filter pages)
 * mounted while their DOM moves between the page and the header. */
function ToolbarPlacement({
  enabled,
  integrated,
  children,
}: {
  enabled: boolean;
  integrated: boolean;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLElement>(null);
  const [host] = useState(() => {
    if (!enabled) return null;
    const element = document.createElement("section");
    element.className = "pd pd-partners-v15 pd-toolbar-host";
    return element;
  });
  useLayoutEffect(() => {
    if (!host) return;
    const slot = document.getElementById("partners-header-controls");
    const destination = integrated ? slot : anchor.current;
    if (!destination) return;
    const focused = host.contains(document.activeElement)
      ? (document.activeElement as HTMLElement)
      : null;
    if (host.parentElement !== destination) destination.appendChild(host);
    host.dataset.integrated = String(integrated);
    if (slot) slot.dataset.integrated = String(integrated);
    focused?.focus({ preventScroll: true });
  }, [host, integrated, anchor]);
  useLayoutEffect(
    () => () => {
      host?.remove();
      const slot = document.getElementById("partners-header-controls");
      if (slot) delete slot.dataset.integrated;
    },
    [host],
  );
  return host ? (
    <Stack ref={anchor} gap={0}>{createPortal(children, host)}</Stack>
  ) : children;
}

function readView(key: string): DiscoverView {
  try {
    return localStorage.getItem(key) === "compact" ? "compact" : "feed";
  } catch {
    return "feed";
  }
}

function scrollParent(node: HTMLElement | null): HTMLElement | null {
  for (let el = node?.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (/(auto|scroll|overlay)/.test(overflowY)) return el;
  }
  return null;
}

export type DiscoverMode = ReturnType<typeof useDiscoverMode>;

/**
 * Feed/Compact choice (remembered per tab) and the Saved collection toggle.
 * Saved always opens in Compact; leaving it restores the discovery view.
 */
export function useDiscoverMode(storageKey: string) {
  const [view, setView] = useState<DiscoverView>(() => readView(storageKey));
  const [savedOnly, setSavedOnlyState] = useState(false);
  const discoveryView = useRef<DiscoverView>(view);

  function changeView(next: DiscoverView) {
    setView(next);
    if (!savedOnly) {
      discoveryView.current = next;
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // The choice still applies for this visit.
      }
    }
  }

  function setSavedOnly(on: boolean) {
    if (on === savedOnly) return;
    if (on) {
      discoveryView.current = view;
      setView("compact");
    } else setView(discoveryView.current);
    setSavedOnlyState(on);
  }

  return { view, savedOnly, changeView, setSavedOnly };
}

export function DiscoverLayout({
  appearance = "default",
  label,
  mode,
  toolbarLabel,
  search,
  sort,
  filter,
  saved,
  action,
  heading,
  countText,
  results,
  resultsLabel,
  empty,
  hasFeedMedia,
  savedRail,
  moreRail,
  children,
}: {
  /** Partners opts into V15; Opportunities retains the existing layout. */
  appearance?: "default" | "partners-v15";
  /** Accessible name of the whole section, e.g. "Partners". */
  label: string;
  mode: DiscoverMode;
  toolbarLabel: string;
  search: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    label: string;
  };
  sort: {
    options: readonly string[];
    value: string;
    onChange: (value: string) => void;
  };
  filter: {
    count: number;
    render: (panel: { id: string; close: () => void }) => ReactNode;
  };
  saved: { label: string; count: number };
  /** Optional primary toolbar action, e.g. "Post opportunity". */
  action?: { label: string; icon: ReactNode; onClick: () => void };
  heading: string;
  countText: string;
  results: ReactNode[];
  resultsLabel: string;
  empty: {
    title: string;
    text: string;
    actionLabel: string;
    onAction: () => void;
  };
  hasFeedMedia: boolean;
  savedRail: {
    title: string;
    cards: ReactNode[];
    emptyTitle: string;
    emptyText: string;
  };
  moreRail: {
    title: string;
    icon?: ReactNode;
    /** Side-column cards (Feed). */
    cards: ReactNode[];
    /** Wide cards for the strip above Compact results. */
    wideCards: ReactNode[];
  };
  /** Overlays that need the Discover styles, e.g. a details dialog. */
  children?: ReactNode;
}) {
  const partnersV15 = appearance === "partners-v15";
  const { view, savedOnly } = mode;
  const [popover, setPopover] = useState<Popover>(null);
  const [narrow, setNarrow] = useState(false);
  const [railMode, setRailMode] = useState<RailMode>("none");
  const [stuck, setStuck] = useState(false);
  const [integrated, setIntegrated] = useState(false);
  const normalToolbarHeight = useRef(0);
  const [savedCap, setSavedCap] = useState(3);
  const [moreCap, setMoreCap] = useState(3);

  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const sortButton = useRef<HTMLButtonElement>(null);
  const savedRailRef = useRef<HTMLElement>(null);
  const moreRailRef = useRef<HTMLElement>(null);

  const showRails = view === "feed" && !savedOnly;
  const showSavedRail = showRails && railMode === "wide";
  const showMoreRail =
    showRails && railMode !== "none" && moreRail.cards.length > 0;
  const showMoreTop = view === "compact" && moreRail.wideCards.length > 0;
  const anyMedia = view === "feed" && hasFeedMedia;
  const moreIcon = moreRail.icon ?? <Megaphone size={16} aria-hidden="true" />;

  /** Keep the results directly under the toolbar when it is pinned. */
  function keepResultsUnderToolbar() {
    requestAnimationFrame(() => {
      if (!stuck || !layout.current || !sticky.current) return;
      const target =
        root.current?.querySelector<HTMLElement>(".pd-sponsored-top") ??
        layout.current;
      const scroller = scrollParent(root.current);
      const offset =
        target.getBoundingClientRect().top -
        (partnersV15
          ? (scroller?.getBoundingClientRect().top ?? 0)
          : sticky.current.getBoundingClientRect().bottom) -
        16;
      if (scroller) scroller.scrollBy({ top: offset });
      else window.scrollBy({ top: offset });
    });
  }

  function showSaved(on: boolean) {
    if (on === savedOnly) return;
    mode.setSavedOnly(on);
    setPopover(null);
    keepResultsUnderToolbar();
  }

  // -------------------------------------------------------------------------
  // Measurement: toolbar wrapping, rail layout, sticky state, feed fit, and
  // how many whole cards each side column can hold.
  // -------------------------------------------------------------------------
  // Read through a ref so listeners always see the latest state.
  const measureRef = useRef<() => void>(() => undefined);
  measureRef.current = () => {
    const rootEl = root.current;
    const stickyEl = sticky.current;
    const toolbarEl = toolbar.current;
    const layoutEl = layout.current;
    if (!rootEl || !stickyEl || !toolbarEl || !layoutEl) return;
    const scroller = scrollParent(rootEl);
    const viewTop = scroller
      ? Math.max(0, scroller.getBoundingClientRect().top)
      : 0;
    const viewBottom = scroller
      ? Math.min(innerHeight, scroller.getBoundingClientRect().bottom)
      : innerHeight;
    const viewHeight = viewBottom - viewTop;
    const isSticky = getComputedStyle(stickyEl).position === "sticky";
    const stickyHeight = stickyEl.getBoundingClientRect().height;
    if (partnersV15) {
      const slot = document.getElementById("partners-header-controls");
      const header = slot?.closest<HTMLElement>(".dk-partners-header");
      const brand = header?.querySelector<HTMLElement>(".dk-partners-brand a");
      if (!integrated) normalToolbarHeight.current = stickyHeight;
      const headerStyle = header && getComputedStyle(header);
      const occupied = header
        ? [...header.children]
            .filter(
              (child) =>
                child !== slot &&
                !child.classList.contains("dk-partners-brand"),
            )
            .reduce(
              (sum, child) => sum + child.getBoundingClientRect().width,
              0,
            )
        : 0;
      const available =
        header && headerStyle
          ? header.clientWidth -
            parseFloat(headerStyle.paddingLeft) -
            parseFloat(headerStyle.paddingRight) -
            (brand?.getBoundingClientRect().width ?? 220) -
            occupied -
            80
          : 0;
      // Wait until the original row is fully off screen. Its retained flow
      // height is also off screen, preventing both blank space and jumps.
      const shouldIntegrate =
        available >= 420 &&
        innerWidth > 570 &&
        stickyEl.getBoundingClientRect().bottom <= viewTop + 0.5;
      stickyEl.style.minBlockSize = shouldIntegrate
        ? `${normalToolbarHeight.current}px`
        : "";
      setIntegrated(shouldIntegrate);
    }

    setNarrow(
      toolbarEl.clientWidth < NARROW_TOOLBAR + (action ? ACTION_ROOM : 0),
    );
    // Measure the available region, not the capped group itself. Otherwise
    // switching columns feeds back into the breakpoint calculation.
    const width = partnersV15 ? rootEl.clientWidth : layoutEl.clientWidth;
    setRailMode(
      width >= RAIL_WIDE ? "wide" : width >= RAIL_MEDIUM ? "medium" : "none",
    );
    setStuck(
      partnersV15
        ? integrated
        : isSticky && stickyEl.getBoundingClientRect().top <= viewTop + 0.5,
    );

    const railTop = !partnersV15 && isSticky ? stickyHeight + 12 : 12;
    rootEl.style.setProperty("--pd-rail-top", `${railTop}px`);
    rootEl.style.setProperty(
      "--pd-sticky-span",
      `${scroller ? scroller.clientWidth : document.documentElement.clientWidth}px`,
    );

    // Feed: a narrow reading column that leaves room for the next card.
    const room =
      viewHeight - (!partnersV15 && isSticky ? stickyHeight : 0) - 28;
    const limitFeed = partnersV15 ? innerWidth > 570 : isSticky;
    const feedMax = partnersV15 ? 580 : FEED_MAX;
    const feedMin = partnersV15 ? 460 : FEED_MIN;
    const feedWidth =
      limitFeed && anyMedia
        ? Math.max(
            feedMin,
            Math.min(
              feedMax,
              Math.floor(
                ((room - NEXT_CARD_PEEK - 230) * 16) / 9 +
                  (partnersV15 ? 48 : 36),
              ),
            ),
          )
        : feedMax;
    rootEl.style.setProperty("--pd-feed-col", `${feedWidth}px`);
    resultsRef.current
      ?.querySelectorAll<HTMLElement>(".pd-feedcard")
      .forEach((card) => {
        const media = card.querySelector<HTMLElement>(".pd-feedcard__media");
        if (!media) return;
        const rest =
          card.getBoundingClientRect().height -
          media.getBoundingClientRect().height;
        const fit = limitFeed
          ? `${Math.max(110, Math.floor(room - NEXT_CARD_PEEK - rest))}px`
          : "none";
        if (media.style.getPropertyValue("--pd-media-fit") !== fit)
          media.style.setProperty("--pd-media-fit", fit);
      });

    // Partners V15 uses 2:1 cards; the other discovery tab stays at 16:9.
    const capacity = (rail: HTMLElement | null, reserve: number) => {
      if (!rail || !rail.getClientRects().length) return 0;
      const cards = rail.querySelector<HTMLElement>(".pd-rail-cards");
      const railHeading = rail.querySelector<HTMLElement>(".pd-railheading");
      if (!cards || !railHeading || !cards.clientWidth) return 0;
      const gap = parseFloat(getComputedStyle(cards).rowGap) || 0;
      const headingHeight =
        railHeading.getBoundingClientRect().height +
        (parseFloat(getComputedStyle(railHeading).marginBottom) || 0);
      const available = viewHeight - railTop - 16 - headingHeight - reserve;
      const cardHeight = partnersV15
        ? cards.clientWidth / 2
        : (cards.clientWidth * 9) / 16;
      return cardsThatFit(available, cardHeight, gap);
    };
    let fit = capacity(savedRailRef.current, 0);
    if (savedRail.cards.length > fit)
      fit = capacity(savedRailRef.current, VIEW_MORE_RESERVE);
    setSavedCap(fit);
    setMoreCap(capacity(moreRailRef.current, 0));

    positionPopover();
  };

  function positionPopover() {
    const panel = toolbar.current?.querySelector<HTMLElement>(".pd-popover");
    const trigger =
      popover === "filter" ? filterButton.current : sortButton.current;
    if (!panel || !trigger || !toolbar.current) return;
    const bar = toolbar.current.getBoundingClientRect();
    const button = trigger.getBoundingClientRect();
    const width = Math.min(popover === "filter" ? 354 : 238, bar.width - 12);
    panel.style.width = `${width}px`;
    panel.style.left = `${Math.max(6, Math.min(bar.width - width - 6, button.right - bar.left - width))}px`;
    const scroller = scrollParent(root.current);
    const bottom = scroller
      ? Math.min(innerHeight, scroller.getBoundingClientRect().bottom)
      : innerHeight;
    const top = scroller
      ? Math.max(0, scroller.getBoundingClientRect().top)
      : 0;
    const below = bottom - bar.bottom - 10;
    const above = bar.top - top - 10;
    const up = below < 160 && above > below;
    panel.style.top = up ? "auto" : "calc(100% + 7px)";
    panel.style.bottom = up ? "calc(100% + 7px)" : "auto";
    panel.style.maxHeight = `${Math.max(90, Math.min(440, up ? above : below))}px`;
  }

  const frame = useRef(0);
  const queueMeasure = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => measureRef.current());
  }, []);

  useLayoutEffect(() => {
    measureRef.current();
  });

  useEffect(() => {
    const scroller = scrollParent(root.current) ?? window;
    const observer =
      "ResizeObserver" in window ? new ResizeObserver(queueMeasure) : null;
    [root, toolbar, sticky, layout, resultsRef].forEach(
      (ref) => ref.current && observer?.observe(ref.current),
    );
    const header = partnersV15
      ? document.querySelector(".dk-partners-header")
      : null;
    if (header) observer?.observe(header);
    addEventListener("resize", queueMeasure);
    scroller.addEventListener("scroll", queueMeasure, { passive: true });
    return () => {
      observer?.disconnect();
      removeEventListener("resize", queueMeasure);
      scroller.removeEventListener("scroll", queueMeasure);
      cancelAnimationFrame(frame.current);
    };
  }, [queueMeasure]);

  // Popover dismissal: outside pointer, Escape.
  useEffect(() => {
    if (!popover) return;
    const trigger =
      popover === "filter" ? filterButton.current : sortButton.current;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const panel = toolbar.current?.querySelector(".pd-popover");
      if (panel?.contains(target) || trigger?.contains(target)) return;
      setPopover(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPopover(null);
      trigger?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [popover]);

  const shownSaved = savedRail.cards.slice(0, savedCap);
  const moreSaved = savedRail.cards.length - shownSaved.length;

  return (
    <section
      ref={root}
      className={`pd${partnersV15 ? " pd-partners-v15" : ""}`}
      aria-label={label}
      style={
        {
          "--pd-feed-col": `${partnersV15 ? 580 : FEED_MAX}px`,
        } as CSSProperties
      }
    >
      <div ref={sticky} className={`pd-sticky${stuck ? " is-stuck" : ""}`}>
        <ToolbarPlacement
          enabled={partnersV15}
          integrated={integrated}
        >
          <div
            ref={toolbar}
            className={[
              "pd-toolbar",
              action && "pd-toolbar--action",
              narrow && "pd-toolbar--narrow",
            ]
              .filter(Boolean)
              .join(" ")}
            role="search"
            aria-label={toolbarLabel}
          >
            <label className="pd-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={search.value}
                onChange={(event) => search.onChange(event.target.value)}
                placeholder={search.placeholder}
                aria-label={search.label}
              />
              {search.value && (
                <button
                  type="button"
                  className="pd-search__clear"
                  aria-label="Clear search"
                  onClick={() => search.onChange("")}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </label>
            <div className="pd-controls">
              <div
                className="pd-viewtoggle"
                role="group"
                aria-label="Display mode"
              >
                <button
                  type="button"
                  aria-pressed={view === "feed"}
                  className={view === "feed" ? "is-active" : ""}
                  onClick={() => mode.changeView("feed")}
                  title="Feed view"
                  aria-label="Feed"
                >
                  <Rows2 size={17} aria-hidden="true" />
                  <span className="pd-viewlabel">Feed</span>
                </button>
                <button
                  type="button"
                  aria-pressed={view === "compact"}
                  className={view === "compact" ? "is-active" : ""}
                  onClick={() => mode.changeView("compact")}
                  title="Compact view"
                  aria-label="Compact"
                >
                  <LayoutGrid size={17} aria-hidden="true" />
                  <span className="pd-viewlabel">Compact</span>
                </button>
              </div>
              <button
                ref={sortButton}
                type="button"
                className="pd-btn pd-trigger"
                aria-expanded={popover === "sort"}
                aria-controls="pd-sort-panel"
                aria-label={`Sort: ${sort.value}`}
                title={`Sorted by ${sort.value}`}
                onClick={() => setPopover(popover === "sort" ? null : "sort")}
              >
                <ArrowUpDown size={17} aria-hidden="true" />
                <Text as="span" type="inherit" className="pd-trigger-label">
                  Sort
                </Text>
                <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
              </button>
              <button
                ref={filterButton}
                type="button"
                className={`pd-btn pd-trigger${filter.count ? " is-active" : ""}`}
                aria-expanded={popover === "filter"}
                aria-controls="pd-filter-panel"
                aria-label={`Filter${filter.count ? `, ${filter.count} active` : ""}`}
                title={`Filter${filter.count ? `, ${filter.count} active` : ""}`}
                onClick={() =>
                  setPopover(popover === "filter" ? null : "filter")
                }
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
                <Text as="span" type="inherit" className="pd-trigger-label">
                  Filter
                </Text>
                {filter.count > 0 && (
                  <Text as="span" type="inherit" className="pd-filter-count">
                    ({filter.count})
                  </Text>
                )}
                <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              className={`pd-btn pd-saved-btn${savedOnly ? " is-active" : ""}`}
              aria-pressed={savedOnly}
              aria-label={`${saved.label}${saved.count ? ` (${saved.count})` : ""}`}
              title={`${saved.label}${saved.count ? ` (${saved.count})` : ""}`}
              onClick={() => showSaved(!savedOnly)}
            >
              <Bookmark
                size={17}
                fill={savedOnly ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="pd-savedlabel">
                {integrated ? "Saved" : saved.label}
              </span>
              {saved.count > 0 && (
                <span className="pd-saved-count">({saved.count})</span>
              )}
            </button>
            {action && (
              <button
                type="button"
                className="pd-btn pd-btn--primary pd-toolbar-action"
                aria-label={action.label}
                title={action.label}
                onClick={action.onClick}
              >
                {action.icon}
                <span className="pd-actionlabel">{action.label}</span>
              </button>
            )}
            {popover === "filter" &&
              filter.render({
                id: "pd-filter-panel",
                close: () => {
                  setPopover(null);
                  filterButton.current?.focus();
                },
              })}
            {popover === "sort" && (
              <section
                id="pd-sort-panel"
                className="pd-popover pd-sort-panel"
                role="dialog"
                aria-modal="false"
                aria-labelledby="pd-sort-title"
              >
                <header className="pd-popover__head">
                  <h3 id="pd-sort-title">Sort by</h3>
                  <button
                    type="button"
                    className="pd-panel-icon pd-panel-close"
                    aria-label="Close sort"
                    onClick={() => {
                      setPopover(null);
                      sortButton.current?.focus();
                    }}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </header>
                <div className="pd-popover__body">
                  {sort.options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`pd-sort-option${sort.value === option ? " is-chosen" : ""}`}
                      aria-pressed={sort.value === option}
                      onClick={() => {
                        sort.onChange(option);
                        setPopover(null);
                        sortButton.current?.focus();
                      }}
                    >
                      <span>{option}</span>
                      {sort.value === option && (
                        <Check size={17} aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ToolbarPlacement>
      </div>

      {showMoreTop && (
        <section
          className="pd-sponsored-top"
          aria-labelledby="pd-sponsor-top-title"
        >
          <div className="pd-railheading">
            <h2 id="pd-sponsor-top-title">
              {moreIcon}
              {moreRail.title}
            </h2>
          </div>
          <div className="pd-sponsored-grid">
            {moreRail.wideCards.slice(0, 3)}
          </div>
        </section>
      )}

      <div
        ref={layout}
        className={[
          "pd-layout",
          view === "feed" && "pd-layout--feed",
          showSavedRail && "pd-layout--wide",
          !showSavedRail && showMoreRail && "pd-layout--medium",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showSavedRail && (
          <aside
            ref={savedRailRef}
            className="pd-rail pd-rail--saved"
            aria-labelledby="pd-saved-rail-title"
          >
            <div className="pd-railheading">
              <h2 id="pd-saved-rail-title">
                <Bookmark size={16} aria-hidden="true" />
                {savedRail.title}
              </h2>
            </div>
            <div className="pd-rail-cards">
              {savedRail.cards.length ? (
                shownSaved
              ) : (
                <p className="pd-rail-empty">
                  <Bookmark size={22} aria-hidden="true" />
                  <strong>{savedRail.emptyTitle}</strong>
                  <span>{savedRail.emptyText}</span>
                </p>
              )}
            </div>
            {moreSaved > 0 && (
              <button
                type="button"
                className="pd-rail-more"
                onClick={() => showSaved(true)}
              >
                View {moreSaved} more
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            )}
          </aside>
        )}
        <div className="pd-center">
          <div className="pd-resultsbar">
            <h2>{heading}</h2>
            <p aria-live="polite">{countText}</p>
          </div>
          <div
            ref={resultsRef}
            className={view === "feed" ? "pd-feed" : "pd-grid"}
            aria-label={resultsLabel}
            role="region"
          >
            {results.length ? (
              results
            ) : (
              <div className="pd-empty">
                {savedOnly ? (
                  <Bookmark size={34} aria-hidden="true" />
                ) : (
                  <Search size={34} aria-hidden="true" />
                )}
                <h3>{empty.title}</h3>
                <p>{empty.text}</p>
                <button
                  type="button"
                  className="pd-btn"
                  onClick={() => {
                    const wasSaved = savedOnly;
                    empty.onAction();
                    if (wasSaved) {
                      setPopover(null);
                      keepResultsUnderToolbar();
                    }
                  }}
                >
                  {empty.actionLabel}
                </button>
              </div>
            )}
          </div>
        </div>
        {showMoreRail && (
          <aside
            ref={moreRailRef}
            className="pd-rail pd-rail--sponsored"
            aria-labelledby="pd-sponsor-rail-title"
          >
            <div className="pd-railheading">
              <h2 id="pd-sponsor-rail-title">
                {moreIcon}
                {moreRail.title}
              </h2>
            </div>
            <div className="pd-rail-cards">
              {moreRail.cards.slice(0, moreCap)}
            </div>
          </aside>
        )}
      </div>
      {children}
    </section>
  );
}
