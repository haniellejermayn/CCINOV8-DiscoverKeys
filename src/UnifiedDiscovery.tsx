// Discover: partners and opportunities in one feed or compact grid. The
// discovery type (All, Partners, Opportunities) works like a search category:
// it changes the results, filters, sort options, Saved and More to discover,
// while search text, filters and the view are kept.
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Briefcase,
  Layers,
  Megaphone,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";
import {
  canonicalFormat,
  partnershipFormats,
  type Opportunity,
  type Partner,
} from "./data";
import { DiscoverLayout, useDiscoverMode, type TypeOption } from "./DiscoverLayout";
import { recentlySaved } from "./discoverLogic";
import { DiscoveryFilterPanel, type OptionKind } from "./DiscoveryFilterPanel";
import {
  filterOpportunities,
  matchesOpportunityQuery,
  matchesPostedBy,
  opportunitySortOptions,
  sortOpportunities,
  suggestedOpportunities,
  timingOptions,
} from "./opportunityDiscoveryLogic";
import {
  OpportunityCompactCard,
  OpportunityFeedCard,
} from "./OpportunityShowcase";
import {
  demoSponsoredPartnerIds,
  filterPartners,
  industryOptions,
  matchesFormat,
  matchesQuery,
  matchesType,
  sortOptions as partnerSortOptions,
  sortPartners,
  sponsoredPlacements,
} from "./partnerDiscoveryLogic";
import { CompactCard, FeedCard } from "./PartnerShowcase";
import { DiscoveryActions } from "./DiscoveryActions";
import {
  allSortOptions,
  applicableFilterCount,
  clearApplicableFilters,
  combineResults,
  contactTarget,
  discoveryHeading,
  discoveryKindDetails,
  discoveryKinds,
  emptyDiscoveryFilters,
  filterCounts,
  interleave,
  isDiscoveryKind,
  opportunityItem,
  partnerItem,
  resultCountLabel,
  searchPlaceholders,
  type ContactTarget,
  type DiscoveryFilters,
  type DiscoveryItem,
  type DiscoveryKind,
} from "./unifiedDiscoveryLogic";

/**
 * Sponsored placements are demo-only until Membership decides Pro
 * eligibility. They show in development builds and stay off in production.
 */
const SPONSORED_DEMO_ENABLED = import.meta.env.DEV;

const kindIcons: Record<DiscoveryKind, ReactNode> = {
  All: <Layers size={16} aria-hidden="true" />,
  Partners: <UsersRound size={16} aria-hidden="true" />,
  Opportunities: <Briefcase size={16} aria-hidden="true" />,
};
const typeOptions: TypeOption[] = discoveryKinds.map((value) => ({
  value,
  detail: discoveryKindDetails[value],
  icon: kindIcons[value],
}));

const sortOptionsFor: Record<DiscoveryKind, readonly string[]> = {
  All: allSortOptions,
  Partners: partnerSortOptions,
  Opportunities: opportunitySortOptions,
};

type Variant = "feed" | "grid" | "wide" | "rail";

