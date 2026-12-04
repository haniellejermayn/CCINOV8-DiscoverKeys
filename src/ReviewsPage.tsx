// Reviews page: statistics, the Partnership feedback tabs, and the search /
// view / sort / filter toolbar. The toolbar, sort popover and nested filter
// menus reuse the Discover `pd-*` styles and the shared DiscoverFilterPanel
// primitives; the To review cards reuse the Organization Page status tones.
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Button } from "@astryxdesign/core/Button";
import { Avatar } from "@astryxdesign/core/Avatar";
import { HStack, Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import {
  ArrowUpDown,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  GraduationCap,
  Handshake,
  Inbox,
  LayoutGrid,
  MessageSquareText,
  Pencil,
  Rows2,
  Search,
  SlidersHorizontal,
  SquarePen,
  Star,
  Users,
  X,
} from "lucide-react";
import {
  canonicalFormat,
  requestPartners,
  type DemoState,
  type Partner,
  type Review,
} from "./data";
import {
  FilterMenu,
  FilterMenuRow,
  FilterOptionList,
  FilterPanel,
  useFilterPages,
} from "./DiscoverFilterPanel";
import { toggleValue } from "./discoverLogic";
import { toneStyle } from "./CollaborationsWorkspace";
import {
  activeReviewFilterCount,
  awaitingReview,
  datePresets,
  dateSummaryLabel,
  dayKey,
  defaultSortFor,
  emptyReviewFilters,
  formatReviewDate,
  hasDateFilter,
  isValidDateRange,
  listSummaryLabel,
  matchesReviewSearch,
  optionValues,
  pendingRecords,
  ratingLabel,
  ratingSummary,
  ratingSummaryLabel,
  receivedRecords,
  reviewTabs,
  sortOptionsFor,
  starBucket,
  visibleReviewRecords,
  writtenRecords,
  type DatePreset,
  type ReviewFilters,
  type ReviewRecord,
  type ReviewTab,
} from "./reviewLogic";
import "./partnersDiscovery.css";
import "./organizationPage.css";
import "./reviewsPage.css";

type ReviewView = "full" | "compact";
type Popover = "sort" | "filter" | null;

const VIEW_KEY = "discoverkeys-reviews-view";

function readView(): ReviewView {
  try {
    return localStorage.getItem(VIEW_KEY) === "compact" ? "compact" : "full";
  } catch {
    return "full";
  }
}

const perTab = <T,>(value: () => T) =>
  Object.fromEntries(reviewTabs.map((tab) => [tab, value()])) as Record<
    ReviewTab,
    T
  >;

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "?";

/** Keep clicks on nested controls from toggling a compact row. */
const stop = (event: MouseEvent) => event.stopPropagation();

// -------------------------------------------------------------- small parts

function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  const filled = starBucket(rating);
  return (
    <span className="rv-stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          className={value <= filled ? "is-filled" : undefined}
        />
      ))}
    </span>
  );
}

function RatingValue({
  rating,
  compact = false,
}: {
  rating?: number;
  compact?: boolean;
}) {
  if (typeof rating !== "number")
    return <span className="rv-rating rv-rating--none">No rating</span>;
  return (
    <span
      className="rv-rating"
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
    >
      {compact ? (
        <Star size={16} className="rv-rating__star" aria-hidden="true" />
      ) : (
        <Stars rating={rating} />
      )}
      <strong aria-hidden="true">{rating.toFixed(1)}</strong>
      {!compact && (
        <span className="rv-rating__scale" aria-hidden="true">
          / 5
        </span>
      )}
    </span>
  );
}

/** Partner logo fallback: the organization-type icon, or initials. */
function PartnerMark({
  record,
  variant,
  onOpenPartner,
}: {
  record: ReviewRecord;
  variant: "icon" | "initials";
  onOpenPartner: (partner: Partner) => void;
}) {
  const { partner } = record;
  const Icon = partner?.type === "Company" ? Building2 : GraduationCap;
  const mark =
    variant === "icon" ? (
      <Icon size={22} aria-hidden="true" />
    ) : (
      <span aria-hidden="true">
        {partner?.initials ?? initialsOf(record.partnerName)}
      </span>
    );
  const className = `rv-mark rv-mark--${variant}`;
  if (!partner)
    return (
      <span className={className} aria-hidden="true">
        {mark}
      </span>
    );
  return (
    <button
      type="button"
      className={className}
      aria-label={`View ${partner.name} profile`}
      title={`View ${partner.name} profile`}
      onClick={(event) => {
        stop(event);
        onOpenPartner(partner);
      }}
    >
      {mark}
    </button>
  );
}

