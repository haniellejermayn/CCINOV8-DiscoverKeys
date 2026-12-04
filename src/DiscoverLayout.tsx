// Discover page shell: the toolbar ([Type | Search] Feed/Compact, Sort,
// Filter, Saved), which moves into the app header while scrolling; the
// three-column Feed layout (Saved | results | More to discover); the Compact
// grid; the empty state; and the measuring that keeps them fitted.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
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
  Plus,
  Rows2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cardsThatFit, type DiscoverView } from "./discoverLogic";
import "./partnersDiscovery.css";

type Popover = "filter" | "sort" | "type" | null;
type RailMode = "wide" | "medium" | "none";
/**
 * Where the toolbar lives: in the page; inside the app header once the page
 * row scrolls away; or, when the header is too narrow (high zoom, small
 * screens), docked in a compact row attached directly beneath the header.
 */
type Placement = "page" | "header" | "dock";

const RAIL_WIDE = 1000;
const RAIL_MEDIUM = 760;
const FEED_MAX = 580;
const FEED_MIN = 460;
const NEXT_CARD_PEEK = 88;
const VIEW_MORE_RESERVE = 44;
/** Header room the controls need, icon-only, before they move into it. */
const HEADER_MIN = 540;
/** Below this, the account collapses to its picture while integrated. */
const HEADER_COMFORT = 760;
/** Approximate width of the account button showing only its picture. */
const ACCOUNT_ICON = 44;
const POPOVER_WIDTH: Record<Exclude<Popover, null>, number> = {
  filter: 354,
  sort: 238,
  type: 286,
};

/** A stable portal target keeps the controls (including open filter pages)
 * mounted while their DOM moves between the page and the header. */
