import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Pencil } from "lucide-react";
import {
  byId,
  partnershipFormats,
  type DemoState,
  type Doc,
  type Partner,
} from "./data";
import "./partnershipProfile.css";
import { OrganizationPage } from "./OrganizationPage";

type Profile = DemoState["profile"];
type Destination =
  | "Discover"
  | "Collaborations"
  | "Documents"
  | "Messages"
  | "My Profile"
  | "Organization Page";

function ProfileSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="profile-section" aria-label={title}>
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

function ProfileLink({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className="profile-link" onClick={onClick}>
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </button>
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
  const editButton = useRef<HTMLButtonElement>(null);
  const profile = draft ?? data.profile;
  const conversationIds = new Set<string>();
  const recentConversations = data.messages
    .slice()
    .reverse()
    .filter((message) => {
      if (conversationIds.has(message.partnerId)) return false;
      conversationIds.add(message.partnerId);
      return true;
    });
  const savedPartners = data.saved.map(byId).filter(Boolean);
  const bio = organization ? profile.organizationBio : profile.bio;

  useLayoutEffect(() => {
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
            ref={organization ? firstField : undefined}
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
          rows={3}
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
                    checked={draft.partnershipFormats?.includes(format) ?? false}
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

  return (
    <div className="partnership-profile partnership-profile--personal">
      <header className="profile-hero">
        <span className="profile-hero__icon" aria-hidden="true">
          {profile.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")}
        </span>
        <div>
          <h1>{profile.name || "My profile"}</h1>
          {profile.role && <p>{profile.role}</p>}
        </div>
        <button
          className="profile-primary"
          type="button"
          ref={editButton}
          aria-expanded={Boolean(draft)}
          onClick={toggleEditor}
        >
          <Pencil size={16} aria-hidden="true" /> Edit profile
        </button>
      </header>

      <div className="profile-layout">
        <div className="profile-column">
          {editor && (
            <ProfileSection title="Profile details">{editor}</ProfileSection>
          )}

          <ProfileSection title="Partnership introduction">
            <p className="profile-prose">
              {bio?.trim() ||
                "Add an introduction that explains your role and the partnerships you’re looking to build."}
            </p>
          </ProfileSection>

          <ProfileSection
            title="Saved partners"
            action={
              <ProfileLink onClick={() => onNavigate("Discover")}>
                Discover partners
              </ProfileLink>
            }
          >
            {savedPartners.length ? (
              <ul className="profile-records" role="list">
                {savedPartners.slice(0, 4).map((partner) => (
                  <li key={partner.id}>
                    <div>
                      <strong>{partner.name}</strong>
                      <span>{partner.industry}</span>
                    </div>
                    <ProfileLink onClick={() => onPartner(partner)}>
                      View profile
                    </ProfileLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Save organizations and companies from Discover to keep a
                shortlist here.
              </p>
            )}
          </ProfileSection>
        </div>

        <div className="profile-column">
          <ProfileSection title="Organization">
            <p>
              <strong>{profile.organization}</strong>
            </p>
            <ProfileLink onClick={() => onNavigate("Organization Page")}>
              Organization page
            </ProfileLink>
          </ProfileSection>
          <ProfileSection
            title="Recent conversations"
            action={
              <ProfileLink onClick={() => onNavigate("Messages")}>
                Open inbox
              </ProfileLink>
            }
          >
            {recentConversations.length ? (
              <ul className="profile-records" role="list">
                {recentConversations.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{byId(item.partnerId).name}</strong>
                      <span className="profile-record-snippet">
                        {item.body}
                      </span>
                    </div>
                    <ProfileLink
                      onClick={() => onMessage(byId(item.partnerId))}
                    >
                      Open
                    </ProfileLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Conversations with partners appear here after a message is
                saved.
              </p>
            )}
          </ProfileSection>
        </div>
      </div>
    </div>
  );
}
