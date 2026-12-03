import type { ComponentType, ReactNode, Ref } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  FolderKanban,
  Handshake,
  Hourglass,
  Pencil,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { byId, type Collab, type DemoState, type Doc } from "./data";
import { toneStyle } from "./CollaborationsWorkspace";
import { documentStatusUI } from "./DocumentsWorkspace";
import { portfolioFor } from "./PortfolioEvidence";
import "./organizationPage.css";

type Profile = DemoState["profile"];
type IconType = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
type Status = { label: string; Icon: IconType; tone: string };

/** Same icons and tones as the Collaborations page; labels keep the stored status. */
const collabStatus: Record<Collab["status"], Status> = {
  "Pending Review": { label: "Pending Review", Icon: Clock3, tone: "amber" },
  "Under Partner Review": {
    label: "Under Partner Review",
    Icon: Hourglass,
    tone: "blue",
  },
  Accepted: { label: "Accepted", Icon: Handshake, tone: "teal" },
  Completed: { label: "Completed", Icon: CheckCircle2, tone: "green" },
};

const portfolioStatus = {
  completed: {
    label: "Completed partnership",
    Icon: CheckCircle2,
    tone: "green",
  },
  upcoming: { label: "Upcoming initiative", Icon: CalendarDays, tone: "blue" },
} satisfies Record<string, Status>;

function Panel({
  id,
  title,
  Icon,
  action,
  className = "",
  children,
}: {
  id: string;
  title: string;
  Icon: IconType;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`org-panel ${className}`} aria-labelledby={id}>
      <header className="org-panel__head">
        <h2 id={id}>
          <Icon size={19} aria-hidden />
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}

/** Secondary text link that sits directly beside a section title. */
function HeadingLink({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className="org-text-link" onClick={onClick}>
      {children}
      <ArrowRight size={14} aria-hidden />
    </button>
  );
}

/**
 * Shared row for portfolio, pipeline and document entries. The whole card is
 * one button when it has a destination; the status pill holds its icon and
 * label, and the chevron sits outside it.
 */
