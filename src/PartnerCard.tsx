import { useId } from "react";
import { VStack } from "@astryxdesign/core/Layout";
import { Bookmark, ChevronRight, ShieldCheck, Star } from "lucide-react";
import type { Partner } from "./data";
import "./partnerCard.css";

export function PartnerCard({
  partner,
  saved,
  onOpen,
  onCollaborate,
  onToggleSave,
}: {
  partner: Partner;
  saved: boolean;
  onOpen: () => void;
  onCollaborate: () => void;
  onToggleSave: () => void;
}) {
  const titleId = useId();
  const opportunitiesId = useId();

  return (
    <article className="partner-card" aria-labelledby={titleId}>
      <header className="partner-card__header">
        <span className="partner-card__mark" aria-hidden="true">
          {partner.initials}
        </span>
        <VStack>
          <h2 id={titleId}>{partner.name}</h2>
          <p className="partner-card__industry">
            {partner.verified && (
              <ShieldCheck
                size={15}
                role="img"
                aria-label="Verification listed"
              />
            )}
            {partner.industry}
          </p>
        </VStack>
        {partner.reviews > 0 && (
          <span
            className="partner-card__rating"
            aria-label={`${partner.rating} out of 5 from ${partner.reviews} reviews`}
          >
            <Star size={14} aria-hidden="true" />
            <strong>{partner.rating}</strong>
            <span>({partner.reviews})</span>
          </span>
        )}
      </header>
      <p className="partner-card__description">{partner.description}</p>
      {partner.formats.length > 0 && (
        <section
          className="partner-card__opportunities"
          aria-labelledby={opportunitiesId}
        >
          <h3 id={opportunitiesId}>Partnership interests</h3>
          <ul className="partner-card__opportunity-list" role="list">
            {partner.formats.map((format) => (
              <li key={format}>{format}</li>
            ))}
          </ul>
        </section>
      )}
      <footer className="partner-card__actions">
        <button
          type="button"
          className="partner-card__profile"
          onClick={onOpen}
        >
          View profile <ChevronRight size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="partner-card__collab"
          onClick={onCollaborate}
        >
          Collab
        </button>
        <button
          type="button"
          className="partner-card__save"
          aria-label={`${saved ? "Unsave" : "Save"} ${partner.name}`}
          onClick={onToggleSave}
        >
          <Bookmark
            size={18}
            fill={saved ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </footer>
    </article>
  );
}