function PartnerName({
  record,
  onOpenPartner,
  as: Tag = "h3",
}: {
  record: ReviewRecord;
  onOpenPartner: (partner: Partner) => void;
  as?: "h3" | "span";
}) {
  const { partner } = record;
  return (
    <Tag className="rv-partner">
      {partner ? (
        <button
          type="button"
          className="rv-link rv-link--strong"
          onClick={(event) => {
            stop(event);
            onOpenPartner(partner);
          }}
        >
          {record.partnerName}
        </button>
      ) : (
        record.partnerName
      )}
    </Tag>
  );
}

function CollaborationName({
  record,
  onOpenCollaboration,
  withIcon = true,
}: {
  record: ReviewRecord;
  onOpenCollaboration: (id: string) => void;
  withIcon?: boolean;
}) {
  if (!record.program) return null;
  const { collaborationId } = record;
  return (
    <span className="rv-collab">
      {withIcon && <Handshake size={15} aria-hidden="true" />}
      {collaborationId ? (
        <button
          type="button"
          className="rv-link"
          title="Open collaboration"
          onClick={(event) => {
            stop(event);
            onOpenCollaboration(collaborationId);
          }}
        >
          {record.program}
        </button>
      ) : (
        <span>{record.program}</span>
      )}
    </span>
  );
}

function DateLabel({
  date,
  missing,
  prefix,
}: {
  date?: string;
  missing: string;
  prefix?: string;
}) {
  const formatted = formatReviewDate(date);
  return (
    <span className={`rv-date${formatted ? "" : " rv-date--missing"}`}>
      <CalendarDays size={15} aria-hidden="true" />
      {formatted ? (
        <time dateTime={dayKey(date)}>
          {prefix ? `${prefix} ${formatted}` : formatted}
        </time>
      ) : (
        missing
      )}
    </span>
  );
}

function Author({ record }: { record: ReviewRecord }) {
  if (!record.author) return null;
  return (
    <HStack gap={2} vAlign="center" className="rv-author">
      <Avatar
        className="rv-author__avatar"
        name={record.author}
        size="md"
        shape="circle"
        tooltip={false}
      />
      <Stack as="span" gap={0} className="rv-author__text">
        <HStack as="span" gap={1} vAlign="center" className="rv-author__name">
          <strong>{record.author}</strong>
          <HStack
            as="span"
            gap={0.5}
            vAlign="center"
            className="rv-author__caption"
          >
            <Pencil size={12} aria-hidden="true" />
            <Text type="inherit">REVIEWER</Text>
          </HStack>
        </HStack>
        {record.authorAffiliation && <small>{record.authorAffiliation}</small>}
      </Stack>
    </HStack>
  );
}

// ----------------------------------------------------------- review layouts

type RecordActions = {
  onOpenPartner: (partner: Partner) => void;
  onOpenCollaboration: (id: string) => void;
};

function FullReviewCard({
  record,
  ...actions
}: { record: ReviewRecord } & RecordActions) {
  return (
    <article className="rv-card" aria-label={`Review: ${record.partnerName}`}>
      <header className="rv-card__head">
        <HStack gap={3} vAlign="center" className="rv-card__partner">
          <PartnerMark record={record} variant="icon" {...actions} />
          <Stack gap={0} className="rv-card__identity">
            <PartnerName record={record} {...actions} />
            <CollaborationName record={record} {...actions} />
          </Stack>
        </HStack>
        <Author record={record} />
        <Stack gap={2} align="end" className="rv-card__meta">
          <RatingValue rating={record.rating} />
          <DateLabel date={record.date} missing="Date not recorded" />
        </Stack>
      </header>
      {record.body && (
        <blockquote className="rv-card__body">{record.body}</blockquote>
      )}
    </article>
  );
}

