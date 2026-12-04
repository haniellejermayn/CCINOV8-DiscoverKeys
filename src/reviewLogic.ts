// Reviews page: turns stored reviews and completed collaborations into one
// record shape for the Received, Written and To review tabs, plus the search,
// sort, filter and statistics rules. Type-only imports keep this module
// runnable by `node --test` directly.
import type { Collab, Partner, Review } from "./data";

export const reviewTabs = ["Received", "Written", "To review"] as const;
export type ReviewTab = (typeof reviewTabs)[number];

/** One row on the Reviews page, whichever tab it belongs to. */
export type ReviewRecord = {
  id: string;
  tab: ReviewTab;
  /** The other organization: the reviewer's (Received) or the reviewed one. */
  partner?: Partner;
  partnerName: string;
  program: string;
  /** Present only when the record can be tied to a stored collaboration. */
  collaborationId?: string;
  /** Canonical partnership formats from the linked collaboration's scope. */
  formats: string[];
  rating?: number;
  body?: string;
  author?: string;
  authorAffiliation?: string;
  /** Date rated (reviews) or completed (To review). Absent when not recorded. */
  date?: string;
};

/** The saved review for a collaboration, if this workspace has written one. */
export function reviewFor(collab: Collab, reviews: readonly Review[]) {
  return reviews.find((review) =>
    review.collaborationId
      ? review.collaborationId === collab.id
      : review.partnerId === collab.partnerId &&
        review.program === collab.program,
  );
}

/** Completed collaborations that still need this workspace's feedback. */
export function awaitingReview(
  collabs: readonly Collab[],
  reviews: readonly Review[],
) {
  return collabs.filter(
    (item) => item.status === "Completed" && !reviewFor(item, reviews),
  );
}

/** "Silver Tier Package · Keynote Speaker" → canonical format names. */
export function formatsOf(
  scope: string | undefined,
  canonical: (scope: string) => string,
) {
  if (!scope) return [];
  return [
    ...new Set(
      scope
        .split("·")
        .map((part) => part.trim())
        .filter(Boolean)
        .map(canonical),
    ),
  ];
}

type Lookup = {
  collabs: readonly Collab[];
  partners: readonly Partner[];
  canonical: (scope: string) => string;
};

function linked(
  collabs: readonly Collab[],
  partnerId: string | undefined,
  program: string | undefined,
  collaborationId?: string,
) {
  if (collaborationId)
    return collabs.find((item) => item.id === collaborationId);
  if (!partnerId || !program) return undefined;
  return collabs.find(
    (item) => item.partnerId === partnerId && item.program === program,
  );
}

/** Feedback partners wrote about this organization. */
export function receivedRecords(
  received: readonly Review[],
  { collabs, partners, canonical }: Lookup,
): ReviewRecord[] {
  return received.map((review) => {
    // The reviewer's organization is stored as their affiliation.
    const partner = partners.find((p) => p.name === review.authorRole);
    const collab = linked(collabs, partner?.id, review.program);
    return {
      id: review.id,
      tab: "Received",
      partner,
      partnerName: partner?.name ?? review.authorRole ?? review.author,
      program: review.program ?? collab?.program ?? "",
      collaborationId: collab?.id,
      formats: formatsOf(collab?.scope, canonical),
      rating: review.rating,
      body: review.body,
      author: review.author,
      authorAffiliation: review.authorRole,
      date: review.createdAt,
    };
  });
}

/** Feedback this organization wrote about its partners. */
export function writtenRecords(
  written: readonly Review[],
  { collabs, partners, canonical }: Lookup,
): ReviewRecord[] {
  return written.map((review) => {
    const partner = partners.find((p) => p.id === review.partnerId);
    const collab = linked(
      collabs,
      review.partnerId,
      review.program,
      review.collaborationId,
    );
    return {
      id: review.id,
      tab: "Written",
      partner,
      partnerName: partner?.name ?? "Unknown partner",
      program: review.program ?? collab?.program ?? "",
      collaborationId: collab?.id,
      formats: formatsOf(collab?.scope, canonical),
      rating: review.rating,
      body: review.body,
      author: review.author,
      authorAffiliation: review.authorRole,
      date: review.createdAt,
    };
  });
}

