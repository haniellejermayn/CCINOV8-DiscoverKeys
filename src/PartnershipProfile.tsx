import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Check,
  ChevronRight,
  MessageCircle,
  Pencil,
  SquareUser,
  UserRoundPen,
} from "lucide-react";
import {
  byId,
  partnershipFormats,
  type DemoState,
  type Doc,
  type Partner,
} from "./data";
import "./partnershipProfile.css";
import { OrganizationPage } from "./OrganizationPage";
import { recentConversations, unreadBadgeLabel } from "./profileLogic";

type Profile = DemoState["profile"];
type Destination =
  | "Discover"
  | "Collaborations"
  | "Documents"
  | "Messages"
  | "My Profile"
  | "Organization Page";
type IconType = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

/** Section container; same markup and classes as the Organization page's panels. */
function ProfilePanel({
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
function ProfileLink({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className="org-text-link" onClick={onClick}>
      {children}
      <ArrowUpRight size={14} aria-hidden />
    </button>
  );
}

/** A subtle shortcut into the same editor used by the primary action. */
function ProfileEditShortcut({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="profile-edit-shortcut"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Pencil size={14} aria-hidden />
    </button>
  );
}

/** A whole-row button: leading avatar, two lines of text, optional badge, chevron. */
function ProfileRow({
  leading,
  title,
  detail,
  badge,
  srDetail,
  unread = false,
  onOpen,
  titleAction,
}: {
  leading: ReactNode;
  title: string;
  detail?: string;
  badge?: string;
  srDetail?: string;
  unread?: boolean;
  onOpen: () => void;
  titleAction?: ReactNode;
}) {
  // Keep navigation and editing as sibling buttons, never nested controls.
  if (titleAction)
    return (
      <li className="profile-row profile-row--editable">
        <button
          type="button"
          className="profile-row__open"
          aria-label={`Open ${title}`}
          onClick={onOpen}
        />
        <i className="profile-row__leading" aria-hidden="true">
          {leading}
        </i>
        <p className="profile-row__body">
          <strong className="profile-row__title">
            {title}
            {titleAction}
          </strong>
          {detail && <small className="profile-row__detail">{detail}</small>}
        </p>
        <ChevronRight className="profile-row__chevron" size={16} aria-hidden />
      </li>
    );
  return (
    <li>
      <button
        type="button"
        className="profile-row"
        data-unread={unread || undefined}
        onClick={onOpen}
      >
        <span className="profile-row__leading" aria-hidden="true">
          {leading}
        </span>
        <span className="profile-row__body">
          <span className="profile-row__title">{title}</span>
          {detail && <span className="profile-row__detail">{detail}</span>}
          {srDetail && (
            <span className="profile-visually-hidden">{srDetail}</span>
          )}
        </span>
        {badge && (
          <span className="profile-row__badge" aria-hidden="true">
            {badge}
          </span>
        )}
        <ChevronRight className="profile-row__chevron" size={16} aria-hidden />
      </button>
    </li>
  );
}

export function PartnershipProfile({
  data,
  organization,
  partnerId,
  company,
  onSave,
  onNavigate,
  onPartner,
  onMessage,
  onDocument,
  onCollaboration,
}: {
  data: DemoState;
  organization: boolean;
  partnerId: string;
  company: boolean;
  onSave: (profile: Profile) => void;
  onNavigate: (page: Destination) => void;
  onPartner: (partner: Partner) => void;
  onMessage: (partner: Partner) => void;
  onDocument: (document: Doc) => void;
  /** Opens one collaboration on the Collaborations page. */
  onCollaboration: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Profile | null>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const roleField = useRef<HTMLInputElement>(null);
  const organizationField = useRef<HTMLInputElement>(null);
  const introductionField = useRef<HTMLTextAreaElement>(null);
  const pendingField = useRef<
    "name" | "role" | "introduction" | "organization" | null
  >(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const profile = draft ?? data.profile;
  const bio = organization ? profile.organizationBio : profile.bio;

  useLayoutEffect(() => {
    if (draft && pendingField.current) {
      const target = {
        name: firstField,
        role: roleField,
        introduction: introductionField,
        organization: organizationField,
      }[pendingField.current].current;
      pendingField.current = null;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (
      draft &&
      firstField.current &&
      !firstField.current.closest("form")?.contains(document.activeElement)
    ) {
      firstField.current.focus({ preventScroll: true });
      firstField.current.scrollIntoView({ block: "nearest" });
    }
  }, [draft]);

  function closeEditor() {
    setDraft(null);
    editButton.current?.focus({ preventScroll: true });
  }

  function toggleEditor() {
    if (draft) closeEditor();
    else setDraft({ ...data.profile });
  }

  function editField(field: "name" | "role" | "introduction" | "organization") {
    pendingField.current = field;
    setDraft({ ...data.profile });
  }

  const editor = draft && (
    <form
      className="profile-editor"
      onSubmit={(event) => {
        event.preventDefault();
        const next = {
          ...draft,
          name: draft.name.trim(),
          organization: draft.organization.trim(),
        };
        if (!next.name || !next.organization) return;
        onSave(next);
        closeEditor();
      }}
    >
      <div className="workspace-profile-fields">
        {!organization && (
          <>
            <label>
              Full name
              <input
                ref={firstField}
                required
                pattern={".*\\S.*"}
                value={draft.name}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
              />
            </label>
            <label>
              Partnership role
              <input
                ref={roleField}
                value={draft.role}
                onChange={(event) =>
                  setDraft({ ...draft, role: event.target.value })
                }
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={draft.email}
                onChange={(event) =>
                  setDraft({ ...draft, email: event.target.value })
                }
              />
            </label>
          </>
        )}
        <label>
          Organization name
          <input
            ref={(node) => {
              organizationField.current = node;
              if (organization) firstField.current = node;
            }}
            required
            pattern={".*\\S.*"}
            value={draft.organization}
            onChange={(event) =>
              setDraft({ ...draft, organization: event.target.value })
            }
          />
        </label>
      </div>
      <label>
        {organization ? "About the organization" : "Partnership introduction"}
        <textarea
          ref={introductionField}
          rows={organization ? 3 : 4}
          value={bio ?? ""}
          onChange={(event) =>
            setDraft(
              organization
                ? { ...draft, organizationBio: event.target.value }
                : { ...draft, bio: event.target.value },
            )
          }
        />
      </label>
      {organization && (
        <>
          <label>
            Partnership goals
            <textarea
              rows={3}
              value={draft.partnershipGoals ?? ""}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  partnershipGoals: event.target.value,
                })
              }
            />
          </label>
          <fieldset>
            <legend>Partnership formats</legend>
            <div className="profile-format-options">
              {partnershipFormats.map((format) => (
                <label key={format}>
                  <input
                    type="checkbox"
                    checked={
                      draft.partnershipFormats?.includes(format) ?? false
                    }
                    onChange={(event) => {
                      const current = draft.partnershipFormats ?? [];
                      setDraft({
                        ...draft,
                        partnershipFormats: event.target.checked
                          ? [...current, format]
                          : current.filter((item) => item !== format),
                      });
                    }}
                  />
                  {format}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <div className="profile-editor__footer">
        <button type="button" className="profile-link" onClick={closeEditor}>
          Cancel
        </button>
        <button type="submit" className="profile-primary">
          {!organization && <Check size={16} aria-hidden />}
          Save changes
        </button>
      </div>
    </form>
  );

  if (organization)
    return (
      <OrganizationPage
        data={data}
        profile={profile}
        partnerId={partnerId}
        company={company}
        editing={Boolean(draft)}
        editor={editor}
        editButtonRef={editButton}
        onToggleEdit={toggleEditor}
        onViewPublicProfile={() => onPartner(byId(partnerId))}
        onNavigate={onNavigate}
        onCollaboration={onCollaboration}
        onDocument={onDocument}
      />
    );

  // Unknown partner ids (e.g. from an older save) are skipped rather than crashing.
  const conversations = recentConversations(data.messages).filter((c) =>
    byId(c.partnerId),
  );
  const savedPartners = data.saved.map(byId).filter(Boolean);
  const ownOrganization = byId(partnerId) as Partner | undefined;
  const editing = Boolean(draft);

  return (
    <div className="org-page profile-page">
      <header className="org-hero profile-hero">
        <div className="org-hero__actions">
          {/* One button in both modes so focus can return to it after editing.
              While editing it is an indicator that jumps back to the form. */}
          <button
            type="button"
            className={`org-button ${editing ? "org-button--secondary" : "org-button--primary"}`}
            ref={editButton}
            aria-expanded={editing}
            onClick={() =>
              editing ? firstField.current?.focus() : toggleEditor()
            }
          >
            <Pencil size={16} aria-hidden />
            {editing ? "Editing profile" : "Edit profile"}
          </button>
        </div>
        <div className="org-hero__identity">
          <span className="profile-hero__avatar" aria-hidden="true">
            {initialsOf(profile.name) || <SquareUser size={32} />}
          </span>
          <div className="org-hero__text">
            <h1>
              {profile.name || "My profile"}
              {!editing && (
                <ProfileEditShortcut
                  label="Edit name"
                  onClick={() => editField("name")}
                />
              )}
            </h1>
            {profile.role && (
              <p className="org-hero__subtitle">
                {profile.role}
                {!editing && (
                  <ProfileEditShortcut
                    label="Edit partnership role"
                    onClick={() => editField("role")}
                  />
                )}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="org-columns">
        <div className="org-stack">
          {editing ? (
            <ProfilePanel
              id="profile-details"
              title="Profile details"
              Icon={UserRoundPen}
            >
              {editor}
            </ProfilePanel>
          ) : (
            <ProfilePanel
              id="profile-intro"
              title={
                <>
                  Partnership introduction
                  <ProfileEditShortcut
                    label="Edit partnership introduction"
                    onClick={() => editField("introduction")}
                  />
                </>
              }
              Icon={SquareUser}
            >
              <p className="org-prose">
                {bio?.trim() ||
                  "Add an introduction that explains your role and the partnerships you’re looking to build."}
              </p>
            </ProfilePanel>
          )}

          <ProfilePanel
            id="profile-conversations"
            title="Recent conversations"
            Icon={MessageCircle}
            action={
              <ProfileLink onClick={() => onNavigate("Messages")}>
                Open inbox
              </ProfileLink>
            }
          >
            {conversations.length ? (
              <ul className="profile-rows" role="list">
                {conversations
                  .slice(0, 3)
                  .map(({ partnerId, latest, unread }) => {
                    const partner = byId(partnerId);
                    const badge = unreadBadgeLabel(unread);
                    return (
                      <ProfileRow
                        key={partnerId}
                        leading={partner.initials}
                        title={partner.name}
                        detail={latest.body}
                        badge={badge}
                        unread={Boolean(badge)}
                        srDetail={
                          badge
                            ? `, ${badge} unread ${unread === 1 ? "message" : "messages"}`
                            : undefined
                        }
                        onOpen={() => onMessage(partner)}
                      />
                    );
                  })}
              </ul>
            ) : (
              <p className="org-prose">
                Conversations with partners appear here after a message is
                saved.
              </p>
            )}
          </ProfilePanel>
        </div>

        <div className="org-stack">
          <ProfilePanel
            id="profile-organization"
            title="Organization"
            Icon={Building2}
          >
            <ul className="profile-rows" role="list">
              <ProfileRow
                leading={<Building2 size={19} />}
                title={profile.organization || "Organization page"}
                detail={ownOrganization?.type}
                titleAction={
                  !editing && (
                    <ProfileEditShortcut
                      label="Edit organization name"
                      onClick={() => editField("organization")}
                    />
                  )
                }
                onOpen={() => onNavigate("Organization Page")}
              />
            </ul>
          </ProfilePanel>

          <ProfilePanel
            id="profile-saved"
            title="Saved partners"
            Icon={Bookmark}
            action={
              savedPartners.length ? (
                <ProfileLink onClick={() => onNavigate("Discover")}>
                  Discover partners
                </ProfileLink>
              ) : undefined
            }
          >
            {savedPartners.length ? (
              <ul className="profile-rows" role="list">
                {savedPartners.slice(0, 4).map((partner) => (
                  <ProfileRow
                    key={partner.id}
                    leading={partner.initials}
                    title={partner.name}
                    detail={partner.industry}
                    onOpen={() => onPartner(partner)}
                  />
                ))}
              </ul>
            ) : (
              <div className="profile-empty">
                <Bookmark size={26} strokeWidth={1.5} aria-hidden />
                <p>No saved partners yet.</p>
                <ProfileLink onClick={() => onNavigate("Discover")}>
                  Discover partners
                </ProfileLink>
              </div>
            )}
          </ProfilePanel>
        </div>
      </div>
    </div>
  );
}
