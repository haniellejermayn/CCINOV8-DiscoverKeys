// Discover → Opportunities: search, filter, sort and suggestion rules.
// Kept free of React, CSS and runtime imports so `node --test` can load it.
// Every filter reads a field the opportunity already stores: who posted it,
// its partnership format, its timing text and its audience text.
import type { Opportunity, Partner } from "./data";

export type PartnerLookup = (id: string) => Partner | undefined;

export const postedByOptions = [
  "All organizations",
  "Student organizations",
  "Companies",
  "My posts",
] as const;

/**
 * "Latest posted" uses the publish time stored on posts made in this browser.
 * Seeded sample posts have no publish time, so they keep their listed order
 * after them.
 */
export const opportunitySortOptions = [
  "Latest posted",
  "Earliest event date",
  "Latest event date",
  "Title A–Z",
] as const;

export type OpportunityRefinements = {
  postedBy: string;
  formats: string[];
  /** Selected timing values, e.g. "March 2027". */
  timings: string[];
  /** Raw input text; "" means no bound. */
  minAudience: string;
  maxAudience: string;
};

export const emptyOpportunityRefinements: OpportunityRefinements = {
  postedBy: "All organizations",
  formats: [],
  timings: [],
  minAudience: "",
  maxAudience: "",
};

export const audiencePresets = [
  { label: "Under 50", min: "0", max: "49" },
  { label: "50–199", min: "50", max: "199" },
  { label: "200–999", min: "200", max: "999" },
  { label: "1,000+", min: "1000", max: "" },
] as const;

export function hasAudienceRange(filters: OpportunityRefinements) {
  return filters.minAudience !== "" || filters.maxAudience !== "";
}

export function activeOpportunityRefinements(filters: OpportunityRefinements) {
  return (
    Number(filters.postedBy !== emptyOpportunityRefinements.postedBy) +
    filters.formats.length +
    filters.timings.length +
    Number(hasAudienceRange(filters))
  );
}

export function audienceRangeLabel(filters: OpportunityRefinements) {
  const { minAudience: min, maxAudience: max } = filters;
  const n = (value: string) => Number(value).toLocaleString("en-US");
  if (!hasAudienceRange(filters)) return "Any audience size";
  if (min === "" || min === "0")
    return max === "" ? "Any audience size" : `Up to ${n(max)} people`;
  if (max === "") return `${n(min)}+ people`;
  return `${n(min)}–${n(max)} people`;
}

/**
 * The size stated at the start of a post's audience text:
 * "180 student builders" → 180–180, "40–60 students" → 40–60,
 * "1,100 students · Three venues" → 1100–1100. No number → undefined.
 */
export function audienceSize(audience: string) {
  const match = /(\d[\d,]*)(?:\s*(?:–|-|to)\s*(\d[\d,]*))?/.exec(audience);
  if (!match) return undefined;
  const low = Number(match[1].replace(/,/g, ""));
  const high = match[2] ? Number(match[2].replace(/,/g, "")) : low;
  if (!Number.isFinite(low) || !Number.isFinite(high)) return undefined;
  return { min: Math.min(low, high), max: Math.max(low, high) };
}

export function matchesAudienceRange(
  post: Opportunity,
  filters: OpportunityRefinements,
) {
  if (!hasAudienceRange(filters)) return true;
  const size = audienceSize(post.audience);
  if (!size) return false;
  const { minAudience: min, maxAudience: max } = filters;
  return (
    (min === "" || size.max >= Number(min)) &&
    (max === "" || size.min <= Number(max))
  );
}

const months = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

/**
 * A sortable month key for timing text such as "March 2027", "Mar 2027" or
 * "2027-03". Free-form timing ("Spring term") has no key and sorts last.
 */
export function eventMonthKey(timing: string) {
  const iso = /\b(\d{4})-(\d{1,2})\b/.exec(timing);
  if (iso) return Number(iso[1]) * 12 + Number(iso[2]) - 1;
  const named = /\b([a-z]{3})[a-z]*\.?\s+(\d{4})\b/i.exec(timing);
  if (!named) return undefined;
  const month = months.indexOf(named[1].toLowerCase());
  return month < 0 ? undefined : Number(named[2]) * 12 + month;
}

export function matchesPostedBy(
  post: Opportunity,
  poster: Partner | undefined,
  postedBy: string,
  ownId: string,
) {
  if (postedBy === "My posts") return post.partnerId === ownId;
  if (postedBy === "Companies") return poster?.type === "Company";
  if (postedBy === "Student organizations")
    return poster?.type === "Student organization";
  return true;
}

