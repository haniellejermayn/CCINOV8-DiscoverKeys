import {
  useLayoutEffect,
  useRef,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react";
import {
  ArrowRight,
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
import { PartnerAvatar, partnerNamed } from "./PartnerAvatar";
import "./organizationPage.css";

type Profile = DemoState["profile"];
type IconType = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
type Status = { label: string; Icon: IconType; tone: string };

/** Same icons, tones and display labels as the Collaborations page. */
const collabStatus: Record<Collab["status"], Status> = {
  "Pending Review": { label: "Pending review", Icon: Clock3, tone: "pending" },
  "Under Partner Review": {
    label: "Awaiting partner",
    Icon: Hourglass,
    tone: "awaiting",
  },
  Accepted: { label: "Accepted", Icon: Handshake, tone: "active" },
  Completed: { label: "Completed", Icon: CheckCircle2, tone: "done" },
};

const portfolioStatus = {
  completed: {
    label: "Completed partnership",
    Icon: CheckCircle2,
    tone: "done",
  },
  upcoming: { label: "Upcoming initiative", Icon: CalendarDays, tone: "active" },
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
  title: ReactNode;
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

/** A broad pencil silhouette with visible breaks at the eraser and point. */
export function OrganizationEditShortcut({
  label,
  onClick,
  className = "",
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`org-edit-shortcut ${className}`}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <g transform="rotate(45 12 12)">
          <path d="M7 4V2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2Z" />
          <path d="M7 6.5h10v10H7Z" />
          <path d="M7 19h10l-4.3 4.7a1 1 0 0 1-1.4 0Z" />
        </g>
      </svg>
    </button>
  );
}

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
  const pageRef = useRef<HTMLElement>(null);
  const pendingField = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!editing || !pendingField.current) return;
    const field = pageRef.current?.querySelector<HTMLElement>(
      `.profile-editor ${pendingField.current}`,
    );
    pendingField.current = null;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "nearest" });
  }, [editing]);

  function editField(selector: string) {
    pendingField.current = selector;
    onToggleEdit();
  }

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
    <section className="org-page" ref={pageRef} aria-label="Organization page">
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
            <h1>
              {profile.organization || "Organization page"}
              {!editing && (
                <OrganizationEditShortcut
                  label="Edit organization name"
                  onClick={() => editField('input:not([type="checkbox"])')}
                />
              )}
            </h1>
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

          <Panel
            id="org-focus"
            title={
              <>
                Partnership focus
                {!editing && (
                  <OrganizationEditShortcut
                    label="Edit partnership focus"
                    onClick={() => editField("textarea")}
                  />
                )}
              </>
            }
            Icon={Target}
          >
            <p className="org-prose">
              {profile.organizationBio?.trim() ||
                "Add an overview so potential partners know who your organization serves."}
            </p>
            <dl className="org-focus">
              <dt>
                Goals
                {!editing && (
                  <OrganizationEditShortcut
                    label="Edit partnership goals"
                    onClick={() =>
                      editField("label:has(textarea) + label textarea")
                    }
                  />
                )}
              </dt>
              <dd className="org-prose">
                {profile.partnershipGoals?.trim() ||
                  "Add your goals to tell partners what you want to accomplish together."}
              </dd>
              <dt>
                Formats
                {!editing && (
                  <OrganizationEditShortcut
                    label="Edit partnership formats"
                    onClick={() => editField('fieldset input[type="checkbox"]')}
                  />
                )}
              </dt>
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
                      leading={
                        partnerNamed(context) ? (
                          <PartnerAvatar partner={partnerNamed(context)} />
                        ) : (
                          <FolderKanban size={19} />
                        )
                      }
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
            <ul className="profile-rows" role="list">
              {contacts.map((contact) => (
                <li key={contact.key}>
                  <button
                    type="button"
                    className="profile-row org-contact-card"
                    onClick={contact.onOpenProfile}
                    aria-label={`${contact.isCurrentUser ? "My Profile" : "View Profile"}: ${contact.name}`}
                  >
                    <i
                      className="profile-row__leading org-contact-card__avatar"
                      aria-hidden="true"
                    >
                      {initialsOf(contact.name)}
                    </i>
                    <strong className="profile-row__body org-contact-card__body">
                      <strong className="org-contact__name profile-row__title">
                        <strong>{contact.name}</strong>
                        {contact.onOpenProfile && (
                          <small className="org-text-link">
                            {contact.isCurrentUser
                              ? "My Profile"
                              : "View Profile"}
                          </small>
                        )}
                      </strong>
                      {contact.role && (
                        <small className="profile-row__detail org-contact-card__detail">
                          {contact.role}
                        </small>
                      )}
                      {contact.email && (
                        <small className="profile-row__detail org-contact-card__detail">
                          {contact.email}
                        </small>
                      )}
                    </strong>
                    <ChevronRight
                      className="profile-row__chevron"
                      size={16}
                      aria-hidden
                    />
                  </button>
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
    </section>
  );
}
