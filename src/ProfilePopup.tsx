import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  ArrowLeft,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Info,
  MessageCircle,
  ShieldCheck,
  Target,
  Users,
  X,
} from "lucide-react";
import { requestPartners, type Partner } from "./data";
import { toneStyle } from "./CollaborationsWorkspace";
import { portfolioFor } from "./PortfolioEvidence";
import {
  filterPortfolio,
  popVisit,
  portfolioEntries,
  portfolioTabs,
  pushVisit,
  type PortfolioEntry,
  type PortfolioStatus,
  type PortfolioTab,
  type ProfileVisit,
} from "./profilePopupLogic";
// Portfolio cards reuse the Organization page's status card treatment.
import "./organizationPage.css";
import "./profilePopup.css";

type IconType = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;

/** Same labels, icons and tones as the Organization page portfolio. */
const statusUI: Record<
  PortfolioStatus,
  { label: string; tab: string; Icon: IconType; tone: string }
> = {
  completed: {
    label: "Completed partnership",
    tab: "Completed",
    Icon: CheckCircle2,
    tone: "green",
  },
  upcoming: {
    label: "Upcoming initiative",
    tab: "Upcoming",
    Icon: CalendarDays,
    tone: "blue",
  },
};

const tabLabel = (tab: PortfolioTab) =>
  tab === "all" ? "All" : statusUI[tab].tab;

/**
 * Modal shell for a public profile: a gradient banner holding identity and
 * header actions, a stationary body and an optional stationary footer.
 */
export function ProfilePopup({
  title,
  titleRef,
  subtitle,
  initials,
  badge,
  leadingAction,
  actions,
  footer,
  children,
  onClose,
  closeLabel = "Close profile popup",
}: {
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  subtitle: string;
  initials: string;
  badge?: ReactNode;
  leadingAction?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  closeLabel?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const backdropPointerDown = useRef(false);

  useLayoutEffect(() => {
    const popup = dialog.current;
    if (!popup) return;
    popup.showModal();
    return () => popup.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="profile-popup workspace-popup"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdropPointerDown.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropPointerDown.current && event.target === event.currentTarget)
          onClose();
      }}
    >
      <div className="profile-popup__frame">
        <header className="profile-popup__hero">
          <div className="profile-popup__bar">
            <div className="profile-popup__bar-start">{leadingAction}</div>
            <div className="profile-popup__bar-end">
              {actions}
              <button
                type="button"
                className="profile-popup__close"
                aria-label={closeLabel}
                onClick={onClose}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="profile-popup__identity">
            <span className="profile-popup__avatar" aria-hidden="true">
              {initials}
            </span>
            <div className="profile-popup__identity-text">
              <div className="profile-popup__name">
                <h2 id={titleId} ref={titleRef} tabIndex={-1}>
                  {title}
                </h2>
                {badge}
              </div>
              <p>{subtitle}</p>
            </div>
          </div>
        </header>
        {children}
        {footer && <footer className="profile-popup__footer">{footer}</footer>}
      </div>
    </dialog>
  );
}

function SectionHeading({
  Icon,
  id,
  children,
}: {
  Icon: IconType;
  id?: string;
  children: ReactNode;
}) {
  return (
    <h3 className="profile-popup__heading" id={id}>
      <Icon size={17} aria-hidden />
      {children}
    </h3>
  );
}

function PortfolioCard({
  entry,
  onOpenPartner,
}: {
  entry: PortfolioEntry;
  onOpenPartner: (partner: Partner) => void;
}) {
  const status = statusUI[entry.status];
  const collaborator = entry.collaborator;
  return (
    <li>
      <div
        className="org-card org-card--project"
        style={toneStyle(status.tone)}
      >
        <span className="org-card__leading" aria-hidden="true">
          <FolderKanban size={19} />
        </span>
        <span className="org-card__body">
          <span className="org-card__title">{entry.title}</span>
          <span className="org-card__meta">
            {collaborator ? (
              <button
                type="button"
                className="org-text-link profile-popup__partner-link"
                aria-label={`View ${collaborator.name} public profile`}
                onClick={() => onOpenPartner(collaborator)}
              >
                {collaborator.name}
              </button>
            ) : (
              entry.context
            )}
          </span>
          <span className="org-card__description">{entry.description}</span>
        </span>
        <span className="org-card__actions">
          <span className="org-status">
            <status.Icon size={14} aria-hidden />
            {status.label}
          </span>
        </span>
      </div>
    </li>
  );
}