/** Completed collaborations awaiting feedback, as To review records. */
export function pendingRecords(
  awaiting: readonly Collab[],
  { partners, canonical }: Omit<Lookup, "collabs">,
): ReviewRecord[] {
  return awaiting.map((collab) => {
    const partner = partners.find((p) => p.id === collab.partnerId);
    return {
      id: collab.id,
      tab: "To review",
      partner,
      partnerName: partner?.name ?? "Unknown partner",
      program: collab.program || "Untitled collaboration",
      collaborationId: collab.id,
      formats: formatsOf(collab.scope, canonical),
      date: collab.completedAt,
    };
  });
}

/** Average received rating (one decimal) and how many reviews it is based on. */
export function ratingSummary(records: readonly ReviewRecord[]) {
  const rated = records.filter(
    (record): record is ReviewRecord & { rating: number } =>
      typeof record.rating === "number" && Number.isFinite(record.rating),
  );
  if (!rated.length) return { average: null, count: 0 };
  const total = rated.reduce((sum, record) => sum + record.rating, 0);
  return { average: Math.round((total / rated.length) * 10) / 10, count: rated.length };
}

// ------------------------------------------------------------------ search

export function matchesReviewSearch(record: ReviewRecord, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    record.partnerName,
    record.program,
    record.author,
    record.authorAffiliation,
    record.body,
  ].some((field) => field?.toLowerCase().includes(q));
}

// ------------------------------------------------------------------- dates

/** Local calendar day (YYYY-MM-DD) of a stored date or ISO timestamp. */
export function dayKey(date: string | undefined): string | undefined {
  if (!date) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return toDayKey(parsed);
}

export function toDayKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Milliseconds for sorting; a bare day sorts at local midnight. */
function timeOf(date: string | undefined) {
  const key = dayKey(date);
  if (!key || !date) return undefined;
  const time = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).getTime()
    : new Date(date).getTime();
  return Number.isNaN(time) ? undefined : time;
}

