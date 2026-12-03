import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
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
import { canonicalFormat, partnershipFormats, type Partner } from "./data";
import {
  activeRefinementCount,
  cardsThatFit,
  demoSponsoredPartnerIds,
  emptyRefinements,
  filterPartners,
  industryOptions,
  matchesFormat,
  matchesQuery,
  matchesType,
  mediaFor,
  recentlySaved,
  resultHeading,
  sortOptions,
  sortPartners,
  sponsoredPlacements,
  type Refinements,
} from "./partnerDiscoveryLogic";
import { CompactCard, FeedCard } from "./PartnerShowcase";
import { PartnersFilterPanel } from "./PartnersFilterPanel";
import "./partnersDiscovery.css";

type View = "feed" | "compact";
type Popover = "filter" | "sort" | null;
type RailMode = "wide" | "medium" | "none";

const VIEW_KEY = "discoverkeys-partners-view";
/**
 * Sponsored placements are demo-only until Membership decides Pro
 * eligibility. They show in development builds and stay off in production.
 */
const SPONSORED_DEMO_ENABLED = import.meta.env.DEV;
const NARROW_TOOLBAR = 790;
const RAIL_WIDE = 1000;
const RAIL_MEDIUM = 760;
const FEED_MAX = 500;
const FEED_MIN = 390;
const NEXT_CARD_PEEK = 88;
const VIEW_MORE_RESERVE = 44;

function readView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "compact" ? "compact" : "feed";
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

