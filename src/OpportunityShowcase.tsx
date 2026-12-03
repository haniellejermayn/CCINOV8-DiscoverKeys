// Opportunity-specific content for the shared Discover cards.
import { useId } from "react";
import { CalendarDays, Handshake, PencilLine, UsersRound } from "lucide-react";
import type { Opportunity, Partner } from "./data";
import {
  DiscoverCompactCard,
  DiscoverFeedCard,
  SaveButton,
  type CompactVariant,
} from "./DiscoverCards";
import { mediaThumbnail } from "./discoverLogic";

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
  onCollaborate,
  onEdit,
}: {
  post: Opportunity;
  poster: Partner;
  /** Posted by the organization using the workspace. */
  own: boolean;
  saved: boolean;
  onToggleSave: () => void;
  onProfile: () => void;
  onCollaborate: () => void;
  onEdit: () => void;
}) {
  const titleId = useId();
  return (
    <DiscoverFeedCard
      titleId={titleId}
      initials={poster.initials}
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
      details={<Facts post={post} />}
      actions={
        own ? (
          <button type="button" className="pd-btn pd-btn--primary" onClick={onEdit}>
            <PencilLine size={17} aria-hidden="true" />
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
            <button
              type="button"
              className="pd-btn pd-btn--primary pd-collab"
              onClick={onCollaborate}
            >
              <Handshake size={17} aria-hidden="true" />
              Collaborate
            </button>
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
  variant = "grid",
}: {
  post: Opportunity;
  poster: Partner;
  own: boolean;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  variant?: CompactVariant;
}) {
  const media = post.media ?? [];
  return (
    <DiscoverCompactCard
      toneKey={poster.id}
      variant={variant}
      label={own ? "Your post" : undefined}
      thumbnail={mediaThumbnail(media)}
      initials={poster.initials}
      excerpt={variant === "grid" ? post.description : undefined}
      openLabel={[
        `View ${post.title}`,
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
