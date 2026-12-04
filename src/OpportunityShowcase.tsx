// Opportunity-specific content for the shared Discover cards.
import { useId } from "react";
import {
  CalendarDays,
  Handshake,
  Pencil,
  UsersRound,
} from "lucide-react";
import type { Opportunity, Partner } from "./data";
import { DiscoveryActions } from "./DiscoveryActions";
import {
  DiscoverCompactCard,
  DiscoverFeedCard,
  KindTag,
  SaveButton,
  type CompactVariant,
} from "./DiscoverCards";
import {
  CoverArtwork,
  OpportunityFallbackCover,
  opportunityCoverArt,
} from "./DiscoverFallbackCover";
import { mediaThumbnail } from "./discoverLogic";
import { opportunityCoverTheme } from "./opportunityDiscoveryLogic";

const opportunityNoun = ["opportunity", "opportunities"] as const;

/** Format, timing and audience on one wrapping line of quiet facts. */
function Facts({ post }: { post: Opportunity }) {
  return (
    <ul className="pd-facts" role="list" aria-label="Opportunity details">
      <li>
        <Handshake size={15} aria-hidden="true" />
        <span className="pd-visually-hidden">Format: </span>
        {post.format}
      </li>
      {post.timing && (
        <li>
          <CalendarDays size={15} aria-hidden="true" />
          <span className="pd-visually-hidden">When: </span>
          {post.timing}
        </li>
      )}
      {post.audience && (
        <li>
          <UsersRound size={15} aria-hidden="true" />
          <span className="pd-visually-hidden">Audience: </span>
          {post.audience}
        </li>
      )}
    </ul>
  );
}

export function OpportunityFeedCard({
  post,
  poster,
  own,
  saved,
  onToggleSave,
  onProfile,
  onContact,
  onCollaborate,
  isDetail = false,
  onEdit,
  showKind = false,
}: {
  post: Opportunity;
  poster: Partner;
  /** Posted by the organization using the workspace. */
  own: boolean;
  saved: boolean;
  onToggleSave: () => void;
  onProfile: () => void;
  /** Opens a conversation with the organizer, with this post as context. */
  onContact: () => void;
  onCollaborate: () => void;
  /** Detail actions live together in the dialog footer. */
  isDetail?: boolean;
  onEdit: () => void;
  showKind?: boolean;
}) {
  const titleId = useId();
  return (
    <DiscoverFeedCard
      titleId={titleId}
      initials={poster.initials}
      kindTag={showKind ? <KindTag kind="opportunity" /> : undefined}
      title={post.title}
      subtitle={
        <>
          <button
            type="button"
            className="pd-orglink"
            title={own ? "View your organization page" : "View partner profile"}
            onClick={onProfile}
          >
            {poster.name}
          </button>
          <span className="pd-orgtype"> · {poster.type}</span>
        </>
      }
      aside={own ? <span className="pd-own">Your post</span> : undefined}
      lead={post.description}
      media={post.media ?? []}
      mediaLabel={post.title}
      fallbackMedia={<OpportunityFallbackCover post={post} poster={poster} />}
      details={<Facts post={post} />}
      actions={
        own ? (
          <button type="button" className="pd-btn pd-btn--primary" onClick={onEdit}>
            <Pencil size={17} aria-hidden="true" />
            Edit post
          </button>
        ) : (
          <>
            <SaveButton
              name={post.title}
              noun={opportunityNoun}
              saved={saved}
              onToggle={onToggleSave}
            />
            {!isDetail && (
              <DiscoveryActions
                recipient={`${poster.name} about ${post.title}`}
                onContact={onContact}
                onCollaborate={onCollaborate}
              />
            )}
          </>
        )
      }
    />
  );
}

export function OpportunityCompactCard({
  post,
  poster,
  own,
  saved,
  onToggleSave,
  onOpen,
  showKind = false,
  variant = "grid",
  withArtwork = true,
}: {
  post: Opportunity;
  poster: Partner;
  own: boolean;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  showKind?: boolean;
  variant?: CompactVariant;
  /** Feed-cover artwork on photo-less cards (Compact view only). */
  withArtwork?: boolean;
}) {
  const media = post.media ?? [];
  return (
    <DiscoverCompactCard
      toneKey={poster.id}
      coverKind={opportunityCoverTheme(post).palette}
      artwork={
        withArtwork ? (
          <CoverArtwork art={opportunityCoverArt(post).art} />
        ) : undefined
      }
      variant={variant}
      kindTag={
        showKind ? (
          <KindTag kind="opportunity" iconOnly={variant === "rail"} />
        ) : undefined
      }
      label={own ? "Your post" : undefined}
      thumbnail={mediaThumbnail(media)}
      initials={poster.initials}
      excerpt={variant === "grid" ? post.description : undefined}
      openLabel={[
        `View ${post.title}`,
        showKind && "opportunity",
        `posted by ${poster.name}`,
        post.format,
        post.timing,
        own && "your post",
      ]
        .filter(Boolean)
        .join(", ")}
      onOpen={onOpen}
      save={
        own ? undefined : (
          <SaveButton
            name={post.title}
            noun={opportunityNoun}
            saved={saved}
            onToggle={onToggleSave}
            className="pd-compact__save"
            iconOnly={variant === "rail"}
          />
        )
      }
      name={<span className="pd-clamp">{post.title}</span>}
      sub={poster.name}
      trailing={
        <span className="pd-when">
          <strong>{post.timing}</strong>
          <small>{post.format}</small>
        </span>
      }
    />
  );
}