export function UnifiedDiscovery({
  kind,
  onKindChange,
  partners,
  posts,
  ownId,
  partnerOf,
  ownFormats,
  partnerType,
  defaultPartnerType,
  onPartnerTypeChange,
  savedPartners,
  onToggleSavePartner,
  savedOpportunities,
  onToggleSaveOpportunity,
  onOpenPartner,
  onOrganizerProfile,
  onContact,
  onEditPost,
  onRequestCollaboration,
  onCreatePost,
}: {
  kind: DiscoveryKind;
  onKindChange: (kind: DiscoveryKind) => void;
  partners: readonly Partner[];
  posts: readonly Opportunity[];
  /** The organization using the workspace. */
  ownId: string;
  partnerOf: (id: string) => Partner | undefined;
  /** The current organization's partnership formats, for suggestions. */
  ownFormats: readonly string[];
  partnerType: string;
  defaultPartnerType: string;
  onPartnerTypeChange: (type: string) => void;
  savedPartners: readonly string[];
  onToggleSavePartner: (id: string) => void;
  /** Saved opportunity ids, kept apart from saved partners. */
  savedOpportunities: readonly string[];
  onToggleSaveOpportunity: (id: string) => void;
  onOpenPartner: (partner: Partner) => void;
  onOrganizerProfile: (partnerId: string) => void;
  onContact: (target: ContactTarget) => void;
  onEditPost: (post: Opportunity) => void;
  onRequestCollaboration: (post: Opportunity) => void;
  /** Opens the existing post dialog; omit when the user can't post. */
  onCreatePost?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<DiscoveryFilters>(
    emptyDiscoveryFilters,
  );
  // Each type keeps its own sort, so only compatible options are offered.
  const [sorts, setSorts] = useState<Record<DiscoveryKind, string>>({
    All: allSortOptions[0],
    Partners: partnerSortOptions[0],
    Opportunities: opportunitySortOptions[0],
  });
  const [detailId, setDetailId] = useState<string | null>(null);
  const mode = useDiscoverMode("discoverkeys-partners-view");
  const { view, savedOnly } = mode;
  const showPartners = kind !== "Opportunities";
  const showOpportunities = kind !== "Partners";
  const mixed = kind === "All";

  const directory = useMemo(
    () => partners.filter((partner) => partner.id !== ownId),
    [partners, ownId],
  );
  // Posts whose organization is unknown cannot show an identity; skip them.
  const postDirectory = posts.filter((post) => partnerOf(post.partnerId));
  const toPostItem = (post: Opportunity) =>
    opportunityItem(post, partnerOf(post.partnerId)!);

  const partnerResults = showPartners
    ? sortPartners(
        filterPartners(directory, {
          query,
          type: partnerType,
          filters,
          savedOnly,
          saved: savedPartners,
          canonical: canonicalFormat,
        }),
        mixed ? "Featured order" : sorts.Partners,
      )
    : [];
  const opportunityResults = showOpportunities
    ? sortOpportunities(
        filterOpportunities(postDirectory, {
          query,
          filters,
          savedOnly,
          saved: savedOpportunities,
          ownId,
          partnerOf,
        }),
        mixed ? opportunitySortOptions[0] : sorts.Opportunities,
      )
    : [];
  const items = combineResults(
    partnerResults.map(partnerItem),
    opportunityResults.map(toPostItem),
    mixed ? sorts.All : "Featured order",
  );

  const refinements = applicableFilterCount(
    kind,
    filterCounts(filters, partnerType),
  );
  const targeted = Boolean(query.trim()) || refinements > 0;
  const sponsors = sponsoredPlacements(partnerResults, {
    eligibleIds: SPONSORED_DEMO_ENABLED ? demoSponsoredPartnerIds : [],
    savedOnly,
    targeted,
  });
  // Ordinary suggestions (never labelled Sponsored).
  const suggestions = suggestedOpportunities(opportunityResults, {
    formats: ownFormats,
    ownId,
    saved: savedOpportunities,
    savedOnly,
    targeted,
  });
  const more = interleave(
    sponsors.map(partnerItem),
    suggestions.map(toPostItem),
  );

  const savedPartnerItems = showPartners
    ? recentlySaved(savedPartners, directory).map(partnerItem)
    : [];
  const savedPostItems = showOpportunities
    ? recentlySaved(savedOpportunities, postDirectory).map(toPostItem)
    : [];
  const savedItems = interleave(savedPartnerItems, savedPostItems);

  // Option counts reflect the current type, partner type and search.
  const partnerScope = showPartners
    ? directory.filter(
        (partner) =>
          matchesType(partner, partnerType) &&
          matchesQuery(partner, query, canonicalFormat),
      )
    : [];
  const postScope = showOpportunities
    ? postDirectory.filter((post) => {
        const poster = partnerOf(post.partnerId);
        return (
          matchesPostedBy(post, poster, filters.postedBy, ownId) &&
          matchesOpportunityQuery(post, poster, query)
        );
      })
    : [];
  const optionCount = (option: OptionKind, value: string) =>
    option === "industries"
      ? partnerScope.filter((partner) => partner.industry === value).length
      : option === "timings"
        ? postScope.filter((post) => post.timing === value).length
        : partnerScope.filter((partner) =>
            matchesFormat(partner, value, canonicalFormat),
          ).length + postScope.filter((post) => post.format === value).length;
  const formats = [
    ...new Set([
      ...partnershipFormats,
      ...postDirectory.map((post) => post.format),
    ]),
  ];

  // Only designated (demo) placements are labelled Sponsored.
  const promoted = (item: DiscoveryItem) => ({
    sponsored:
      item.kind === "partner" &&
      sponsors.some((partner) => partner.id === item.partner.id),
  });

  const contact = (item: DiscoveryItem) => {
    const target = contactTarget(item, ownId);
    if (target) onContact(target);
  };

  const card = (
    item: DiscoveryItem,
    variant: Variant,
    { sponsored = false, close }: { sponsored?: boolean; close?: () => void } = {},
  ): ReactNode => {
    if (item.kind === "partner") {
      const { partner } = item;
      const props = {
        partner,
        saved: savedPartners.includes(partner.id),
        onToggleSave: () => onToggleSavePartner(partner.id),
        onOpen: () => onOpenPartner(partner),
        showKind: mixed,
      };
      return variant === "feed" ? (
        <FeedCard key={item.key} {...props} onContact={() => contact(item)} />
      ) : (
        <CompactCard
          key={item.key}
          {...props}
          variant={variant}
          sponsored={sponsored}
          withArtwork={view !== "feed"}
        />
      );
    }
    const { post, poster } = item;
    const props = {
      post,
      poster,
      own: post.partnerId === ownId,
      saved: savedOpportunities.includes(post.id),
      onToggleSave: () => onToggleSaveOpportunity(post.id),
      showKind: mixed,
    };
    return variant === "feed" ? (
      <OpportunityFeedCard
        key={item.key}
        {...props}
        onProfile={() => {
          close?.();
          onOrganizerProfile(post.partnerId);
        }}
        onContact={() => {
          close?.();
          contact(item);
        }}
        onCollaborate={() => setDetailId(post.id)}
        isDetail={Boolean(close)}
        onEdit={() => {
          close?.();
          onEditPost(post);
        }}
      />
    ) : (
      <OpportunityCompactCard
        key={item.key}
        {...props}
        variant={variant}
        withArtwork={view !== "feed"}
        onOpen={() => setDetailId(post.id)}
      />
    );
  };

  const detailPost = detailId
    ? postDirectory.find((post) => post.id === detailId)
    : undefined;
  const savedCount = savedPartnerItems.length + savedPostItems.length;
  const noun =
    kind === "Partners"
      ? "partners"
      : kind === "Opportunities"
        ? "opportunities"
        : "partners or opportunities";

  return (
    <DiscoverLayout
      label="Discover"
      mode={mode}
      toolbarLabel="Search and filter discovery results"
      discoveryType={{
        value: kind,
        options: typeOptions,
        onChange: (value) => isDiscoveryKind(value) && onKindChange(value),
      }}
      search={{
        value: query,
        onChange: setQuery,
        placeholders: searchPlaceholders[kind],
        label: `Search ${kind === "All" ? "partners and opportunities" : kind.toLowerCase()}`,
      }}
      sort={{
        options: sortOptionsFor[kind],
        value: sorts[kind],
        onChange: (value) => setSorts({ ...sorts, [kind]: value }),
      }}
      filter={{
        count: refinements,
        render: ({ id, close }) => (
          <DiscoveryFilterPanel
            id={id}
            kind={kind}
            filters={filters}
            onFilters={setFilters}
            partnerType={partnerType}
            onPartnerType={onPartnerTypeChange}
            industries={industryOptions(directory)}
            formats={formats}
            timings={timingOptions(postDirectory)}
            optionCount={optionCount}
            onClose={close}
          />
        ),
      }}
      saved={{ label: "Saved", count: savedCount }}
      heading={discoveryHeading({
        kind,
        savedOnly,
        query,
        refinements,
        typeChanged: partnerType !== defaultPartnerType,
      })}
      countText={resultCountLabel(kind, items.length)}
      resultsLabel="Discovery results"
      results={items.map((item) => card(item, view === "feed" ? "feed" : "grid"))}
      empty={{
        title: savedOnly
          ? savedCount
            ? "No matching saved items"
            : `No saved ${noun} yet`
          : "No matching results",
        text:
          savedOnly && !savedCount
            ? `Save ${noun} while you browse to collect them here.`
            : "Try a broader search or remove a filter.",
        actionLabel:
          savedOnly && !savedCount ? "Back to discovery" : "Clear filters",
        onAction: () => {
          setQuery("");
          setFilters(clearApplicableFilters(filters, kind));
          if (savedOnly) mode.setSavedOnly(false);
        },
      }}
      hasFeedMedia={items.length > 0}
      createPost={onCreatePost}
      savedRail={{
        title: "Saved",
        cards: savedItems.map((item) => card(item, "rail")),
        emptyTitle: "Nothing saved yet",
        emptyText: `Save ${noun} to find them here.`,
      }}
      moreRail={{
        title: "More to discover",
        icon:
          kind === "Opportunities" || !sponsors.length ? (
            <Sparkles size={16} aria-hidden="true" />
          ) : (
            <Megaphone size={16} aria-hidden="true" />
          ),
        cards: more.map((item) => card(item, "rail", promoted(item))),
        wideCards: more.map((item) => card(item, "wide", promoted(item))),
      }}
    >
      {detailPost && (
        <DetailDialog
          onClose={() => setDetailId(null)}
          recipient={`${partnerOf(detailPost.partnerId)!.name} about ${detailPost.title}`}
          contact={() => {
            setDetailId(null);
            contact(toPostItem(detailPost));
          }}
          request={
            detailPost.partnerId === ownId
              ? undefined
              : () => {
                  setDetailId(null);
                  onRequestCollaboration(detailPost);
                }
          }
        >
          {card(toPostItem(detailPost), "feed", {
            close: () => setDetailId(null),
          })}
        </DetailDialog>
      )}
    </DiscoverLayout>
  );
}

function DetailDialog({
  onClose,
  recipient,
  contact,
  request,
  children,
}: {
  onClose: () => void;
  recipient: string;
  contact: () => void;
  /** Opens the separate, formal collaboration request for this post. */
  request?: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const backdropPointerDown = useRef(false);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const opener = document.activeElement as HTMLElement | null;
    el.showModal();
    return () => {
      el.close();
      opener?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="pd-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdropPointerDown.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropPointerDown.current && event.target === event.currentTarget)
          onClose();
      }}
    >
      <header className="pd-dialog__head">
        <h2 id={titleId}>Opportunity details</h2>
        <button
          type="button"
          className="pd-panel-icon"
          aria-label="Close opportunity details"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      {children}
      {request && (
        <footer className="pd-dialog__foot">
          <DiscoveryActions
            recipient={recipient}
            onContact={contact}
            onCollaborate={request}
          />
        </footer>
      )}
    </dialog>
  );
}
