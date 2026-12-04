// Partner-specific content for the shared Discover cards.
import { useId } from "react";
import { BadgeCheck, Handshake, Star } from "lucide-react";
import type { Partner } from "./data";
import {
  DiscoverCompactCard,
  DiscoverFeedCard,
  SaveButton,
  type CompactVariant,
} from "./DiscoverCards";
import { mediaThumbnail } from "./discoverLogic";
import { mediaFor, partnerCoverKind } from "./partnerDiscoveryLogic";
import { PartnerFallbackCover } from "./PartnerFallbackCover";

const partnerNoun = ["partner", "partners"] as const;

function Verified({ size = 16 }: { size?: number }) {
  return (
    <span className="pd-verified" title="Verified partner">
      <BadgeCheck size={size} role="img" aria-label="Verified partner" />
    </span>
  );
}

function Rating({ partner, compact }: { partner: Partner; compact?: boolean }) {
  if (!partner.reviews)
    return <span className="pd-rating pd-rating--none">No reviews yet</span>;
  return (
    <span
      className="pd-rating"
      aria-label={`${partner.rating} out of 5 from ${partner.reviews} ${partner.reviews === 1 ? "review" : "reviews"}`}
    >
      <Star size={15} className="pd-star" aria-hidden="true" />
      <strong>{partner.rating.toFixed(1)}</strong>
      {compact ? (
        <small aria-hidden="true">{partner.reviews} reviews</small>
      ) : (
        <span aria-hidden="true">({partner.reviews} reviews)</span>
      )}
    </span>
  );
}

export function FeedCard({
  partner,
  saved,
  onToggleSave,
  onOpen,
  onCollaborate,
  mediaFit,
}: {
  partner: Partner;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  onCollaborate: () => void;
  mediaFit?: string;
}) {
  const titleId = useId();
  return (
    <DiscoverFeedCard
      titleId={titleId}
      initials={partner.initials}
      title={
        <>
          <button type="button" className="pd-namebtn" onClick={onOpen}>
            {partner.name}
          </button>
          {partner.verified && <Verified />}
        </>
      }
      subtitle={partner.industry}
      aside={<Rating partner={partner} />}
      lead={partner.description}
      media={mediaFor(partner)}
      mediaLabel={partner.name}
      mediaFit={mediaFit}
      fallbackMedia={<PartnerFallbackCover partner={partner} />}
      details={
        partner.formats.length > 0 && (
          <div className="pd-feedcard__interests">
            <p className="pd-taglabel">Partnership interests</p>
            <ul className="pd-tags" role="list">
              {partner.formats.map((format) => (
                <li key={format} className="pd-tag">
                  {format}
                </li>
              ))}
            </ul>
          </div>
        )
      }
      actions={
        <>
          <SaveButton
            name={partner.name}
            noun={partnerNoun}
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
      }
    />
  );
}

export function CompactCard({
  partner,
  saved,
  onToggleSave,
  onOpen,
  sponsored = false,
  variant = "grid",
}: {
  partner: Partner;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  sponsored?: boolean;
  variant?: CompactVariant;
}) {
  return (
    <DiscoverCompactCard
      toneKey={partner.id}
      coverKind={partnerCoverKind(partner)}
      variant={variant}
      sponsored={sponsored}
      label={sponsored ? "Sponsored" : undefined}
      thumbnail={mediaThumbnail(mediaFor(partner))}
      initials={partner.initials}
      openLabel={[
        `View ${partner.name}`,
        sponsored && "sponsored",
        partner.industry,
        partner.verified && "verified",
        partner.reviews
          ? `rated ${partner.rating.toFixed(1)} from ${partner.reviews} reviews`
          : "no reviews yet",
      ]
        .filter(Boolean)
        .join(", ")}
      onOpen={onOpen}
      save={
        <SaveButton
          name={partner.name}
          noun={partnerNoun}
          saved={saved}
          onToggle={onToggleSave}
          className="pd-compact__save"
          iconOnly={variant === "rail"}
        />
      }
      name={
        <>
          {partner.name}
          {partner.verified && <Verified size={13} />}
        </>
      }
      sub={partner.industry}
      trailing={<Rating partner={partner} compact />}
    />
  );
}