function CompactReviewRow({
  record,
  expanded,
  onToggle,
  ...actions
}: {
  record: ReviewRecord;
  expanded: boolean;
  onToggle: () => void;
} & RecordActions) {
  const panelId = useId();
  const formatted = formatReviewDate(record.date);
  return (
    <li className="rv-row" data-expanded={expanded || undefined}>
      {/* Pointer convenience only: the chevron button is the keyboard control. */}
      <div className="rv-row__summary" onClick={onToggle}>
        <PartnerMark record={record} variant="initials" {...actions} />
        <span className="rv-row__identity">
          <PartnerName record={record} as="span" {...actions} />
          {record.program && <small>{record.program}</small>}
        </span>
        <span className="rv-row__date">
          {formatted ? (
            <time dateTime={dayKey(record.date)}>{formatted}</time>
          ) : (
            <span className="rv-date--missing">Not recorded</span>
          )}
        </span>
        <span className="rv-row__rating">
          <RatingValue rating={record.rating} compact />
        </span>
        <button
          type="button"
          className="rv-row__toggle"
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={`${expanded ? "Collapse" : "Expand"} review from ${record.partnerName}`}
          onClick={(event) => {
            stop(event);
            onToggle();
          }}
        >
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </div>
      {expanded && (
        <div className="rv-row__detail" id={panelId}>
          <header className="rv-row__detail-head">
            {record.program && (
              <p className="rv-row__collab">
                <Handshake size={15} aria-hidden="true" />
                <span>Collaboration:</span>
                <CollaborationName
                  record={record}
                  withIcon={false}
                  {...actions}
                />
              </p>
            )}
            <Author record={record} />
          </header>
          {record.body && (
            <blockquote className="rv-card__body">{record.body}</blockquote>
          )}
        </div>
      )}
    </li>
  );
}

function AwaitingTag() {
  return (
    <span className="org-status rv-status">
      <Clock3 size={14} aria-hidden="true" />
      Awaiting review
    </span>
  );
}

function PendingCard({
  record,
  compact,
  onWrite,
  ...actions
}: {
  record: ReviewRecord;
  compact: boolean;
  onWrite: (collaborationId: string) => void;
} & RecordActions) {
  const write = (
    <Button
      label="Write a review"
      variant="primary"
      size="sm"
      icon={<SquarePen size={16} aria-hidden="true" />}
      onClick={() => record.collaborationId && onWrite(record.collaborationId)}
    />
  );
  const completed = formatReviewDate(record.date);
  if (compact)
    return (
      <li className="rv-pending rv-pending--compact" style={toneStyle("amber")}>
        <PartnerMark record={record} variant="initials" {...actions} />
        <span className="rv-row__identity">
          <CollaborationName record={record} withIcon={false} {...actions} />
          <PartnerName record={record} as="span" {...actions} />
        </span>
        <span className="rv-row__date">
          {completed ? (
            <time dateTime={dayKey(record.date)}>{completed}</time>
          ) : (
            <span className="rv-date--missing">Not recorded</span>
          )}
        </span>
        <AwaitingTag />
        {write}
      </li>
    );
  return (
    <li>
      <article
        className="rv-pending"
        style={toneStyle("amber")}
        aria-label={`Awaiting review: ${record.program}`}
      >
        <PartnerMark record={record} variant="icon" {...actions} />
        <div className="rv-pending__body">
          <h3 className="rv-pending__title">
            <CollaborationName record={record} withIcon={false} {...actions} />
          </h3>
          <PartnerName record={record} as="span" {...actions} />
          <span className="rv-pending__date">
            <CalendarCheck2 size={15} aria-hidden="true" />
            {completed ? (
              <time dateTime={dayKey(record.date)}>Completed {completed}</time>
            ) : (
              "Completion date not recorded"
            )}
          </span>
        </div>
        <div className="rv-pending__actions">
          <AwaitingTag />
          {write}
        </div>
      </article>
    </li>
  );
}

// ------------------------------------------------------------ filter panel

type FilterPage = "rating" | "date" | "partner" | "formats";