function OrgListCard({
  variant,
  leading,
  title,
  meta,
  description,
  status,
  onOpen,
  openLabel,
}: {
  variant: "project" | "pipeline" | "document";
  leading: ReactNode;
  title: string;
  meta?: ReactNode;
  description?: string;
  status: Status;
  onOpen?: () => void;
  openLabel?: string;
}) {
  const body = (
    <>
      <span className="org-card__leading" aria-hidden="true">
        {leading}
      </span>
      <span className="org-card__body">
        <span className="org-card__title">{title}</span>
        {meta && <span className="org-card__meta">{meta}</span>}
        {description && (
          <span className="org-card__description">{description}</span>
        )}
      </span>
      <span className="org-card__actions">
        <span className="org-status">
          <status.Icon size={14} aria-hidden />
          {status.label}
        </span>
        {onOpen && (
          <ChevronRight className="org-card__chevron" size={16} aria-hidden />
        )}
      </span>
    </>
  );
  const className = `org-card org-card--${variant}`;
  return (
    <li>
      {onOpen ? (
        <button
          type="button"
          className={className}
          style={toneStyle(status.tone)}
          aria-label={`${openLabel ?? "Open"} ${title} — ${status.label}`}
          onClick={onOpen}
        >
          {body}
        </button>
      ) : (
        <div className={className} style={toneStyle(status.tone)}>
          {body}
        </div>
      )}
    </li>
  );
}

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export function OrganizationPage({
  data,
  profile,
  partnerId,
  company,
  editing,
  editor,
  editButtonRef,
  onToggleEdit,
  onViewPublicProfile,
  onNavigate,
  onCollaboration,
  onDocument,
}: {
  data: DemoState;
  profile: Profile;
  partnerId: string;
  company: boolean;
  editing: boolean;
  editor: ReactNode;
  editButtonRef: Ref<HTMLButtonElement>;
  onToggleEdit: () => void;
  onViewPublicProfile: () => void;
  onNavigate: (page: "Collaborations" | "Documents" | "My Profile") => void;
  onCollaboration: (id: string) => void;
  onDocument: (document: Doc) => void;
}) {
  const partner = byId(partnerId);
  const reach = partner?.demoStudentReach;
  const portfolio = portfolioFor(partnerId);
  const confirmed = data.collabs.filter(
    (item) => item.status === "Accepted" || item.status === "Completed",
  ).length;
  // The organization's partnership contact is the signed-in user's own
  // profile record, so ownership comes from the data source, not the name.
  const contacts: {
    key: string;
    name: string;
    role?: string;
    email?: string;
    isCurrentUser: boolean;
    onOpenProfile?: () => void;
  }[] = [
    {
      key: "current-user",
      name: profile.name,
      role: profile.role,
      email: profile.email,
      isCurrentUser: true,
      onOpenProfile: () => onNavigate("My Profile"),
    },
  ];

  return (
    <div className="org-page">
      <header className="org-hero">
        <div className="org-hero__actions">
          <button
            type="button"
            className="org-button org-button--secondary"
            onClick={onViewPublicProfile}
          >
            <Eye size={16} aria-hidden /> View public profile
          </button>
          <button
            type="button"
            className="org-button org-button--primary"
            ref={editButtonRef}
            aria-expanded={editing}
            onClick={onToggleEdit}
          >
            <Pencil size={16} aria-hidden />
            {company ? "Edit company" : "Edit organization"}
          </button>
        </div>
        <div className="org-hero__identity">
          <span className="org-hero__logo" aria-hidden="true">
            <Building2 size={36} strokeWidth={1.5} />
          </span>
          <div className="org-hero__text">
            <h1>{profile.organization || "Organization page"}</h1>
            <p className="org-hero__subtitle">
              {company ? "Company profile" : "Student organization portfolio"}
            </p>
            {reach !== undefined && (
              <p className="org-hero__stat">
                <Users size={16} aria-hidden />
                <span>
                  <strong>{reach.toLocaleString("en-US")}</strong> estimated
                  student reach
                </span>
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="org-columns">
        <div className="org-stack">
          {editing && (
            <Panel
              id="org-details"
              title={company ? "Company details" : "Organization details"}
              Icon={Pencil}
            >
              {editor}
            </Panel>
          )}

          <Panel id="org-focus" title="Partnership focus" Icon={Target}>
            <p className="org-prose">
              {profile.organizationBio?.trim() ||
                "Add an overview so potential partners know who your organization serves."}
            </p>
            <dl className="org-focus">
              <dt>Goals</dt>
              <dd className="org-prose">
                {profile.partnershipGoals?.trim() ||
                  "Add your goals to tell partners what you want to accomplish together."}
              </dd>
              <dt>Formats</dt>
              <dd>
                {profile.partnershipFormats?.length ? (
                  <ul className="org-tags" role="list">
                    {profile.partnershipFormats.map((format) => (
                      <li key={format}>{format}</li>
                    ))}
                  </ul>
                ) : (
                  "Add the types of partnerships you’re open to."
                )}
              </dd>
            </dl>
          </Panel>

          {portfolio && (
            <Panel
              id="org-portfolio"
              title="Partnership portfolio"
              Icon={BriefcaseBusiness}
            >
              <p className="org-prose org-panel__intro">{portfolio.audience}</p>
              <ul className="org-cards" role="list">
                {(["completed", "upcoming"] as const).map((key) => {
                  const [title, context, description] = portfolio[key];
                  return (
                    <OrgListCard
                      key={key}
                      variant="project"
                      leading={<FolderKanban size={19} />}
                      title={title}
                      meta={context}
                      description={description}
                      status={portfolioStatus[key]}
                    />
                  );
                })}
              </ul>
            </Panel>
          )}

          <Panel
            id="org-pipeline"
            title="Collaboration pipeline"
            Icon={Handshake}
            action={
              <HeadingLink onClick={() => onNavigate("Collaborations")}>
                View collaborations
              </HeadingLink>
            }
          >
            {data.collabs.length ? (
              <>
                <p className="org-summary">
                  <span>
                    <strong>{data.collabs.length}</strong> tracked
                  </span>
                  <span className="org-summary__dot" aria-hidden="true" />
                  <span>
                    <strong>{confirmed}</strong> confirmed
                  </span>
                </p>
                <ul className="org-cards" role="list">
                  {data.collabs.slice(0, 4).map((item) => {
                    const other = byId(item.partnerId);
                    return (
                      <OrgListCard
                        key={item.id}
                        variant="pipeline"
                        leading={
                          <span className="org-card__initials">
                            {other?.initials ?? "?"}
                          </span>
                        }
                        title={item.program || "Untitled collaboration"}
                        meta={[other?.name ?? "Unknown partner", item.scope]
                          .filter(Boolean)
                          .join(" · ")}
                        status={collabStatus[item.status]}
                        openLabel="View"
                        onOpen={() => onCollaboration(item.id)}
                      />
                    );
                  })}
                </ul>
              </>
            ) : (
              <p className="org-prose">No collaboration requests yet.</p>
            )}
          </Panel>
        </div>

        <div className="org-stack">
          <Panel id="org-contact" title="Partnership contact" Icon={UserRound}>
            <ul className="org-contacts" role="list">
              {contacts.map((contact) => (
                <li key={contact.key} className="org-contact">
                  <span className="org-contact__avatar" aria-hidden="true">
                    {initialsOf(contact.name)}
                  </span>
                  <div className="org-contact__info">
                    <div className="org-contact__name">
                      <h3>{contact.name}</h3>
                      {contact.onOpenProfile && (
                        <button
                          type="button"
                          className="org-text-link"
                          aria-label={
                            contact.isCurrentUser
                              ? undefined
                              : `View ${contact.name}’s profile`
                          }
                          onClick={contact.onOpenProfile}
                        >
                          {contact.isCurrentUser
                            ? "My Profile"
                            : "View Profile"}
                          <ArrowUpRight size={14} aria-hidden />
                        </button>
                      )}
                    </div>
                    {contact.role && (
                      <p className="org-contact__meta">{contact.role}</p>
                    )}
                    {contact.email && (
                      <p className="org-contact__meta">{contact.email}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            id="org-documents"
            title="Partnership documents"
            Icon={FileText}
            className="org-panel--documents"
            action={
              <HeadingLink onClick={() => onNavigate("Documents")}>
                View all
              </HeadingLink>
            }
          >
            {data.docs.length ? (
              <ul className="org-cards" role="list">
                {data.docs.slice(0, 3).map((item) => (
                  <OrgListCard
                    key={item.id}
                    variant="document"
                    leading={<FileText size={17} />}
                    title={item.name}
                    status={documentStatusUI[item.status]}
                    openLabel="Open"
                    onOpen={() => onDocument(item)}
                  />
                ))}
              </ul>
            ) : (
              <p className="org-prose">No agreement documents yet.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
