// Discover: one results model for partners and opportunities.
// Kept free of React, CSS and runtime imports so `node --test` can load it.
// Partner- and opportunity-specific matching stays in their own modules; this
// file decides how the two lists combine, which filters apply in each
// discovery type, and how cards are labelled and contacted.
import type { Opportunity, Partner } from "./data";

export const discoveryKinds = ["All", "Partners", "Opportunities"] as const;
export type DiscoveryKind = (typeof discoveryKinds)[number];

export const discoveryKindDetails: Record<DiscoveryKind, string> = {
  All: "Partners and opportunities",
  Partners: "Potential collaborators",
  Opportunities: "Specific partnership opportunities",
};

export function isDiscoveryKind(value: string): value is DiscoveryKind {
  return (discoveryKinds as readonly string[]).includes(value);
}

export type DiscoveryItem =
  | { kind: "partner"; key: string; partner: Partner }
  | { kind: "opportunity"; key: string; post: Opportunity; poster: Partner };

/**
 * Partners and opportunities keep their own ids. Keys carry the content type
 * so a partner and an opportunity that share an id never collide.
 */
export const itemKey = (kind: DiscoveryItem["kind"], id: string) =>
  `${kind}:${id}`;

export const partnerItem = (partner: Partner): DiscoveryItem => ({
  kind: "partner",
  key: itemKey("partner", partner.id),
  partner,
});

export const opportunityItem = (
  post: Opportunity,
  poster: Partner,
): DiscoveryItem => ({
  kind: "opportunity",
  key: itemKey("opportunity", post.id),
  post,
  poster,
});

export const itemName = (item: DiscoveryItem) =>
  item.kind === "partner" ? item.partner.name : item.post.title;

/**
 * Deterministic proportional interleave: each list keeps its own order and
 * the two are spread evenly, so neither type is pushed to the end.
 * 4 partners + 2 opportunities → P O P P O P.
 */
export function interleave<T>(first: readonly T[], second: readonly T[]) {
  const total = first.length + second.length;
  const out: T[] = [];
  let a = 0;
  let b = 0;
  for (let index = 0; index < total; index++) {
    // Take from `first` while it is behind its fair share of the output.
    const firstDue = a < first.length &&
      (b >= second.length ||
        (a + 0.5) / first.length <= (b + 0.5) / second.length);
    out.push(firstDue ? first[a++] : second[b++]);
  }
  return out;
}

export const allSortOptions = ["Featured order", "Name A–Z"] as const;

/**
 * Combine already filtered and sorted lists for the All view. Featured order
 * interleaves the two types; Name A–Z sorts partner names and opportunity
 * titles together.
 */
export function combineResults(
  partners: readonly DiscoveryItem[],
  opportunities: readonly DiscoveryItem[],
  sort: string,
) {
  if (sort === "Name A–Z")
    return [...partners, ...opportunities].sort((a, b) =>
      itemName(a).localeCompare(itemName(b)),
    );
  return interleave(partners, opportunities);
}

/** Which discovery types a filter group affects. */
export type FilterScope = "shared" | "partners" | "opportunities";

/**
 * Every Discover filter in one place. Partnership formats are shared; the
 * rest belong to one content type and never remove the other type's results.
 * Partner type stays with the app (it defaults per profile).
 */
export type DiscoveryFilters = {
  // Shared
  formats: string[];
  // Partners only
  verified: boolean;
  industries: string[];
  minReach: string;
  maxReach: string;
  // Opportunities only
  postedBy: string;
  timings: string[];
  minAudience: string;
  maxAudience: string;
};

export const emptyDiscoveryFilters: DiscoveryFilters = {
  formats: [],
  verified: false,
  industries: [],
  minReach: "",
  maxReach: "",
  postedBy: "All organizations",
  timings: [],
  minAudience: "",
  maxAudience: "",
};