function RatingOptions({
  selected,
  count,
  onToggle,
}: {
  selected: readonly number[];
  count: (stars: number) => number;
  onToggle: (stars: number) => void;
}) {
  return (
    <>
      <p className="pd-selection-summary rv-filter-summary" aria-live="polite">
        {selected.length} selected
      </p>
      <fieldset className="pd-fieldset pd-options">
        <legend className="pd-visually-hidden">Rating</legend>
        {[5, 4, 3, 2, 1].map((stars) => (
          <label key={stars} className="pd-choice rv-rating-choice">
            <input
              type="checkbox"
              checked={selected.includes(stars)}
              onChange={() => onToggle(stars)}
            />
            <Stars rating={stars} size={14} />
            <span>{ratingLabel(stars)}</span>
            <small>{count(stars)}</small>
          </label>
        ))}
      </fieldset>
    </>
  );
}

/** Date presets plus a custom from / to range. Only valid ranges apply. */
function DateRangeOptions({
  note,
  presets,
  from: appliedFrom,
  to: appliedTo,
  onChange,
}: {
  note: ReactNode;
  presets: readonly DatePreset[];
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}) {
  const [from, setFrom] = useState(appliedFrom);
  const [to, setTo] = useState(appliedTo);
  const valid = isValidDateRange(from, to);
  const errorId = useId();

  useEffect(() => {
    setFrom(appliedFrom);
    setTo(appliedTo);
  }, [appliedFrom, appliedTo]);

  const apply = (nextFrom: string, nextTo: string) => {
    setFrom(nextFrom);
    setTo(nextTo);
    if (isValidDateRange(nextFrom, nextTo)) onChange(nextFrom, nextTo);
  };

  return (
    <>
      <p className="pd-range-note">{note}</p>
      <div className="pd-range-presets">
        {presets.map((preset) => {
          const chosen = valid && from === preset.from && to === preset.to;
          return (
            <button
              key={preset.label}
              type="button"
              className={`pd-btn pd-preset ${chosen ? "is-selected" : ""}`}
              aria-pressed={chosen}
              onClick={() => apply(preset.from, preset.to)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      <h4 className="pd-range-label">Custom range</h4>
      <div className="pd-range-fields">
        <label>
          From
          <input
            type="date"
            value={from}
            max={to || undefined}
            aria-invalid={!valid}
            aria-describedby={errorId}
            onChange={(event) => apply(event.target.value, to)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={to}
            min={from || undefined}
            aria-invalid={!valid}
            aria-describedby={errorId}
            onChange={(event) => apply(from, event.target.value)}
          />
        </label>
      </div>
      <p className="pd-range-error" id={errorId} role="status">
        {valid
          ? ""
          : "Choose a start date on or before the end date. The last valid range is still applied."}
      </p>
    </>
  );
}

function ReviewsFilterPanel({
  id,
  tab,
  filters,
  onFilters,
  records,
  scope,
  onClose,
}: {
  id: string;
  tab: ReviewTab;
  filters: ReviewFilters;
  onFilters: (next: ReviewFilters) => void;
  /** Every record in the tab: option lists. */
  records: readonly ReviewRecord[];
  /** Records matching the current search: option counts. */
  scope: readonly ReviewRecord[];
  onClose: () => void;
}) {
  const { page, body, open, back } = useFilterPages<FilterPage>();
  const total = activeReviewFilterCount(filters);
  const pending = tab === "To review";
  const presets = useMemo(() => datePresets(), []);
  const partnerOptions = optionValues(records, (r) => [r.partnerName]);
  const formatOptions = optionValues(records, (r) => r.formats);
  const dated = records.filter((record) => dayKey(record.date)).length;
  const dateTitle = pending ? "Date completed" : "Date rated";
  const titles: Record<FilterPage, string> = {
    rating: "Rating",
    date: dateTitle,
    partner: "Partner",
    formats: "Partnership formats",
  };

  const clear =
    page === "main"
      ? {
          label: "Clear all",
          disabled: total === 0,
          onClear: () => onFilters({ ...emptyReviewFilters }),
        }
      : page === "rating"
        ? {
            label: "Clear",
            disabled: !filters.ratings.length,
            onClear: () => onFilters({ ...filters, ratings: [] }),
          }
        : page === "date"
          ? {
              label: "Clear",
              disabled: !hasDateFilter(filters),
              onClear: () => onFilters({ ...filters, from: "", to: "" }),
            }
          : page === "partner"
            ? {
                label: "Clear",
                disabled: !filters.partners.length,
                onClear: () => onFilters({ ...filters, partners: [] }),
              }
            : {
                label: "Clear",
                disabled: !filters.formats.length,
                onClear: () => onFilters({ ...filters, formats: [] }),
              };

  return (
    <FilterPanel
      id={id}
      page={page}
      title={page === "main" ? undefined : titles[page]}
      total={total}
      onBack={page === "main" ? undefined : back}
      clear={clear}
      onClose={onClose}
      body={body}
    >
      {page === "main" && (
        <FilterMenu>
          {!pending && (
            <FilterMenuRow
              page="rating"
              icon={<Star size={19} aria-hidden="true" />}
              title="Rating"
              count={filters.ratings.length}
              detail={ratingSummaryLabel(filters.ratings)}
              onOpen={open}
            />
          )}
          <FilterMenuRow
            page="date"
            icon={<CalendarDays size={19} aria-hidden="true" />}
            title={dateTitle}
            count={hasDateFilter(filters) ? 1 : 0}
            detail={dateSummaryLabel(filters, presets)}
            onOpen={open}
          />
          <FilterMenuRow
            page="partner"
            icon={<Users size={19} aria-hidden="true" />}
            title="Partner"
            count={filters.partners.length}
            detail={listSummaryLabel(filters.partners, "All partners")}
            onOpen={open}
          />
          {formatOptions.length > 0 && (
            <FilterMenuRow
              page="formats"
              icon={<Handshake size={19} aria-hidden="true" />}
              title="Partnership formats"
              count={filters.formats.length}
              detail={listSummaryLabel(filters.formats, "All formats")}
              onOpen={open}
            />
          )}
        </FilterMenu>
      )}
      {page === "rating" && (
        <RatingOptions
          selected={filters.ratings}
          count={(stars) =>
            scope.filter(
              (r) =>
                typeof r.rating === "number" && starBucket(r.rating) === stars,
            ).length
          }
          onToggle={(stars) =>
            onFilters({
              ...filters,
              ratings: filters.ratings.includes(stars)
                ? filters.ratings.filter((value) => value !== stars)
                : [...filters.ratings, stars],
            })
          }
        />
      )}
      {page === "date" && (
        <DateRangeOptions
          note={
            dated === records.length
              ? `Show ${pending ? "collaborations completed" : "reviews rated"} within a date range.`
              : `${dated} of ${records.length} ${pending ? "collaborations have a recorded completion date" : "reviews have a recorded date"}. Records without one are hidden while this filter is set.`
          }
          presets={presets}
          from={filters.from}
          to={filters.to}
          onChange={(from, to) => onFilters({ ...filters, from, to })}
        />
      )}
      {page === "partner" && (
        <FilterOptionList
          noun="partners"
          options={partnerOptions}
          selected={filters.partners}
          count={(value) => scope.filter((r) => r.partnerName === value).length}
          onToggle={(value) =>
            onFilters({
              ...filters,
              partners: toggleValue(filters.partners, value),
            })
          }
        />
      )}
      {page === "formats" && (
        <FilterOptionList
          noun="partnership formats"
          options={formatOptions}
          selected={filters.formats}
          count={(value) =>
            scope.filter((r) => r.formats.includes(value)).length
          }
          onToggle={(value) =>
            onFilters({
              ...filters,
              formats: toggleValue(filters.formats, value),
            })
          }
        />
      )}
    </FilterPanel>
  );
}

// ---------------------------------------------------------------- the page

const tabIcons: Record<ReviewTab, ReactNode> = {
  Received: <Inbox size={16} aria-hidden="true" />,
  Written: <SquarePen size={16} aria-hidden="true" />,
  "To review": <Clock3 size={16} aria-hidden="true" />,
};

export function ReviewsPage({
  heading,
  data,
  received,
  tab,
  onTab,
  onWrite,
  onOpenPartner,
  onOpenCollaboration,
  onViewCollaborations,
}: {
  heading: ReactNode;
  data: DemoState;
  /** Feedback partners wrote about this organization. */
  received: readonly Review[];
  tab: ReviewTab;
  onTab: (tab: ReviewTab) => void;
  onWrite: (collaborationId: string) => void;
  onOpenPartner: (partner: Partner) => void;
  onOpenCollaboration: (id: string) => void;
  onViewCollaborations: () => void;
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ReviewView>(readView);
  // Sort and filters are kept per tab, so a tab never applies a choice the
  // user can't see in its own menus (e.g. a rating filter on To review).
  const [sorts, setSorts] = useState(() => perTab(() => ""));
  const [filtersByTab, setFiltersByTab] = useState(() =>
    perTab(() => ({ ...emptyReviewFilters })),
  );
  const [popover, setPopover] = useState<Popover>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const sortButton = useRef<HTMLButtonElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const baseId = useId();

  const records = useMemo(() => {
    const lookup = {
      collabs: data.collabs,
      partners: requestPartners,
      canonical: canonicalFormat,
    };
    return {
      Received: receivedRecords(received, lookup),
      Written: writtenRecords(data.reviews, lookup),
      "To review": pendingRecords(
        awaitingReview(data.collabs, data.reviews),
        lookup,
      ),
    } satisfies Record<ReviewTab, ReviewRecord[]>;
  }, [data.collabs, data.reviews, received]);

  const tabRecords = records[tab];
  const filters = filtersByTab[tab];
  const sortOptions = sortOptionsFor(tab);
  const sort = sortOptions.includes(sorts[tab])
    ? sorts[tab]
    : defaultSortFor(tab);
  const filterCount = activeReviewFilterCount(filters);
  const shown = visibleReviewRecords(tabRecords, { query, filters, sort });
  const searchScope = tabRecords.filter((r) => matchesReviewSearch(r, query));
  const summary = ratingSummary(records.Received);
  const narrowed = Boolean(query.trim()) || filterCount > 0;

  function changeView(next: ReviewView) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // The choice still applies for this visit.
    }
  }

  function selectTab(next: ReviewTab) {
    setPopover(null);
    onTab(next);
  }

  function clearNarrowing() {
    setQuery("");
    setFiltersByTab((current) => ({
      ...current,
      [tab]: { ...emptyReviewFilters },
    }));
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const index = reviewTabs.indexOf(tab);
    const next =
      event.key === "ArrowRight"
        ? reviewTabs[(index + 1) % reviewTabs.length]
        : event.key === "ArrowLeft"
          ? reviewTabs[(index + reviewTabs.length - 1) % reviewTabs.length]
          : event.key === "Home"
            ? reviewTabs[0]
            : event.key === "End"
              ? reviewTabs[reviewTabs.length - 1]
              : null;
    if (!next) return;
    event.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  }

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
  }, [popover]);

  const actions = { onOpenPartner, onOpenCollaboration };
  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const stats: {
    tab: ReviewTab;
    tone: string;
    icon: ReactNode;
    value: ReactNode;
    label: string;
    detail: string;
  }[] = [
    {
      tab: "Received",
      tone: "teal",
      icon: <Star size={26} aria-hidden="true" />,
      value:
        summary.average === null ? (
          "—"
        ) : (
          <>
            {summary.average.toFixed(1)}
            <small> / 5</small>
          </>
        ),
      label: "Overall rating",
      detail: summary.count
        ? `Based on ${summary.count} received ${summary.count === 1 ? "review" : "reviews"}`
        : "No reviews received yet",
    },
    {
      tab: "Written",
      tone: "blue",
      icon: <SquarePen size={26} aria-hidden="true" />,
      value: records.Written.length,
      label: "Reviews written",
      detail: "Feedback given to partners",
    },
    {
      tab: "To review",
      tone: "amber",
      icon: <Clock3 size={26} aria-hidden="true" />,
      value: records["To review"].length,
      label: "Awaiting review",
      detail:
        records["To review"].length === 1
          ? "Completed collaboration"
          : "Completed collaborations",
    },
  ];

  const pending = tab === "To review";
  const panelId = `${baseId}-panel`;

  const emptyState = (() => {
    if (tabRecords.length && narrowed)
      return {
        icon: <Search size={30} aria-hidden="true" />,
        title: pending ? "No matching collaborations" : "No matching reviews",
        text: "Try a broader search or remove a filter.",
        action: (
          <button type="button" className="pd-btn" onClick={clearNarrowing}>
            Clear search and filters
          </button>
        ),
      };
    if (tab === "Received")
      return {
        icon: <Inbox size={30} aria-hidden="true" />,
        title: "No feedback received yet",
        text: "When a partner reviews a completed collaboration with you, their feedback appears here.",
        action: null,
      };
    if (tab === "Written")
      return {
        icon: <SquarePen size={30} aria-hidden="true" />,
        title: "No reviews written",
        text: "Choose a completed collaboration to write your first review.",
        action: records["To review"].length ? (
          <button
            type="button"
            className="pd-btn"
            onClick={() => selectTab("To review")}
          >
            See collaborations to review
          </button>
        ) : null,
      };
    return {
      icon: <CalendarCheck2 size={30} aria-hidden="true" />,
      title: "No collaborations to review",
      text: "Newly completed collaborations will appear here.",
      action: (
        <button type="button" className="pd-btn" onClick={onViewCollaborations}>
          View collaborations
        </button>
      ),
    };
  })();

  return (
    <div className="rv">
      {heading}
      <ul className="rv-stats" role="list" aria-label="Review summary">
        {stats.map((stat) => (
          <li key={stat.tab}>
            <button
              type="button"
              className="rv-stat"
              data-tone={stat.tone}
              aria-pressed={tab === stat.tab}
              title={`Show ${stat.tab.toLowerCase()}`}
              onClick={() => selectTab(stat.tab)}
            >
              <span className="rv-stat__main">
                <span className="rv-stat__icon">{stat.icon}</span>
                <span className="rv-stat__num">{stat.value}</span>
              </span>
              <span className="rv-stat__label">{stat.label}</span>
              <span className="rv-stat__detail">{stat.detail}</span>
            </button>
          </li>
        ))}
      </ul>

      <section className="pd rv-section" aria-labelledby={`${baseId}-title`}>
        <header className="rv-section__head">
          <h2 id={`${baseId}-title`}>
            <MessageSquareText size={21} aria-hidden="true" />
            Partnership feedback
          </h2>
          <HStack
            wrap="wrap"
            className="rv-tabs"
            role="tablist"
            aria-label="Review lists"
          >
            {reviewTabs.map((item) => (
              <button
                key={item}
                ref={(node) => {
                  tabRefs.current[item] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${item}`}
                className="rv-tab"
                data-tone={item === "To review" ? "amber" : undefined}
                aria-selected={tab === item}
                aria-controls={panelId}
                tabIndex={tab === item ? 0 : -1}
                onClick={() => selectTab(item)}
                onKeyDown={onTabKey}
              >
                {tabIcons[item]}
                <span>{item}</span>
                <span
                  className="rv-tab__count"
                  aria-label={`${records[item].length} items`}
                >
                  {records[item].length}
                </span>
              </button>
            ))}
          </HStack>
        </header>

        <div
          ref={toolbar}
          className="rv-toolbar"
          role="search"
          aria-label="Search, sort and filter reviews"
        >
          <label className="pd-search rv-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                pending
                  ? "Search collaborations or partners…"
                  : "Search partners, collaborations, reviewers or feedback…"
              }
              aria-label="Search reviews"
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
          <div className="rv-controls">
            <div
              className="pd-viewtoggle"
              role="group"
              aria-label="Display mode"
            >
              <button
                type="button"
                aria-pressed={view === "full"}
                className={view === "full" ? "is-active" : ""}
                onClick={() => changeView("full")}
                title="Full view"
              >
                <Rows2 size={17} aria-hidden="true" />
                <span className="pd-viewlabel">Full</span>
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
            <span className="rv-anchor">
              <button
                ref={sortButton}
                type="button"
                className="pd-btn pd-trigger"
                aria-expanded={popover === "sort"}
                aria-controls="rv-sort-panel"
                aria-label={`Sort: ${sort}`}
                title={`Sorted by ${sort}`}
                onClick={() => setPopover(popover === "sort" ? null : "sort")}
              >
                <ArrowUpDown size={17} aria-hidden="true" />
                Sort
                <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
              </button>
              {popover === "sort" && (
                <section
                  id="rv-sort-panel"
                  className="pd-popover pd-sort-panel rv-popover rv-popover--sort"
                  role="dialog"
                  aria-modal="false"
                  aria-labelledby="rv-sort-title"
                >
                  <header className="pd-popover__head">
                    <h3 id="rv-sort-title">Sort by</h3>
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
                          setSorts((current) => ({
                            ...current,
                            [tab]: option,
                          }));
                          setPopover(null);
                          sortButton.current?.focus();
                        }}
                      >
                        <span>{option}</span>
                        {sort === option && (
                          <Check size={17} aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </span>
            <span className="rv-anchor">
              <button
                ref={filterButton}
                type="button"
                className={`pd-btn pd-trigger${filterCount ? " is-active" : ""}`}
                aria-expanded={popover === "filter"}
                aria-controls="rv-filter-panel"
                aria-label={`Filter${filterCount ? `, ${filterCount} active` : ""}`}
                onClick={() =>
                  setPopover(popover === "filter" ? null : "filter")
                }
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
                Filter{filterCount ? ` (${filterCount})` : ""}
                <ChevronDown size={13} className="pd-chev" aria-hidden="true" />
              </button>
              {popover === "filter" && (
                <div className="rv-popover rv-popover--filter">
                  <ReviewsFilterPanel
                    id="rv-filter-panel"
                    tab={tab}
                    filters={filters}
                    onFilters={(next) =>
                      setFiltersByTab((current) => ({
                        ...current,
                        [tab]: next,
                      }))
                    }
                    records={tabRecords}
                    scope={searchScope}
                    onClose={() => {
                      setPopover(null);
                      filterButton.current?.focus();
                    }}
                  />
                </div>
              )}
            </span>
          </div>
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab}`}
          className="rv-results"
        >
          <div className="rv-resultsbar">
            <p aria-live="polite">
              {shown.length} {shown.length === 1 ? "result" : "results"}
              {narrowed && tabRecords.length > 0 && ` of ${tabRecords.length}`}
            </p>
            {narrowed && shown.length > 0 && (
              <button
                type="button"
                className="rv-reset"
                onClick={clearNarrowing}
              >
                Clear search and filters
              </button>
            )}
          </div>

          {!shown.length ? (
            <div className="pd-empty rv-empty">
              {emptyState.icon}
              <h3>{emptyState.title}</h3>
              <p>{emptyState.text}</p>
              {emptyState.action}
            </div>
          ) : pending ? (
            <>
              {view === "compact" && (
                <div
                  className="rv-columns rv-columns--pending"
                  aria-hidden="true"
                >
                  <span>Collaboration</span>
                  <span>Completed</span>
                  <span>Status</span>
                </div>
              )}
              <ul
                className={`rv-list${view === "compact" ? " rv-list--compact" : ""}`}
                role="list"
              >
                {shown.map((record) => (
                  <PendingCard
                    key={record.id}
                    record={record}
                    compact={view === "compact"}
                    onWrite={onWrite}
                    {...actions}
                  />
                ))}
              </ul>
            </>
          ) : view === "compact" ? (
            <>
              <div className="rv-columns" aria-hidden="true">
                <span>
                  {tab === "Received" ? "Reviewer" : "Partner reviewed"}
                </span>
                <span>Date rated</span>
                <span>Rating</span>
              </div>
              <ul className="rv-list rv-list--compact" role="list">
                {shown.map((record) => (
                  <CompactReviewRow
                    key={record.id}
                    record={record}
                    expanded={expanded.has(record.id)}
                    onToggle={() => toggle(record.id)}
                    {...actions}
                  />
                ))}
              </ul>
            </>
          ) : (
            <ul className="rv-list" role="list">
              {shown.map((record) => (
                <li key={record.id}>
                  <FullReviewCard record={record} {...actions} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