/**
 * Public profile for any company or student organization. Collaborator names
 * open their profile in this same modal; Back restores the previous profile's
 * tab and scroll position.
 */
export function PartnerProfilePopup({
  partner: initialPartner,
  savedIds,
  ownPartnerId,
  onClose,
  onSave,
  onCollaborate,
}: {
  partner: Partner;
  savedIds: readonly string[];
  /** The signed-in workspace's own listing; its profile has no actions. */
  ownPartnerId?: string;
  onClose: () => void;
  onSave: (partnerId: string) => void;
  onCollaborate: (partner: Partner) => void;
}) {
  const [partner, setPartner] = useState(initialPartner);
  const [tab, setTab] = useState<PortfolioTab>("all");
  const [history, setHistory] = useState<ProfileVisit[]>([]);
  const restore = useRef<{ scroll: ProfileVisit["scroll"]; focus: boolean }>(
    null,
  );
  const listRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Partial<Record<PortfolioTab, HTMLButtonElement>>>({});
  const baseId = useId();

  const entries = portfolioEntries(portfolioFor(partner.id), requestPartners);
  const tabs = portfolioTabs(entries);
  const activeTab = tabs.some((item) => item.tab === tab) ? tab : "all";
  const visible = filterPortfolio(entries, activeTab);
  const audience = portfolioFor(partner.id)?.audience;
  const own = byIdOrUndefined(ownPartnerId);
  const isOwn = own?.id === partner.id;
  const canRequest = !isOwn && (!own || own.type !== partner.type);
  const saved = savedIds.includes(partner.id);
  const previous = history.length
    ? byIdOrUndefined(history.at(-1)!.partnerId)
    : undefined;

  // Apply the scroll position for the profile now on screen.
  useLayoutEffect(() => {
    const pending = restore.current;
    if (!pending) return;
    restore.current = null;
    if (listRef.current) listRef.current.scrollTop = pending.scroll.list;
    if (bodyRef.current) bodyRef.current.scrollTop = pending.scroll.body;
    if (pending.focus)
      (backRef.current ?? titleRef.current)?.focus({ preventScroll: true });
  }, [partner.id]);

  const currentScroll = () => ({
    list: listRef.current?.scrollTop ?? 0,
    body: bodyRef.current?.scrollTop ?? 0,
  });

  function openPartner(next: Partner) {
    if (next.id === partner.id) return;
    setHistory((list) =>
      pushVisit(list, {
        partnerId: partner.id,
        tab: activeTab,
        scroll: currentScroll(),
      }),
    );
    restore.current = { scroll: { list: 0, body: 0 }, focus: true };
    setPartner(next);
    setTab("all");
  }

  function goBack() {
    const { visit, history: rest } = popVisit(history);
    const back = visit && byIdOrUndefined(visit.partnerId);
    if (!visit || !back) return;
    restore.current = { scroll: visit.scroll, focus: true };
    setHistory(rest);
    setPartner(back);
    setTab(visit.tab);
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    const target = tabs[next].tab;
    selectTab(target);
    tabRefs.current[target]?.focus();
  }

  function selectTab(next: PortfolioTab) {
    setTab(next);
    if (listRef.current) listRef.current.scrollTop = 0;
  }

  const tabId = (item: PortfolioTab) => `${baseId}-tab-${item}`;
  const panelId = `${baseId}-portfolio`;

  return (
    <ProfilePopup
      title={partner.name}
      titleRef={titleRef}
      subtitle={partner.industry}
      initials={partner.initials}
      closeLabel="Close partner profile"
      onClose={onClose}
      badge={
        partner.verified && (
          <span className="profile-popup__verified">
            <ShieldCheck size={14} aria-hidden="true" /> Verification listed
          </span>
        )
      }
      leadingAction={
        previous && (
          <button
            type="button"
            ref={backRef}
            className="org-button org-button--secondary profile-popup__back"
            aria-label={`Back to ${previous.name}`}
            onClick={goBack}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
        )
      }
      actions={
        !isOwn && (
          <button
            type="button"
            className="org-button org-button--secondary"
            aria-pressed={saved}
            onClick={() => onSave(partner.id)}
          >
            <Bookmark
              size={16}
              fill={saved ? "currentColor" : "none"}
              aria-hidden="true"
            />
            {saved ? "Saved" : "Save partner"}
          </button>
        )
      }
      footer={
        canRequest && (
          <button
            type="button"
            className="org-button org-button--primary profile-popup__primary"
            onClick={() => onCollaborate(partner)}
          >
            <MessageCircle size={17} aria-hidden="true" /> Request
            collaboration
          </button>
        )
      }
    >
      <div className="profile-popup__body" ref={bodyRef}>
        <div className="profile-popup__summary">
          <dl className="profile-popup__facts">
            <div>
              <dt>Partner type</dt>
              <dd>{partner.type}</dd>
            </div>
            <div>
              <dt>Partner rating</dt>
              <dd>
                {partner.rating} / 5
                <small>
                  {" "}
                  ·{" "}
                  {partner.reviews
                    ? `${partner.reviews} reviews`
                    : "Sample score"}
                </small>
              </dd>
            </div>
            {partner.demoStudentReach !== undefined && (
              <div>
                <dt>Estimated student reach</dt>
                <dd>
                  {partner.demoStudentReach.toLocaleString("en-US")} students
                </dd>
              </div>
            )}
          </dl>
          <div className="profile-popup__overview">
            <section>
              <SectionHeading Icon={Info}>About</SectionHeading>
              <p>{partner.description}</p>
            </section>
            {audience && (
              <section>
                <SectionHeading Icon={Users}>Audience &amp; reach</SectionHeading>
                <p>{audience}</p>
              </section>
            )}
            {partner.formats.length > 0 && (
              <section>
                <SectionHeading Icon={Target}>
                  Partnership interests
                </SectionHeading>
                <ul className="org-tags" role="list">
                  {partner.formats.map((format) => (
                    <li key={format}>{format}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <section
          className="profile-popup__portfolio"
          aria-labelledby={`${baseId}-portfolio-heading`}
        >
          <div className="profile-popup__portfolio-head">
            <SectionHeading
              Icon={BriefcaseBusiness}
              id={`${baseId}-portfolio-heading`}
            >
              Partnership portfolio
            </SectionHeading>
            {entries.length > 0 && (
              <div
                className="profile-popup__tabs"
                role="tablist"
                aria-label="Filter partnership portfolio"
              >
                {tabs.map((item, index) => (
                  <button
                    key={item.tab}
                    ref={(node) => {
                      if (node) tabRefs.current[item.tab] = node;
                    }}
                    type="button"
                    role="tab"
                    id={tabId(item.tab)}
                    aria-selected={item.tab === activeTab}
                    aria-controls={panelId}
                    tabIndex={item.tab === activeTab ? 0 : -1}
                    onClick={() => selectTab(item.tab)}
                    onKeyDown={(event) => moveTab(event, index)}
                  >
                    {tabLabel(item.tab)}
                    <sup aria-label={`${item.count} entries`}>
                      {item.count}
                    </sup>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div
            className="profile-popup__list"
            ref={listRef}
            id={panelId}
            role={entries.length ? "tabpanel" : undefined}
            aria-labelledby={entries.length ? tabId(activeTab) : undefined}
            tabIndex={0}
          >
            {visible.length ? (
              <ul className="org-cards" role="list">
                {visible.map((entry) => (
                  <PortfolioCard
                    key={entry.key}
                    entry={entry}
                    onOpenPartner={openPartner}
                  />
                ))}
              </ul>
            ) : (
              <p className="profile-popup__empty">
                No public partnership entries yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </ProfilePopup>
  );
}

function byIdOrUndefined(id: string | undefined) {
  return id ? requestPartners.find((item) => item.id === id) : undefined;
}
