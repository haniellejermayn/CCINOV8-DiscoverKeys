import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { partnershipFormats, type Opportunity, type Partner } from "./data";
import { DiscoverLayout, useDiscoverMode } from "./DiscoverLayout";
import { recentlySaved } from "./discoverLogic";
import {
  activeOpportunityRefinements,
  emptyOpportunityRefinements,
  filterOpportunities,
  matchesOpportunityQuery,
  matchesPostedBy,
  opportunityHeading,
  opportunitySortOptions,
  sortOpportunities,
  suggestedOpportunities,
  timingOptions,
  type OpportunityRefinements,
} from "./opportunityDiscoveryLogic";
import { OpportunitiesFilterPanel } from "./OpportunitiesFilterPanel";
import { OpportunityCompactCard, OpportunityFeedCard } from "./OpportunityShowcase";

export function OpportunitiesDiscovery({
  posts,
  ownId,
  partnerOf,
  ownFormats,
  saved,
  onToggleSave,
  onPost,
  onEdit,
  onProfile,
  onCollaborate,
}: {
  posts: readonly Opportunity[];
  ownId: string;
  partnerOf: (id: string) => Partner | undefined;
  /** The current organization's partnership formats, for suggestions. */
  ownFormats: readonly string[];
  /** Saved opportunity ids (separate from saved partners). */
  saved: readonly string[];
  onToggleSave: (id: string) => void;
  onPost: () => void;
  onEdit: (post: Opportunity) => void;
  onProfile: (partnerId: string) => void;
  onCollaborate: (post: Opportunity) => void;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<OpportunityRefinements>(
    emptyOpportunityRefinements,
  );
  const [sort, setSort] = useState<string>(opportunitySortOptions[0]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const mode = useDiscoverMode("discoverkeys-opportunities-view");
  const { view, savedOnly } = mode;

  // Posts whose organization is unknown cannot show an identity; skip them.
  const directory = posts.filter((post) => partnerOf(post.partnerId));
  const refinements = activeOpportunityRefinements(filters);
  const list = sortOpportunities(
    filterOpportunities(directory, {
      query,
      filters,
      savedOnly,
      saved,
      ownId,
      partnerOf,
    }),
    sort,
  );
  const targeted = Boolean(query.trim()) || refinements > 0;
  const suggestions = suggestedOpportunities(list, {
    formats: ownFormats,
    ownId,
    saved,
    savedOnly,
    targeted,
  });
  const savedPosts = recentlySaved(saved, directory);

  // Option counts reflect who posted and the current search.
  const scope = directory.filter((post) => {
    const poster = partnerOf(post.partnerId);
    return (
      matchesPostedBy(post, poster, filters.postedBy, ownId) &&
      matchesOpportunityQuery(post, poster, query)
    );
  });
  const optionCount = (kind: "formats" | "timings", value: string) =>
    scope.filter((post) => (kind === "formats" ? post.format : post.timing) === value)
      .length;
  const formats = [
    ...new Set([...partnershipFormats, ...directory.map((post) => post.format)]),
  ];

  const isSaved = (id: string) => saved.includes(id);
  const compact = (post: Opportunity, variant: "grid" | "wide" | "rail") => (
    <OpportunityCompactCard
      key={post.id}
      post={post}
      poster={partnerOf(post.partnerId)!}
      own={post.partnerId === ownId}
      variant={variant}
      saved={isSaved(post.id)}
      onToggleSave={() => onToggleSave(post.id)}
      onOpen={() => setDetailId(post.id)}
    />
  );
  const feed = (post: Opportunity, close?: () => void) => (
    <OpportunityFeedCard
      key={post.id}
      post={post}
      poster={partnerOf(post.partnerId)!}
      own={post.partnerId === ownId}
      saved={isSaved(post.id)}
      onToggleSave={() => onToggleSave(post.id)}
      onProfile={() => {
        close?.();
        onProfile(post.partnerId);
      }}
      onCollaborate={() => {
        close?.();
        onCollaborate(post);
      }}
      onEdit={() => {
        close?.();
        onEdit(post);
      }}
    />
  );
  const detail = detailId ? directory.find((post) => post.id === detailId) : undefined;

  return (
    <DiscoverLayout
      label="Opportunities"
      mode={mode}
      toolbarLabel="Search and filter opportunities"
      search={{
        value: query,
        onChange: setQuery,
        placeholder: "Search titles, organizers, campuses…",
        label: "Search opportunities",
      }}
      sort={{ options: opportunitySortOptions, value: sort, onChange: setSort }}
      filter={{
        count: refinements,
        render: ({ id, close }) => (
          <OpportunitiesFilterPanel
            id={id}
            filters={filters}
            onFilters={setFilters}
            formats={formats}
            timings={timingOptions(directory)}
            optionCount={optionCount}
            onClose={close}
          />
        ),
      }}
      saved={{ label: "Saved opportunities", count: savedPosts.length }}
      action={{
        label: "Post opportunity",
        icon: <Plus size={17} aria-hidden="true" />,
        onClick: onPost,
      }}
      heading={opportunityHeading({ savedOnly, query, refinements })}
      countText={`${list.length} ${list.length === 1 ? "opportunity" : "opportunities"} found`}
      resultsLabel="Opportunity results"
      results={list.map((post) => (view === "feed" ? feed(post) : compact(post, "grid")))}
      empty={{
        title: savedOnly
          ? savedPosts.length
            ? "No matching saved opportunities"
            : "No saved opportunities yet"
          : "No matching opportunities",
        text:
          savedOnly && !savedPosts.length
            ? "Save opportunities while you browse to collect them here."
            : "Try a broader search or remove a filter.",
        actionLabel:
          savedOnly && !savedPosts.length ? "Back to all opportunities" : "Clear filters",
        onAction: () => {
          setQuery("");
          setFilters(emptyOpportunityRefinements);
          if (savedOnly) mode.setSavedOnly(false);
        },
      }}
      hasFeedMedia={list.some((post) => (post.media?.length ?? 0) > 0)}
      savedRail={{
        title: "Saved opportunities",
        cards: savedPosts.map((post) => compact(post, "rail")),
        emptyTitle: "No saved opportunities yet",
        emptyText: "Save opportunities to find them here.",
      }}
      moreRail={{
        title: "More to discover",
        icon: <Sparkles size={16} aria-hidden="true" />,
        cards: suggestions.map((post) => compact(post, "rail")),
        wideCards: suggestions.map((post) => compact(post, "wide")),
      }}
    >
      {detail && (
        <DetailDialog onClose={() => setDetailId(null)}>
          {feed(detail, () => setDetailId(null))}
        </DetailDialog>
      )}
    </DiscoverLayout>
  );
}

function DetailDialog({
  onClose,
  children,
}: {
  onClose: () => void;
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
    </dialog>
  );
}
