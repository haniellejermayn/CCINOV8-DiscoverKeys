import { useMemo, useState } from "react";
import { canonicalFormat, partnershipFormats, type Partner } from "./data";
import { DiscoverLayout, useDiscoverMode } from "./DiscoverLayout";
import { recentlySaved } from "./discoverLogic";
import {
  activeRefinementCount,
  demoSponsoredPartnerIds,
  emptyRefinements,
  filterPartners,
  industryOptions,
  matchesFormat,
  matchesQuery,
  matchesType,
  mediaFor,
  resultHeading,
  sortOptions,
  sortPartners,
  sponsoredPlacements,
  type Refinements,
} from "./partnerDiscoveryLogic";
import { CompactCard, FeedCard } from "./PartnerShowcase";
import { PartnersFilterPanel } from "./PartnersFilterPanel";

/**
 * Sponsored placements are demo-only until Membership decides Pro
 * eligibility. They show in development builds and stay off in production.
 */
const SPONSORED_DEMO_ENABLED = import.meta.env.DEV;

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
  const mode = useDiscoverMode("discoverkeys-partners-view");
  const { view, savedOnly } = mode;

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
  const compact = (
    partner: Partner,
    variant: "grid" | "wide" | "rail",
    sponsored = false,
  ) => (
    <CompactCard
      key={partner.id}
      partner={partner}
      variant={variant}
      sponsored={sponsored}
      saved={isSaved(partner.id)}
      onToggleSave={() => onToggleSave(partner.id)}
      onOpen={() => onOpenProfile(partner)}
    />
  );

  return (
    <DiscoverLayout
      label="Partners"
      mode={mode}
      toolbarLabel="Search and filter partners"
      search={{
        value: query,
        onChange: setQuery,
        placeholder: "Search partners, industries or partnership formats…",
        label: "Search partners",
      }}
      sort={{ options: sortOptions, value: sort, onChange: setSort }}
      filter={{
        count: refinements,
        render: ({ id, close }) => (
          <PartnersFilterPanel
            id={id}
            filters={filters}
            onFilters={setFilters}
            type={type}
            onType={onTypeChange}
            industries={industryOptions(directory)}
            formats={partnershipFormats}
            optionCount={optionCount}
            onClose={close}
          />
        ),
      }}
      saved={{ label: "Saved partners", count: saved.length }}
      heading={resultHeading({
        savedOnly,
        query,
        refinements,
        typeChanged: type !== defaultType,
      })}
      countText={`${list.length} ${list.length === 1 ? "partner" : "partners"} found`}
      resultsLabel="Partner results"
      results={list.map((partner) =>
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
          compact(partner, "grid")
        ),
      )}
      empty={{
        title: savedOnly
          ? saved.length
            ? "No matching saved partners"
            : "No saved partners yet"
          : "No matching partners",
        text:
          savedOnly && !saved.length
            ? "Save partners while you browse to collect them here."
            : "Try a broader search or remove a filter.",
        actionLabel: savedOnly && !saved.length ? "Back to all partners" : "Clear filters",
        onAction: () => {
          setQuery("");
          setFilters(emptyRefinements);
          if (savedOnly) mode.setSavedOnly(false);
        },
      }}
      hasFeedMedia={list.some((partner) => mediaFor(partner).length > 0)}
      savedRail={{
        title: "Saved partners",
        cards: savedPartners.map((partner) => compact(partner, "rail")),
        emptyTitle: "No saved partners yet",
        emptyText: "Save partners to find them here.",
      }}
      moreRail={{
        title: "More to discover",
        cards: sponsors.map((partner) => compact(partner, "rail", true)),
        wideCards: sponsors.map((partner) => compact(partner, "wide", true)),
      }}
    />
  );
}