export function PartnersDiscovery({
  partners,
  ownId,
  type,
  defaultType,
  onTypeChange,
  saved,
  onToggleSave,
  onOpenProfile,
  onCollaborate,
}: {
  partners: readonly Partner[];
  ownId: string;
  type: string;
  defaultType: string;
  onTypeChange: (type: string) => void;
  saved: readonly string[];
  onToggleSave: (id: string) => void;
  onOpenProfile: (partner: Partner) => void;
  onCollaborate: (partner: Partner) => void;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Refinements>(emptyRefinements);
  const [sort, setSort] = useState<string>(sortOptions[0]);
  const [view, setView] = useState<View>(readView);
  const [savedOnly, setSavedOnly] = useState(false);
  const [popover, setPopover] = useState<Popover>(null);
  const [narrow, setNarrow] = useState(false);
  const [railMode, setRailMode] = useState<RailMode>("none");
  const [stuck, setStuck] = useState(false);
  const [savedCap, setSavedCap] = useState(3);
  const [sponsorCap, setSponsorCap] = useState(3);
  const discoveryView = useRef<View>(view);

  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const sortButton = useRef<HTMLButtonElement>(null);
  const savedRail = useRef<HTMLElement>(null);
  const sponsorRail = useRef<HTMLElement>(null);

  const directory = useMemo(
    () => partners.filter((partner) => partner.id !== ownId),
    [partners, ownId],
  );
  const refinements = activeRefinementCount(filters, type);
  const list = sortPartners(
    filterPartners(directory, {
      query,
      type,
      filters,
      savedOnly,
      saved,
      canonical: canonicalFormat,
    }),
    sort,
  );
  const targeted = Boolean(query.trim()) || refinements > 0;
  const sponsors = sponsoredPlacements(list, {
    eligibleIds: SPONSORED_DEMO_ENABLED ? demoSponsoredPartnerIds : [],
    savedOnly,
    targeted,
  });
  const savedPartners = recentlySaved(saved, directory);
  const showRails = view === "feed" && !savedOnly;
  const showSavedRail = showRails && railMode === "wide";
  const showSponsorRail = showRails && railMode !== "none" && sponsors.length > 0;
  const showSponsorTop = view === "compact" && sponsors.length > 0;
  const anyMedia = view === "feed" && list.some((partner) => mediaFor(partner).length);

  // Option counts reflect the current partner type and search.
  const scope = directory.filter(
    (partner) =>
      matchesType(partner, type) && matchesQuery(partner, query, canonicalFormat),
  );
  const optionCount = (kind: "industries" | "formats", value: string) =>
    scope.filter((partner) =>
      kind === "industries"
        ? partner.industry === value
        : matchesFormat(partner, value, canonicalFormat),
    ).length;

  const isSaved = (id: string) => saved.includes(id);

  function changeView(next: View) {
    setView(next);
    if (!savedOnly) {
      discoveryView.current = next;
      try {
        localStorage.setItem(VIEW_KEY, next);
      } catch {
        // The choice still applies for this visit.
      }
    }
  }

  function showSaved(on: boolean) {
    if (on === savedOnly) return;
    if (on) {
      discoveryView.current = view;
      setView("compact");
    } else setView(discoveryView.current);
    setSavedOnly(on);
    setPopover(null);
    // Keep the results directly under the toolbar when it is pinned.
    requestAnimationFrame(() => {
      if (!stuck || !layout.current || !sticky.current) return;
      const target =
        root.current?.querySelector<HTMLElement>(".pd-sponsored-top") ??
        layout.current;
      const scroller = scrollParent(root.current);
      const offset =
        target.getBoundingClientRect().top -
        sticky.current.getBoundingClientRect().bottom -
        16;
      if (scroller) scroller.scrollBy({ top: offset });
      else window.scrollBy({ top: offset });
    });
  }

  function resetAll() {
    setQuery("");
    setFilters(emptyRefinements);
    if (savedOnly) showSaved(false);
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
    const viewTop = scroller ? Math.max(0, scroller.getBoundingClientRect().top) : 0;
    const viewBottom = scroller
      ? Math.min(innerHeight, scroller.getBoundingClientRect().bottom)
      : innerHeight;
    const viewHeight = viewBottom - viewTop;
    const isSticky = getComputedStyle(stickyEl).position === "sticky";
    const stickyHeight = stickyEl.getBoundingClientRect().height;

    setNarrow(toolbarEl.clientWidth < NARROW_TOOLBAR);
    const width = layoutEl.clientWidth;
    setRailMode(width >= RAIL_WIDE ? "wide" : width >= RAIL_MEDIUM ? "medium" : "none");
    setStuck(isSticky && stickyEl.getBoundingClientRect().top <= viewTop + 0.5);

    const railTop = isSticky ? stickyHeight + 12 : 12;
    rootEl.style.setProperty("--pd-rail-top", `${railTop}px`);
    rootEl.style.setProperty(
      "--pd-sticky-span",
      `${scroller ? scroller.clientWidth : document.documentElement.clientWidth}px`,
    );

    // Feed: a narrow reading column that leaves room for the next card.
    const room = viewHeight - (isSticky ? stickyHeight : 0) - 28;
    const feedWidth =
      isSticky && anyMedia
        ? Math.max(
            FEED_MIN,
            Math.min(FEED_MAX, Math.floor(((room - NEXT_CARD_PEEK - 230) * 16) / 9 + 36)),
          )
        : FEED_MAX;
    rootEl.style.setProperty("--pd-feed-col", `${feedWidth}px`);
    results.current
      ?.querySelectorAll<HTMLElement>(".pd-feedcard")
      .forEach((card) => {
        const media = card.querySelector<HTMLElement>(".pd-feedcard__media");
        if (!media) return;
        const rest =
          card.getBoundingClientRect().height - media.getBoundingClientRect().height;
        const fit = isSticky
          ? `${Math.max(110, Math.floor(room - NEXT_CARD_PEEK - rest))}px`
          : "none";
        if (media.style.getPropertyValue("--pd-media-fit") !== fit)
          media.style.setProperty("--pd-media-fit", fit);
      });

    // Side columns: whole 16:9 cards below the pinned toolbar.
    const capacity = (rail: HTMLElement | null, reserve: number) => {
      if (!rail || !rail.getClientRects().length) return 0;
      const cards = rail.querySelector<HTMLElement>(".pd-rail-cards");
      const heading = rail.querySelector<HTMLElement>(".pd-railheading");
      if (!cards || !heading || !cards.clientWidth) return 0;
      const gap = parseFloat(getComputedStyle(cards).rowGap) || 0;
      const headingHeight =
        heading.getBoundingClientRect().height +
        (parseFloat(getComputedStyle(heading).marginBottom) || 0);
      const available = viewHeight - railTop - 16 - headingHeight - reserve;
      return cardsThatFit(available, (cards.clientWidth * 9) / 16, gap);
    };
    let fit = capacity(savedRail.current, 0);
    if (savedPartners.length > fit) fit = capacity(savedRail.current, VIEW_MORE_RESERVE);
    setSavedCap(fit);
    setSponsorCap(capacity(sponsorRail.current, 0));

    positionPopover();
  };

  function positionPopover() {
    const panel = toolbar.current?.querySelector<HTMLElement>(".pd-popover");
    const trigger = popover === "filter" ? filterButton.current : sortButton.current;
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
    const top = scroller ? Math.max(0, scroller.getBoundingClientRect().top) : 0;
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
    [root, toolbar, sticky, layout, results].forEach(
      (ref) => ref.current && observer?.observe(ref.current),
    );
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
    const trigger = popover === "filter" ? filterButton.current : sortButton.current;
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

  const heading = resultHeading({
    savedOnly,
    query,
    refinements,
    typeChanged: type !== defaultType,
  });
  const card = (partner: Partner) =>
    view === "feed" ? (
      <FeedCard
        key={partner.id}
        partner={partner}
        saved={isSaved(partner.id)}
        onToggleSave={() => onToggleSave(partner.id)}
        onOpen={() => onOpenProfile(partner)}
        onCollaborate={() => onCollaborate(partner)}
      />
    ) : (
      <CompactCard
        key={partner.id}
        partner={partner}
        saved={isSaved(partner.id)}
        onToggleSave={() => onToggleSave(partner.id)}
        onOpen={() => onOpenProfile(partner)}
      />
    );
  const railCard = (partner: Partner, sponsored = false) => (
    <CompactCard
      key={partner.id}
      partner={partner}
      variant="rail"
      sponsored={sponsored}
      saved={isSaved(partner.id)}
      onToggleSave={() => onToggleSave(partner.id)}
      onOpen={() => onOpenProfile(partner)}
    />
  );
  const shownSaved = savedPartners.slice(0, savedCap);
  const moreSaved = savedPartners.length - shownSaved.length;

  return (
    <section
      ref={root}
      className="pd"
      aria-label="Partners"
      style={{ "--pd-feed-col": `${FEED_MAX}px` } as CSSProperties}
    >
      <div ref={sticky} className={`pd-sticky${stuck ? " is-stuck" : ""}`}>
        <div
          ref={toolbar}
          className={`pd-toolbar${narrow ? " pd-toolbar--narrow" : ""}`}
          role="search"
          aria-label="Search and filter partners"
        >
          <label className="pd-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search partners, industries or partnership formats…"
              aria-label="Search partners"
            />
            {query && (
              <button
                type="button"
                className="pd-search__clear"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </label>
          <div className="pd-controls">
            <div className="pd-viewtoggle" role="group" aria-label="Display mode">
              <button
                type="button"
                aria-pressed={view === "feed"}
                className={view === "feed" ? "is-active" : ""}
                onClick={() => changeView("feed")}
                title="Feed view"
              >
                <Rows2 size={17} aria-hidden="true" />
                <span className="pd-viewlabel">Feed</span>
              </button>
              <button
                type="button"
                aria-pressed={view === "compact"}
                className={view === "compact" ? "is-active" : ""}
                onClick={() => changeView("compact")}
                title="Compact view"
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
              aria-label={`Sort: ${sort}`}
              title={`Sorted by ${sort}`}
              onClick={() => setPopover(popover === "sort" ? null : "sort")}
            >
              <ArrowUpDown size={17} aria-hidden="true" />
              Sort
              <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
            </button>
            <button
              ref={filterButton}
              type="button"
              className={`pd-btn pd-trigger${refinements ? " is-active" : ""}`}
              aria-expanded={popover === "filter"}
              aria-controls="pd-filter-panel"
              aria-label={`Filter${refinements ? `, ${refinements} active` : ""}`}
              onClick={() => setPopover(popover === "filter" ? null : "filter")}
            >
              <SlidersHorizontal size={17} aria-hidden="true" />
              Filter{refinements ? ` (${refinements})` : ""}
              <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className={`pd-btn pd-saved-btn${savedOnly ? " is-active" : ""}`}
            aria-pressed={savedOnly}
            aria-label={`Saved partners${saved.length ? ` (${saved.length})` : ""}`}
            onClick={() => showSaved(!savedOnly)}
          >
            <Bookmark
              size={17}
              fill={savedOnly ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span className="pd-savedlabel">Saved partners</span>
            {saved.length > 0 && <span className="pd-saved-count">({saved.length})</span>}
          </button>
          {popover === "filter" && (
            <PartnersFilterPanel
              id="pd-filter-panel"
              filters={filters}
              onFilters={setFilters}
              type={type}
              onType={onTypeChange}
              industries={industryOptions(directory)}
              formats={partnershipFormats}
              optionCount={optionCount}
              onClose={() => {
                setPopover(null);
                filterButton.current?.focus();
              }}
            />
          )}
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
                {sortOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`pd-sort-option${sort === option ? " is-chosen" : ""}`}
                    aria-pressed={sort === option}
                    onClick={() => {
                      setSort(option);
                      setPopover(null);
                      sortButton.current?.focus();
                    }}
                  >
                    <span>{option}</span>
                    {sort === option && <Check size={17} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {showSponsorTop && (
        <section className="pd-sponsored-top" aria-labelledby="pd-sponsor-top-title">
          <div className="pd-railheading">
            <h2 id="pd-sponsor-top-title">
              <Megaphone size={16} aria-hidden="true" />
              More to discover
            </h2>
          </div>
          <div className="pd-sponsored-grid">
            {sponsors.slice(0, 3).map((partner) => (
              <CompactCard
                key={partner.id}
                partner={partner}
                variant="wide"
                sponsored
                saved={isSaved(partner.id)}
                onToggleSave={() => onToggleSave(partner.id)}
                onOpen={() => onOpenProfile(partner)}
              />
            ))}
          </div>
        </section>
      )}

      <div
        ref={layout}
        className={[
          "pd-layout",
          view === "feed" && "pd-layout--feed",
          showSavedRail && "pd-layout--wide",
          !showSavedRail && showSponsorRail && "pd-layout--medium",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showSavedRail && (
          <aside
            ref={savedRail}
            className="pd-rail pd-rail--saved"
            aria-labelledby="pd-saved-rail-title"
          >
            <div className="pd-railheading">
              <h2 id="pd-saved-rail-title">
                <Bookmark size={16} aria-hidden="true" />
                Saved partners
              </h2>
            </div>
            <div className="pd-rail-cards">
              {savedPartners.length ? (
                shownSaved.map((partner) => railCard(partner))
              ) : (
                <p className="pd-rail-empty">
                  <Bookmark size={22} aria-hidden="true" />
                  <strong>No saved partners yet</strong>
                  <span>Save partners to find them here.</span>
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
            <p aria-live="polite">
              {list.length} {list.length === 1 ? "partner" : "partners"} found
            </p>
          </div>
          <div
            ref={results}
            className={view === "feed" ? "pd-feed" : "pd-grid"}
            aria-label="Partner results"
            role="region"
          >
            {list.length ? (
              list.map(card)
            ) : (
              <div className="pd-empty">
                {savedOnly ? (
                  <Bookmark size={34} aria-hidden="true" />
                ) : (
                  <Search size={34} aria-hidden="true" />
                )}
                <h3>
                  {savedOnly
                    ? saved.length
                      ? "No matching saved partners"
                      : "No saved partners yet"
                    : "No matching partners"}
                </h3>
                <p>
                  {savedOnly && !saved.length
                    ? "Save partners while you browse to collect them here."
                    : "Try a broader search or remove a filter."}
                </p>
                <button type="button" className="pd-btn" onClick={resetAll}>
                  {savedOnly && !saved.length ? "Back to all partners" : "Clear filters"}
                </button>
              </div>
            )}
          </div>
        </div>
        {showSponsorRail && (
          <aside
            ref={sponsorRail}
            className="pd-rail pd-rail--sponsored"
            aria-labelledby="pd-sponsor-rail-title"
          >
            <div className="pd-railheading">
              <h2 id="pd-sponsor-rail-title">
                <Megaphone size={16} aria-hidden="true" />
                More to discover
              </h2>
            </div>
            <div className="pd-rail-cards">
              {sponsors.slice(0, sponsorCap).map((partner) => railCard(partner, true))}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
