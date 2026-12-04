import { requestPartners, type Partner } from "./data";

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

/** Find a partner from a display name (portfolio entries store names). */
export const partnerNamed = (name: string) =>
  requestPartners.find((p) => p.name === name);

/**
 * Left-hand identity for collaboration and partner list items: the partner's
 * initials on a rounded square (organizations); `person` renders a circle.
 * Styled in interactions.css (.dk-avatar), after the Organization Page tiles.
 */
export function PartnerAvatar({
  partner,
  name,
  person = false,
}: {
  partner?: Partner;
  name?: string;
  person?: boolean;
}) {
  const label = partner?.initials ?? initialsOf(name ?? "?");
  return (
    <span
      className="dk-avatar"
      data-person={person || undefined}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}
