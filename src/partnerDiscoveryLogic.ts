// Discover → Partners: search, filter, sort and showcase helpers.
// Kept free of React and CSS so the rules can be tested on their own.
// Type-only import keeps this module runnable by `node --test` directly.
import type { MediaItem, Partner } from "./data";

/** Maps a listed scope (e.g. "Silver Tier Package") to its filter format. */
export type Canonicalize = (scope: string) => string;
const same: Canonicalize = (scope) => scope;

export const partnerTypes = [
  "Companies",
  "Student organizations",
  "All partners",
] as const;
export type PartnerType = (typeof partnerTypes)[number];

export const sortOptions = [
  "Featured order",
  "Highest rated",
  "Name A–Z",
] as const;
export type SortOption = (typeof sortOptions)[number];

export type Refinements = {
  verified: boolean;
  industries: string[];
  formats: string[];
  /** Raw input text; "" means no bound. */
  minReach: string;
  maxReach: string;
};

export const emptyRefinements: Refinements = {
  verified: false,
  industries: [],
  formats: [],
  minReach: "",
  maxReach: "",
};

export const reachPresets = [
  { label: "Under 500", min: "0", max: "499" },
  { label: "500–1,999", min: "500", max: "1999" },
  { label: "2,000–4,999", min: "2000", max: "4999" },
  { label: "5,000+", min: "5000", max: "" },
] as const;

export function isPartnerType(value: string): value is PartnerType {
  return (partnerTypes as readonly string[]).includes(value);
}

/**
 * Only student organizations list a student reach today. Companies have no
 * "preferred audience size" field yet, so campus scale is hidden for them
 * rather than implying a company has a student population.
 */
export function reachApplies(type: string) {
  return type !== "Companies";
}

export function hasReach(filters: Refinements) {
  return filters.minReach !== "" || filters.maxReach !== "";
}

export function reachLabel(filters: Refinements) {
  const { minReach: min, maxReach: max } = filters;
  const n = (value: string) => Number(value).toLocaleString("en-US");
  if (!hasReach(filters)) return "Any student reach";
  if (min === "" || min === "0")
    return max === "" ? "Any student reach" : `Up to ${n(max)} students`;
  if (max === "") return `${n(min)}+ students`;
  return `${n(min)}–${n(max)} students`;
}

export function activeRefinementCount(filters: Refinements, type: string) {
  return (
    filters.industries.length +
    filters.formats.length +
    Number(filters.verified) +
    Number(reachApplies(type) && hasReach(filters))
  );
}

export function matchesType(partner: Partner, type: string) {
  if (type === "Companies") return partner.type === "Company";
  if (type === "Student organizations")
    return partner.type === "Student organization";
  return true;
}

export function matchesFormat(
  partner: Partner,
  format: string,
  canonical: Canonicalize = same,
) {
  return partner.formats.some((scope) => canonical(scope) === format);
}

export function matchesQuery(
  partner: Partner,
  query: string,
  canonical: Canonicalize = same,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    partner.name,
    partner.industry,
    partner.description,
    ...partner.formats,
    ...partner.formats.map(canonical),
  ]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function matchesReachRange(partner: Partner, filters: Refinements) {
  if (!hasReach(filters)) return true;
  const reach = partner.demoStudentReach;
  if (reach === undefined) return false;
  const { minReach: min, maxReach: max } = filters;
  return (
    (min === "" || reach >= Number(min)) && (max === "" || reach <= Number(max))
  );
}

export type DiscoveryQuery = {
  query: string;
  type: string;
  filters: Refinements;
  savedOnly: boolean;
  saved: readonly string[];
  canonical?: Canonicalize;
};

export function filterPartners(list: readonly Partner[], q: DiscoveryQuery) {
  const { filters, canonical = same } = q;
  return list.filter(
    (partner) =>
      // The saved collection shows every saved partner, whatever the type.
      (q.savedOnly
        ? q.saved.includes(partner.id)
        : matchesType(partner, q.type)) &&
      matchesQuery(partner, q.query, canonical) &&
      (!filters.verified || partner.verified) &&
      (!filters.industries.length ||
        filters.industries.includes(partner.industry)) &&
      (!filters.formats.length ||
        filters.formats.some((format) =>
          matchesFormat(partner, format, canonical),
        )) &&
      (!reachApplies(q.type) || matchesReachRange(partner, filters)),
  );
}

export function sortPartners(list: readonly Partner[], sort: string) {
  const sorted = [...list];
  if (sort === "Name A–Z") sorted.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "Highest rated") sorted.sort((a, b) => b.rating - a.rating);
  return sorted;
}

/** Industries present in the directory, in first-seen order. */
export function industryOptions(list: readonly Partner[]) {
  return [...new Set(list.map((partner) => partner.industry))];
}

export function resultHeading({
  savedOnly,
  query,
  refinements,
  typeChanged,
}: {
  savedOnly: boolean;
  query: string;
  refinements: number;
  typeChanged: boolean;
}) {
  if (savedOnly) return "Saved partners";
  if (query.trim()) return "Search results";
  if (refinements || typeChanged) return "Matching partners";
  return "Explore partners";
}

// ---------------------------------------------------------------------------
// Showcase media
// ---------------------------------------------------------------------------

export type PartnerMedia = MediaItem;

/** Derive artwork from real industry/focus data, never from sample ids. */
export function partnerCoverKind(
  partner: Pick<Partner, "industry"> & Partial<Pick<Partner, "description">>,
) {
  const industry = partner.industry.toLowerCase();
  if (/food|beverage|hospitality|nutrition/.test(industry)) return "food";
  if (/media|creativ|design|arts|communication/.test(industry)) return "media";
  if (/environment|sustainab|agricultur/.test(industry)) return "nature";
  if (
    /cloud/.test(industry) ||
    (/tech|software/.test(industry) &&
      /\bcloud\b/i.test(partner.description ?? ""))
  )
    return "cloud";
  if (/tech|software|comput|engineering|digital/.test(industry)) return "code";
  if (/educat|student|academic/.test(industry)) return "education";
  return "neutral";
}

/**
 * Promotional media from each partner's organization page, keyed by partner
 * id. The organization page has no media upload yet, so this is empty and
 * cards use generated, non-promotional covers. Add entries here (or replace this with the
 * organization-page data) once uploads exist.
 */
export const partnerMedia: Record<string, PartnerMedia[]> = {};

/** A featured video leads, then images, otherwise keeping upload order. */
export function mediaFor(partner: Partner, source = partnerMedia) {
  const media = source[partner.id] ?? [];
  return [
    ...media.filter((item) => item.type === "video"),
    ...media.filter((item) => item.type !== "video"),
  ];
}

// ---------------------------------------------------------------------------
// Sponsored placements ("More to discover")
// ---------------------------------------------------------------------------

/**
 * Future Pro-membership visibility benefit. Eligibility is decided by
 * Membership, which is not wired up yet, so these ids are DEMO placements
 * only. Paid visibility never changes ratings, reviews or verification.
 */
export const demoSponsoredPartnerIds = [
  "confidently",
  "saige",
  "wenfrys",
  "greensteps",
  "spotlight",
  "creativhive",
];

export function sponsoredPlacements(
  visible: readonly Partner[],
  {
    eligibleIds,
    savedOnly,
    targeted,
  }: { eligibleIds: readonly string[]; savedOnly: boolean; targeted: boolean },
) {
  // No placements inside Saved partners, or beside a targeted search/filter.
  if (savedOnly || targeted) return [];
  return eligibleIds
    .map((id) => visible.find((partner) => partner.id === id))
    .filter((partner): partner is Partner => Boolean(partner));
}