/** Active filters per scope. Campus scale never applies to companies. */
export function filterCounts(
  filters: DiscoveryFilters,
  partnerType: string,
): Record<FilterScope, number> {
  return {
    shared: filters.formats.length,
    partners:
      Number(filters.verified) +
      filters.industries.length +
      Number(
        partnerType !== "Companies" &&
          (filters.minReach !== "" || filters.maxReach !== ""),
      ),
    opportunities:
      Number(filters.postedBy !== emptyDiscoveryFilters.postedBy) +
      filters.timings.length +
      Number(filters.minAudience !== "" || filters.maxAudience !== ""),
  };
}

/** "Clear all" clears what applies to the current type and keeps the rest. */
export function clearApplicableFilters(
  filters: DiscoveryFilters,
  kind: DiscoveryKind,
): DiscoveryFilters {
  const e = emptyDiscoveryFilters;
  return {
    formats: [],
    ...(scopeApplies("partners", kind)
      ? {
          verified: e.verified,
          industries: e.industries,
          minReach: e.minReach,
          maxReach: e.maxReach,
        }
      : {
          verified: filters.verified,
          industries: filters.industries,
          minReach: filters.minReach,
          maxReach: filters.maxReach,
        }),
    ...(scopeApplies("opportunities", kind)
      ? {
          postedBy: e.postedBy,
          timings: e.timings,
          minAudience: e.minAudience,
          maxAudience: e.maxAudience,
        }
      : {
          postedBy: filters.postedBy,
          timings: filters.timings,
          minAudience: filters.minAudience,
          maxAudience: filters.maxAudience,
        }),
  };
}

export function scopeApplies(scope: FilterScope, kind: DiscoveryKind) {
  if (scope === "shared" || kind === "All") return true;
  return kind === "Partners" ? scope === "partners" : scope === "opportunities";
}

/** Active filters that change the current results, by scope. */
export function applicableFilterCount(
  kind: DiscoveryKind,
  counts: Record<FilterScope, number>,
) {
  return (Object.keys(counts) as FilterScope[]).reduce(
    (sum, scope) => sum + (scopeApplies(scope, kind) ? counts[scope] : 0),
    0,
  );
}

export function discoveryHeading({
  kind,
  savedOnly,
  query,
  refinements,
  typeChanged,
}: {
  kind: DiscoveryKind;
  savedOnly: boolean;
  query: string;
  refinements: number;
  /** The partner type differs from the profile's default (Partners/All). */
  typeChanged: boolean;
}) {
  if (savedOnly) return "Saved";
  if (query.trim()) return "Search results";
  if (refinements || (typeChanged && kind !== "Opportunities"))
    return "Matching results";
  if (kind === "Partners") return "Explore partners";
  if (kind === "Opportunities") return "Explore opportunities";
  return "Explore";
}

export function resultCountLabel(kind: DiscoveryKind, count: number) {
  const [one, many] =
    kind === "Partners"
      ? ["partner", "partners"]
      : kind === "Opportunities"
        ? ["opportunity", "opportunities"]
        : ["result", "results"];
  return `${count} ${count === 1 ? one : many} found`;
}

/** Search placeholders from longest to shortest; the toolbar picks one that fits. */
export const searchPlaceholders: Record<DiscoveryKind, readonly string[]> = {
  All: [
    "Search partners, opportunities, industries, campuses…",
    "Search partners and opportunities…",
    "Search…",
  ],
  Partners: [
    "Search partners, industries or partnership formats…",
    "Search partners…",
    "Search…",
  ],
  Opportunities: [
    "Search titles, organizers, campuses…",
    "Search opportunities…",
    "Search…",
  ],
};

export type ContactTarget = {
  partnerId: string;
  /** Prefilled message that keeps the opportunity as context. */
  draft?: string;
};

/**
 * Who Contact messages, and with what context. An opportunity routes to the
 * organization that posted it; your own post has no one to contact.
 */
export function contactTarget(
  item: DiscoveryItem,
  ownId: string,
): ContactTarget | null {
  if (item.kind === "partner")
    return item.partner.id === ownId ? null : { partnerId: item.partner.id };
  if (item.post.partnerId === ownId) return null;
  return {
    partnerId: item.post.partnerId,
    draft: `Hi ${item.poster.name}, I’m interested in your opportunity “${item.post.title}”. `,
  };
}