function ToolbarPlacement({
  placement,
  dock,
  children,
}: {
  placement: Placement;
  dock: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const integrated = placement === "header";
  const anchor = useRef<HTMLElement>(null);
  const [host] = useState(() => {
    const element = document.createElement("section");
    element.className = "pd pd-partners-v15 pd-toolbar-host";
    return element;
  });
  useLayoutEffect(() => {
    const slot = document.getElementById("partners-header-controls");
    const destination = integrated
      ? slot
      : placement === "dock"
        ? dock.current
        : anchor.current;
    if (!destination) return;
    const focused = host.contains(document.activeElement)
      ? (document.activeElement as HTMLElement)
      : null;
    if (host.parentElement !== destination) destination.appendChild(host);
    host.dataset.integrated = String(integrated);
    host.dataset.placement = placement;
    if (slot) slot.dataset.integrated = String(integrated);
    focused?.focus({ preventScroll: true });
  }, [host, integrated, placement, dock, anchor]);
  useLayoutEffect(
    () => () => {
      host.remove();
      const slot = document.getElementById("partners-header-controls");
      if (slot) {
        delete slot.dataset.integrated;
        delete slot.dataset.compactAccount;
      }
    },
    [host],
  );
  return (
    <Stack ref={anchor} gap={0}>
      {createPortal(children, host)}
    </Stack>
  );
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

let measureContext: CanvasRenderingContext2D | null | undefined;
/** Rendered width of `text` in the input's font. */
function textWidth(text: string, input: HTMLInputElement) {
  if (measureContext === undefined)
    measureContext = document.createElement("canvas").getContext("2d");
  if (!measureContext) return text.length * 7;
  measureContext.font = getComputedStyle(input).font;
  return measureContext.measureText(text).width;
}

export type DiscoverMode = ReturnType<typeof useDiscoverMode>;

/**
 * Feed/Compact choice (remembered) and the Saved collection toggle. Saved
 * always opens in Compact; leaving it restores the discovery view.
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

export type TypeOption = { value: string; detail: string; icon: ReactNode };

/** The discovery-type menu: one choice, arrow keys move between options. */
function TypeMenu({
  options,
  value,
  onChoose,
}: {
  options: readonly TypeOption[];
  value: string;
  onChoose: (value: string) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>('[aria-checked="true"]')
      ?.focus({ preventScroll: true });
  }, []);
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [
      ...(list.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ??
        []),
    ];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const step =
      event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items[event.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (step) {
      event.preventDefault();
      items[(at + step + items.length) % items.length]?.focus();
    }
  };
  return (
    <section
      id="pd-type-panel"
      className="pd-popover pd-type-panel"
      aria-label="Discovery type"
    >
      <div
        ref={list}
        className="pd-popover__body"
        role="menu"
        aria-label="Discovery type"
        onKeyDown={move}
      >
        {options.map((option) => {
          const chosen = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={chosen}
              className={`pd-type-option${chosen ? " is-chosen" : ""}`}
              onClick={() => onChoose(option.value)}
            >
              <span className="pd-type-option__icon">{option.icon}</span>
              <span className="pd-type-option__text">
                <strong>{option.value}</strong>
                <small>{option.detail}</small>
              </span>
              {chosen && <Check size={17} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function DiscoverLayout({
  label,
  mode,
  toolbarLabel,
  discoveryType,
  search,
  sort,
  filter,
  saved,
  heading,
  countText,
  results,
  resultsLabel,
  empty,
  hasFeedMedia,
  savedRail,
  moreRail,
  createPost,
  children,
}: {
  /** Accessible name of the whole section. */
  label: string;
  mode: DiscoverMode;
  toolbarLabel: string;
  /** The type selector joined to the left of the search input. */
  discoveryType: {
    value: string;
    options: readonly TypeOption[];
    onChange: (value: string) => void;
  };
  search: {
    value: string;
    onChange: (value: string) => void;
    /** Longest first; the toolbar shows the longest one that fits. */
    placeholders: readonly string[];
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
  /**
   * Opens the existing post dialog. Omitted when the user can't post, which
   * hides every Create post entry point.
   */
  createPost?: () => void;
  /** Overlays that need the Discover styles, e.g. a details dialog. */
  children?: ReactNode;
}) {
  const { view, savedOnly } = mode;
  const [popover, setPopover] = useState<Popover>(null);
  const [railMode, setRailMode] = useState<RailMode>("none");
  const [placement, setPlacement] = useState<Placement>("page");
  const canPost = Boolean(createPost);
  /** Height the docked row covers at the top of the scroll area. */
  const [dockHeight, setDockHeight] = useState(0);
  const [fabVisible, setFabVisible] = useState(false);
  const [placeholder, setPlaceholder] = useState(0);
  const normalToolbarHeight = useRef(0);
  const accountWidth = useRef(0);
  const [savedCap, setSavedCap] = useState(3);
  const [moreCap, setMoreCap] = useState(3);

  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const sortButton = useRef<HTMLButtonElement>(null);
  const typeButton = useRef<HTMLButtonElement>(null);
  const savedRailRef = useRef<HTMLElement>(null);
  const moreRailRef = useRef<HTMLElement>(null);
  const triggers = { filter: filterButton, sort: sortButton, type: typeButton };

  const showRails = view === "feed" && !savedOnly;
  const showSavedRail = showRails && railMode === "wide";
  const showMoreRail =
    showRails && railMode !== "none" && moreRail.cards.length > 0;
  const showMoreTop = view === "compact" && moreRail.wideCards.length > 0;
  const anyMedia = view === "feed" && hasFeedMedia;
  const moreIcon = moreRail.icon ?? <Megaphone size={16} aria-hidden="true" />;
  const typeOption = discoveryType.options.find(
    (option) => option.value === discoveryType.value,
  );

  /** Keep the results directly under the header after switching collections. */
  function keepResultsUnderToolbar() {
    requestAnimationFrame(() => {
      if (placement === "page" || !layout.current) return;
      const target =
        root.current?.querySelector<HTMLElement>(".pd-sponsored-top") ??
        layout.current;
      const scroller = scrollParent(root.current);
      const offset =
        target.getBoundingClientRect().top -
        (scroller?.getBoundingClientRect().top ?? 0) -
        dockHeight -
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
  // Measurement: header integration, search placeholder, rail layout, feed
  // fit, and how many whole cards each side column can hold.
  // -------------------------------------------------------------------------
  // Read through a ref so listeners always see the latest state.
  const measureRef = useRef<() => void>(() => undefined);
  measureRef.current = () => {
    const rootEl = root.current;
    const stickyEl = sticky.current;
    const layoutEl = layout.current;
    if (!rootEl || !stickyEl || !layoutEl) return;
    const scroller = scrollParent(rootEl);
    const viewTop = scroller
      ? Math.max(0, scroller.getBoundingClientRect().top)
      : 0;
    const viewBottom = scroller
      ? Math.min(innerHeight, scroller.getBoundingClientRect().bottom)
      : innerHeight;
    const viewHeight = viewBottom - viewTop;
    const stickyHeight = stickyEl.getBoundingClientRect().height;

    // Header integration: once the in-page toolbar has scrolled fully under
    // the header, its controls move into the header if they fit there.
    const slot = document.getElementById("partners-header-controls");
    const header = slot?.closest<HTMLElement>(".dk-partners-header");
    const brand = header?.querySelector<HTMLElement>(".dk-partners-brand a");
    const account = header?.querySelector<HTMLElement>(".dk-partners-account");
    if (placement === "page") normalToolbarHeight.current = stickyHeight;
    if (account && slot?.dataset.compactAccount !== "true")
      accountWidth.current = account.getBoundingClientRect().width;
    const offScreen = stickyEl.getBoundingClientRect().bottom <= viewTop + 0.5;
    let shouldIntegrate = false;
    let compactAccount = false;
    if (header && slot) {
      const style = getComputedStyle(header);
      const others = [...header.children]
        .filter(
          (child) =>
            child !== slot &&
            child !== account &&
            !child.classList.contains("dk-partners-brand"),
        )
        .reduce((sum, child) => sum + child.getBoundingClientRect().width, 0);
      // 2.5rem beside the logo and 2rem before the account.
      const room =
        header.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        (brand?.getBoundingClientRect().width ?? 220) -
        others -
        72;
      shouldIntegrate =
        offScreen && innerWidth > 570 && room - ACCOUNT_ICON >= HEADER_MIN;
      compactAccount =
        shouldIntegrate && room - accountWidth.current < HEADER_COMFORT;
      slot.dataset.compactAccount = String(compactAccount);
    }
    // Retain the original row's height so leaving it causes no jump.
    // Otherwise the toolbar docks beneath the header rather than scrolling
    // out of reach.
    const nextPlacement: Placement = !offScreen
      ? "page"
      : shouldIntegrate
        ? "header"
        : "dock";
    stickyEl.style.minBlockSize =
      nextPlacement === "page" ? "" : `${normalToolbarHeight.current}px`;
    setPlacement(nextPlacement);
    const dockEl = dock.current;
    if (dockEl && scroller) {
      const box = scroller.getBoundingClientRect();
      const rootBox = rootEl.getBoundingClientRect();
      dockEl.style.setProperty("--pd-dock-left", `${box.left - rootBox.left}px`);
      dockEl.style.setProperty("--pd-dock-width", `${scroller.clientWidth}px`);
    }
    const docked =
      nextPlacement === "dock" && placement === "dock"
        ? (dockEl?.firstElementChild?.getBoundingClientRect().height ?? 0)
        : 0;
    setDockHeight(Math.round(docked));
    // The floating Create post button sits at the content area's corner.
    if (scroller) {
      const box = scroller.getBoundingClientRect();
      rootEl.style.setProperty(
        "--pd-fab-right",
        `${Math.max(0, innerWidth - box.left - scroller.clientWidth)}px`,
      );
      rootEl.style.setProperty(
        "--pd-fab-bottom",
        `${Math.max(0, innerHeight - box.bottom)}px`,
      );
    }

    // The longest search placeholder that fits the input.
    const input = searchInput.current;
    if (input) {
      const style = getComputedStyle(input);
      const room =
        input.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        2;
      const fits = search.placeholders.findIndex(
        (text) => textWidth(text, input) <= room,
      );
      setPlaceholder(fits < 0 ? search.placeholders.length - 1 : fits);
    }

    // Measure the available region, not the capped group itself. Otherwise
    // switching columns feeds back into the breakpoint calculation.
    const width = rootEl.clientWidth;
    setRailMode(
      width >= RAIL_WIDE ? "wide" : width >= RAIL_MEDIUM ? "medium" : "none",
    );

    const railTop = 12 + dockHeight;
    rootEl.style.setProperty("--pd-rail-top", `${railTop}px`);
    rootEl.style.setProperty(
      "--pd-sticky-span",
      `${scroller ? scroller.clientWidth : document.documentElement.clientWidth}px`,
    );

    // Feed: a narrow reading column that leaves room for the next card.
    const room = viewHeight - 28;
    const limitFeed = innerWidth > 570;
    const feedWidth =
      limitFeed && anyMedia
        ? Math.max(
            FEED_MIN,
            Math.min(
              FEED_MAX,
              Math.floor(((room - NEXT_CARD_PEEK - 230) * 16) / 9 + 48),
            ),
          )
        : FEED_MAX;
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

    // Side cards are 2:1.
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
      return cardsThatFit(available, cards.clientWidth / 2, gap);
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
    const trigger = popover ? triggers[popover].current : null;
    if (!panel || !trigger || !toolbar.current || !popover) return;
    const bar = toolbar.current.getBoundingClientRect();
    const button = trigger.getBoundingClientRect();
    const width = Math.min(POPOVER_WIDTH[popover], bar.width - 12);
    panel.style.width = `${width}px`;
    // The type menu opens under its selector; the others end at their button.
    const preferred =
      popover === "type"
        ? button.left - bar.left
        : button.right - bar.left - width;
    panel.style.left = `${Math.max(6, Math.min(bar.width - width - 6, preferred))}px`;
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
    const header = document.querySelector(".dk-partners-header");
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

  // Floating Create post: shown only while neither regular Create post button
  // is visible in the usable viewport. The docked row covers the top of the
  // scroll area, so it is excluded. Separate show/hide thresholds stop it
  // flickering at the edge.
  useEffect(() => {
    if (!canPost || !("IntersectionObserver" in window)) return;
    const scroller = scrollParent(root.current);
    const targets = [
      ...document.querySelectorAll<HTMLElement>("[data-create-post]"),
    ];
    if (!targets.length) return;
    const ratios = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0),
        );
        const best = Math.max(0, ...ratios.values());
        setFabVisible((shown) => (shown ? best < 0.75 : best < 0.25));
      },
      {
        root: scroller,
        rootMargin: `-${dockHeight}px 0px 0px 0px`,
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [canPost, dockHeight, view, savedOnly]);

  // Popover dismissal: outside pointer, Escape.
  useEffect(() => {
    if (!popover) return;
    const trigger = triggers[popover].current;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const panel = toolbar.current?.querySelector(".pd-popover");
      if (panel?.contains(target) || trigger?.contains(target)) return;
      setPopover(null);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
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
    // The trigger refs are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [popover]);

  const shownSaved = savedRail.cards.slice(0, savedCap);
  const moreSaved = savedRail.cards.length - shownSaved.length;
  const savedText = `${saved.label}${saved.count ? ` (${saved.count})` : ""}`;

  return (
    <section
      ref={root}
      className="pd pd-partners-v15"
      aria-label={label}
      style={{ "--pd-feed-col": `${FEED_MAX}px` } as CSSProperties}
    >
      <div ref={dock} className="pd-dock" />
      <div ref={sticky} className="pd-sticky">
        <ToolbarPlacement placement={placement} dock={dock}>
          <div
            ref={toolbar}
            className="pd-toolbar"
            role="search"
            aria-label={toolbarLabel}
          >
            <div className="pd-search">
              <button
                ref={typeButton}
                type="button"
                className="pd-type-select"
                aria-haspopup="menu"
                aria-expanded={popover === "type"}
                aria-controls="pd-type-panel"
                aria-label={`Discovery type: ${discoveryType.value}`}
                title={`Showing ${typeOption?.detail.toLowerCase() ?? discoveryType.value}`}
                onClick={() => setPopover(popover === "type" ? null : "type")}
              >
                <span className="pd-type-select__icon">{typeOption?.icon}</span>
                <span className="pd-type-select__label">
                  {discoveryType.value}
                </span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              <label className="pd-search__field">
                <Search size={18} aria-hidden="true" />
                <input
                  ref={searchInput}
                  type="search"
                  value={search.value}
                  onChange={(event) => search.onChange(event.target.value)}
                  placeholder={search.placeholders[placeholder]}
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
            </div>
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
              aria-label={savedText}
              title={savedText}
              onClick={() => showSaved(!savedOnly)}
            >
              <Bookmark
                size={17}
                fill={savedOnly ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="pd-savedlabel">{saved.label}</span>
              {saved.count > 0 && (
                <span className="pd-saved-count">({saved.count})</span>
              )}
            </button>
            {popover === "type" && (
              <TypeMenu
                options={discoveryType.options}
                value={discoveryType.value}
                onChoose={(value) => {
                  discoveryType.onChange(value);
                  setPopover(null);
                  typeButton.current?.focus();
                }}
              />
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
            {createPost && (
              <button
                type="button"
                className="pd-btn pd-create"
                data-create-post=""
                aria-label="Create post"
                title="Create post"
                onClick={createPost}
              >
                <Plus size={16} aria-hidden="true" />
                <span className="pd-create__label">Create post</span>
              </button>
            )}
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
      {createPost && fabVisible && (
        <button
          type="button"
          className="pd-fab"
          aria-label="Create post"
          onClick={createPost}
        >
          <Plus size={22} aria-hidden="true" />
          <span className="pd-fab__label" aria-hidden="true">
            Create post
          </span>
        </button>
      )}
      {children}
    </section>
  );
}
