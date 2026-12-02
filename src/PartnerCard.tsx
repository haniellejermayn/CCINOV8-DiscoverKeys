import { useId } from "react";
import {
  Award,
  Bookmark,
  ChevronRight,
  CircleDollarSign,
  Code2,
  Gift,
  GraduationCap,
  Handshake,
  Megaphone,
  Mic2,
  ShieldCheck,
  Star,
  type LucideIcon,
} from "lucide-react";
import { canonicalFormat, type Partner } from "./data";
import "./partnerCard.css";

const opportunityVisuals: Record<string, { Icon: LucideIcon; tone: string }> = {
  "Hackathon Title": { Icon: Code2, tone: "blue" },
  Workshops: { Icon: GraduationCap, tone: "blue" },
  "In-Kind Products": { Icon: Gift, tone: "violet" },
  "Cash Grants": { Icon: CircleDollarSign, tone: "green" },
  "Tier Sponsorships": { Icon: Award, tone: "amber" },
  "Product Sampling": { Icon: Megaphone, tone: "violet" },
  "Keynote Speaker": { Icon: Mic2, tone: "teal" },
};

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
        <div className="partner-card__identity">
          <h2 id={titleId}>
            <button
              type="button"
              className="partner-card__name"
              onClick={onOpen}
            >
              {partner.name}
            </button>
          </h2>
          <p className="partner-card__industry">
            {partner.verified && (
              <ShieldCheck
                size={15}
                role="img"
                aria-label="Verified in prototype"
              />
            )}
            {partner.industry}
          </p>
        </div>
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
          <h3 id={opportunitiesId}>Target opportunities</h3>
          <ul className="partner-card__opportunity-list" role="list">
            {partner.formats.map((format) => {
              const { Icon, tone } = opportunityVisuals[
                canonicalFormat(format)
              ] ?? {
                Icon: Handshake,
                tone: "teal",
              };
              return (
                <li key={format}>
                  <span
                    className="partner-card__opportunity-icon"
                    data-tone={tone}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>{format}</span>
                </li>
              );
            })}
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