export function matchesOpportunityQuery(
  post: Opportunity,
  poster: Partner | undefined,
  query: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    post.title,
    post.description,
    post.format,
    post.timing,
    post.audience,
    poster?.name,
    poster?.industry,
    poster?.type,
  ]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export type OpportunityQuery = {
  query: string;
  filters: OpportunityRefinements;
  savedOnly: boolean;
  saved: readonly string[];
  ownId: string;
  partnerOf: PartnerLookup;
};

export function filterOpportunities(
  list: readonly Opportunity[],
  q: OpportunityQuery,
) {
  const { filters } = q;
  return list.filter((post) => {
    const poster = q.partnerOf(post.partnerId);
    return (
      (!q.savedOnly || q.saved.includes(post.id)) &&
      matchesPostedBy(post, poster, filters.postedBy, q.ownId) &&
      matchesOpportunityQuery(post, poster, q.query) &&
      (!filters.formats.length || filters.formats.includes(post.format)) &&
      (!filters.timings.length || filters.timings.includes(post.timing)) &&
      matchesAudienceRange(post, filters)
    );
  });
}

export function sortOpportunities(list: readonly Opportunity[], sort: string) {
  const indexed = list.map((post, index) => ({ post, index }));
  const byEvent = (direction: 1 | -1) =>
    indexed.sort((a, b) => {
      const ka = eventMonthKey(a.post.timing);
      const kb = eventMonthKey(b.post.timing);
      if (ka === undefined || kb === undefined)
        return ka === kb ? a.index - b.index : ka === undefined ? 1 : -1;
      return (ka - kb) * direction || a.index - b.index;
    });
  if (sort === "Earliest event date") byEvent(1);
  else if (sort === "Latest event date") byEvent(-1);
  else if (sort === "Title A–Z")
    indexed.sort((a, b) => a.post.title.localeCompare(b.post.title));
  else
    indexed.sort((a, b) => {
      const ta = a.post.postedAt ?? "";
      const tb = b.post.postedAt ?? "";
      if (ta && tb && ta !== tb) return ta < tb ? 1 : -1;
      if (Boolean(ta) !== Boolean(tb)) return ta ? -1 : 1;
      return a.index - b.index;
    });
  return indexed.map(({ post }) => post);
}

/** Timing values present in the list, in event order (free-form text last). */
export function timingOptions(list: readonly Opportunity[]) {
  const unique = [...new Set(list.map((post) => post.timing).filter(Boolean))];
  return unique
    .map((timing, index) => ({ timing, index, key: eventMonthKey(timing) }))
    .sort((a, b) =>
      a.key === undefined || b.key === undefined
        ? a.key === b.key
          ? a.index - b.index
          : a.key === undefined
            ? 1
            : -1
        : a.key - b.key,
    )
    .map(({ timing }) => timing);
}

export function opportunityHeading({
  savedOnly,
  query,
  refinements,
}: {
  savedOnly: boolean;
  query: string;
  refinements: number;
}) {
  if (savedOnly) return "Saved opportunities";
  if (query.trim()) return "Search results";
  if (refinements) return "Matching opportunities";
  return "Explore opportunities";
}

/**
 * Generated cover theme for an opportunity without media, read from its
 * partnership format (then its title). `palette` reuses the soft industry
 * palettes of partner covers; `art` picks the illustration.
 */
export function opportunityCoverTheme(
  post: Pick<Opportunity, "format"> & Partial<Pick<Opportunity, "title">>,
) {
  const text = `${post.format} ${post.title ?? ""}`.toLowerCase();
  if (/hackathon|challenge|competition|buildathon|pitch|case/.test(text))
    return { art: "challenge", palette: "media" } as const;
  if (/keynote|speaker|talk|panel|seminar/.test(text))
    return { art: "talk", palette: "code" } as const;
  if (/workshop|training|lab|mentor|class|studio/.test(text))
    return { art: "workshop", palette: "education" } as const;
  if (/sampling|in-kind|product|booth/.test(text))
    return { art: "product", palette: "food" } as const;
  if (/grant|sponsor|tier|fund/.test(text))
    return { art: "sponsorship", palette: "nature" } as const;
  return { art: "event", palette: "neutral" } as const;
}

/**
 * "More to discover": other organizations' posts in a format the current
 * organization lists among its partnership formats. These are suggestions,
 * not paid placements, so they are never labelled as sponsored. Like
 * sponsored partners, they stay out of Saved and targeted searches.
 */
export function suggestedOpportunities(
  visible: readonly Opportunity[],
  {
    formats,
    ownId,
    saved,
    savedOnly,
    targeted,
  }: {
    formats: readonly string[];
    ownId: string;
    saved: readonly string[];
    savedOnly: boolean;
    targeted: boolean;
  },
) {
  if (savedOnly || targeted) return [];
  return visible.filter(
    (post) =>
      post.partnerId !== ownId &&
      !saved.includes(post.id) &&
      formats.includes(post.format),
  );
}