/** "Dec 3, 2026", or undefined when no valid date was recorded. */
export function formatReviewDate(date: string | undefined) {
  const time = timeOf(date);
  if (time === undefined) return undefined;
  return new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export type DatePreset = { label: string; from: string; to: string };

/** Rolling ranges ending today. */
export function datePresets(today: Date = new Date()): DatePreset[] {
  const back = (days: number) => {
    const start = new Date(today);
    start.setDate(start.getDate() - days);
    return toDayKey(start);
  };
  const to = toDayKey(today);
  return [
    { label: "Last 7 days", from: back(7), to },
    { label: "Last 30 days", from: back(30), to },
    { label: "Last 90 days", from: back(90), to },
    { label: "Last 12 months", from: back(365), to },
  ];
}

/** Empty bounds are open; a range is valid when from ≤ to. */
export function isValidDateRange(from: string, to: string) {
  return !from || !to || from <= to;
}

// ----------------------------------------------------------------- filters

export type ReviewFilters = {
  ratings: number[];
  from: string;
  to: string;
  partners: string[];
  formats: string[];
};

export const emptyReviewFilters: ReviewFilters = {
  ratings: [],
  from: "",
  to: "",
  partners: [],
  formats: [],
};

export const hasDateFilter = (filters: ReviewFilters) =>
  Boolean(filters.from || filters.to);

/** Number of active filter categories. */
export function activeReviewFilterCount(filters: ReviewFilters) {
  return (
    (filters.ratings.length ? 1 : 0) +
    (hasDateFilter(filters) ? 1 : 0) +
    (filters.partners.length ? 1 : 0) +
    (filters.formats.length ? 1 : 0)
  );
}

/** Whole-star bucket a rating belongs to (1–5). */
export const starBucket = (rating: number) =>
  Math.min(5, Math.max(1, Math.round(rating)));

export function matchesReviewFilters(
  record: ReviewRecord,
  filters: ReviewFilters,
) {
  if (filters.ratings.length) {
    if (typeof record.rating !== "number") return false;
    if (!filters.ratings.includes(starBucket(record.rating))) return false;
  }
  if (hasDateFilter(filters)) {
    // Records without a recorded date can't be placed in a range.
    const key = dayKey(record.date);
    if (!key) return false;
    if (filters.from && key < filters.from) return false;
    if (filters.to && key > filters.to) return false;
  }
  if (filters.partners.length && !filters.partners.includes(record.partnerName))
    return false;
  if (
    filters.formats.length &&
    !record.formats.some((format) => filters.formats.includes(format))
  )
    return false;
  return true;
}

// ------------------------------------------------------------------ sorting

export const reviewSortOptions = [
  "Newest first",
  "Oldest first",
  "Highest rated",
  "Lowest rated",
  "Partner name A–Z",
] as const;
export const pendingSortOptions = [
  "Newest completed",
  "Oldest completed",
  "Partner name A–Z",
] as const;

export function sortOptionsFor(tab: ReviewTab): readonly string[] {
  return tab === "To review" ? pendingSortOptions : reviewSortOptions;
}

export const defaultSortFor = (tab: ReviewTab) => sortOptionsFor(tab)[0];

/**
 * Stable sort. Records without a recorded date keep their stored order after
 * the dated ones, whichever date direction is chosen.
 */
export function sortReviewRecords(
  records: readonly ReviewRecord[],
  sort: string,
): ReviewRecord[] {
  const indexed = records.map((record, index) => ({ record, index }));
  const byDate = (direction: 1 | -1) => (
    a: (typeof indexed)[number],
    b: (typeof indexed)[number],
  ) => {
    const ta = timeOf(a.record.date);
    const tb = timeOf(b.record.date);
    if (ta === undefined && tb === undefined) return a.index - b.index;
    if (ta === undefined) return 1;
    if (tb === undefined) return -1;
    return (ta - tb) * direction || a.index - b.index;
  };
  const newest = byDate(-1);
  const byRating = (direction: 1 | -1) => (
    a: (typeof indexed)[number],
    b: (typeof indexed)[number],
  ) => {
    const ra = a.record.rating;
    const rb = b.record.rating;
    if (ra === undefined && rb === undefined) return newest(a, b);
    if (ra === undefined) return 1;
    if (rb === undefined) return -1;
    return (ra - rb) * direction || newest(a, b);
  };
  const compare =
    sort === "Oldest first" || sort === "Oldest completed"
      ? byDate(1)
      : sort === "Highest rated"
        ? byRating(-1)
        : sort === "Lowest rated"
          ? byRating(1)
          : sort === "Partner name A–Z"
            ? (a: (typeof indexed)[number], b: (typeof indexed)[number]) =>
                a.record.partnerName.localeCompare(b.record.partnerName, "en", {
                  sensitivity: "base",
                }) || newest(a, b)
            : newest;
  return indexed.sort(compare).map(({ record }) => record);
}

/** Search, then filters, then sort: the list a tab shows. */
export function visibleReviewRecords(
  records: readonly ReviewRecord[],
  { query, filters, sort }: { query: string; filters: ReviewFilters; sort: string },
) {
  return sortReviewRecords(
    records.filter(
      (record) =>
        matchesReviewSearch(record, query) &&
        matchesReviewFilters(record, filters),
    ),
    sort,
  );
}

/** Sorted unique values for a filter's option list. */
export function optionValues(
  records: readonly ReviewRecord[],
  pick: (record: ReviewRecord) => readonly string[],
) {
  return [...new Set(records.flatMap(pick))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
}

export const ratingLabel = (stars: number) =>
  `${stars} ${stars === 1 ? "star" : "stars"}`;

/** Main-menu summary for the Rating category. */
export function ratingSummaryLabel(ratings: readonly number[]) {
  if (!ratings.length) return "All ratings";
  const sorted = [...ratings].sort((a, b) => b - a);
  return sorted.length === 1 ? ratingLabel(sorted[0]) : `${sorted.join(", ")} stars`;
}

/** Main-menu summary for a date category. */
export function dateSummaryLabel(
  filters: ReviewFilters,
  presets: readonly DatePreset[],
) {
  if (!hasDateFilter(filters)) return "Any date";
  const preset = presets.find(
    (p) => p.from === filters.from && p.to === filters.to,
  );
  if (preset) return preset.label;
  const from = formatReviewDate(filters.from);
  const to = formatReviewDate(filters.to);
  if (from && to) return `${from} – ${to}`;
  return from ? `From ${from}` : `Until ${to}`;
}

/** Main-menu summary for a multi-select category. */
export function listSummaryLabel(selected: readonly string[], all: string) {
  if (!selected.length) return all;
  return selected.length === 1 ? selected[0] : `${selected.length} selected`;
}
