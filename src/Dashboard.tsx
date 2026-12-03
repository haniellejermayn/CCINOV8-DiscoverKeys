import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Avatar } from "@astryxdesign/core/Avatar";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  FileText,
  Mail,
  MessageCircle,
} from "lucide-react";
import {
  byId,
  type Collab,
  type DemoState,
  type Doc,
  type Message,
} from "./data";
import { s } from "./styles";
import "./dashboard.css";

/** Grouped collaboration views shared by the Dashboard and Collaborations page. */
export type CollabGroup = "Current" | "Active inquiries" | "Needs my review";

/** Inquiries the signed-in workspace has received and has not yet answered. */
export const needsMyReview = (c: Collab) =>
  c.status === "Pending Review" && !!c.incoming;

export const isActiveInquiry = (c: Collab) =>
  c.status === "Pending Review" || c.status === "Under Partner Review";

export function matchesCollabGroup(c: Collab, group: CollabGroup) {
  if (group === "Current") return c.status !== "Completed";
  // Same rule as the To-do Inquiries tab: received, still awaiting our review.
  if (group === "Needs my review") return needsMyReview(c);
  return isActiveInquiry(c);
}

export const isUnreadIncoming = (m: Message) => !m.mine && !m.read;

type StageKey = "Active inquiries" | "Ongoing" | "Completed";
type StageFilter = StageKey | "Current";
type TaskTab = "Inquiries" | "Documents" | "Messages";
type CardKind = "action" | "waiting" | "accepted" | "completed";

/** Where a collaboration stands from the current user's point of view. */
function cardKind(c: Collab): CardKind {
  if (c.status === "Completed") return "completed";
  if (c.status === "Accepted") return "accepted";
  return needsMyReview(c) ? "action" : "waiting";
}

// What I need to do -> what I am waiting for -> what is ongoing -> what is done.
const kindRank: Record<CardKind, number> = {
  action: 0,
  waiting: 1,
  accepted: 2,
  completed: 3,
};

function prioritise(list: Collab[]) {
  return [...list].sort(
    (a, b) =>
      kindRank[cardKind(a)] - kindRank[cardKind(b)] ||
      // Oldest first within a level: the longest-waiting item leads.
      a.createdAt.localeCompare(b.createdAt),
  );
}

const stageMatch: Record<StageFilter, (c: Collab) => boolean> = {
  Current: (c) => c.status !== "Completed",
  "Active inquiries": isActiveInquiry,
  Ongoing: (c) => c.status === "Accepted",
  Completed: (c) => c.status === "Completed",
};

const stageHeading: Record<StageFilter, string> = {
  Current: "Current collaborations",
  "Active inquiries": "Active inquiries",
  Ongoing: "Ongoing collaborations",
  Completed: "Completed collaborations",
};

/** Collaborations page view that "View all" opens for each dashboard filter. */
export type CollabPageView = CollabGroup | Collab["status"];
const stageView: Record<StageFilter, CollabPageView> = {
  Current: "Current",
  "Active inquiries": "Active inquiries",
  Ongoing: "Accepted",
  Completed: "Completed",
};

const stages: { key: StageKey; tone: string }[] = [
  { key: "Active inquiries", tone: "inquiry" },
  { key: "Ongoing", tone: "ongoing" },
  { key: "Completed", tone: "completed" },
];

function StageIcon({ tone }: { tone: string }) {
  return (
    <svg
      className="dk-stage__icon"
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="20"
        cy="20"
        r="16.7"
        strokeDasharray={tone === "inquiry" ? "4.1 3.1" : undefined}
        fill={tone === "completed" ? "currentColor" : "none"}
      />
      {tone === "inquiry" ? (
        <path d="M25.5 18.7a6 6 0 0 1-6 6 6.7 6.7 0 0 1-2.4-.5l-3.7 1 1-3.4a6 6 0 1 1 11.1-3.1z" />
      ) : (
        <path
          d="m13 20 5 5 9-10"
          className={tone === "completed" ? "dk-stage__tick" : undefined}
        />
      )}
    </svg>
  );
}

function CardIcon({ kind }: { kind: CardKind }) {
  if (kind === "waiting") return <Clock3 size={24} aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {kind === "action" ? (
        <>
          <circle cx="12" cy="12" r="9" strokeDasharray="3 2.5" />
          <path d="M12 7.5v5m0 3.5h.01" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle
            cx="12"
            cy="12"
            r="9"
            fill={kind === "completed" ? "currentColor" : "none"}
          />
          <path
            d="m8 12 3 3 5-6"
            className={kind === "completed" ? "dk-stage__tick" : undefined}
          />
        </>
      )}
    </svg>
  );
}

function CollabCard({ c, onOpen }: { c: Collab; onOpen: () => void }) {
  const kind = cardKind(c);
  const tags = c.scope
    .split("·")
    .map((tag) => tag.trim())
    .filter(Boolean);
  return (
    <button
      type="button"
      className="dk-collab"
      data-kind={kind}
      onClick={onOpen}
    >
      <span className="dk-collab__top">
        <span className="dk-collab__icon">
          <CardIcon kind={kind} />
        </span>
        <span className="dk-collab__name">
          <strong>{byId(c.partnerId).name}</strong>
          <span>{c.program}</span>
        </span>
        <span className="dk-collab__status">
          {c.status}
          {kind === "action" && (
            <span className="dk-visually-hidden">, needs your review</span>
          )}
        </span>
        <ChevronRight className="dk-chevron" size={17} aria-hidden="true" />
      </span>
      {tags.length > 0 && (
        <span className="dk-tags">
          {tags.map((tag) => (
            <span key={tag} className="dk-tag">
              {tag}
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

function TextLink({
  label,
  href,
  onClick,
  ariaLabel,
}: {
  label: string;
  href: string;
  onClick: () => void;
  ariaLabel?: string;
}) {
  return (
    <a
      className="dk-text-link"
      href={href}
      aria-label={ariaLabel}
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      {label}
      <ArrowRight size={14} aria-hidden="true" />
    </a>
  );
}

function Frame({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <VStack as="section" className="dk-frame" aria-labelledby={id}>
      <HStack className="dk-frame__head" vAlign="center" gap={3}>
        <Heading level={2} id={id} className="dk-frame__title">
          {title}
        </Heading>
        {action}
      </HStack>
      {children}
    </VStack>
  );
}

function EmptyList({ title, body }: { title: string; body: string }) {
  return (
    <VStack className="dk-empty" gap={1} hAlign="center">
      <Text weight="bold">{title}</Text>
      <Text size="sm" color="secondary">
        {body}
      </Text>
    </VStack>
  );
}

const recorded = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function Dashboard({
  data,
  roleLabel,
  onDiscover,
  onOpenCollab,
  onViewCollabs,
  onOpenDoc,
  onViewDocs,
  onOpenChat,
  onViewMessages,
}: {
  data: DemoState;
  roleLabel: string;
  onDiscover: () => void;
  onOpenCollab: (id: string) => void;
  onViewCollabs: (view: CollabPageView) => void;
  onOpenDoc: (id: string) => void;
  onViewDocs: () => void;
  onOpenChat: (partnerId: string) => void;
  onViewMessages: () => void;
}) {
  const [stage, setStage] = useState<StageFilter>("Current");
  const tabRefs = useRef<Partial<Record<TaskTab, HTMLButtonElement | null>>>(
    {},
  );

  const shown = prioritise(data.collabs.filter(stageMatch[stage]));
  const attention = data.collabs.filter(needsMyReview);

  const inquiries = prioritise(attention);
  // No assignee or deadline is stored, so every document "In review" counts,
  // and the one recorded earliest has waited longest.
  const docs = data.docs
    .filter((d) => d.status === "In review")
    .sort((a, b) => a.date.localeCompare(b.date));
  const conversations = unreadConversations(data.messages);
  const unread = conversations.reduce((n, c) => n + c.count, 0);

  const tabs: { key: TaskTab; Icon: typeof Mail; count: number }[] = [
    { key: "Inquiries", Icon: MessageCircle, count: inquiries.length },
    { key: "Documents", Icon: FileText, count: docs.length },
    { key: "Messages", Icon: Mail, count: unread },
  ];
  // Open on the first tab with outstanding items. Chosen once per visit, so a
  // manual selection is never overridden while the Dashboard stays open.
  const [tab, setTab] = useState<TaskTab>(
    () => tabs.find(({ count }) => count > 0)?.key ?? "Inquiries",
  );

  function moveTab(event: KeyboardEvent<HTMLButtonElement>) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const i = tabs.findIndex(({ key }) => key === tab);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (i + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) %
            tabs.length;
    setTab(tabs[next].key);
    tabRefs.current[tabs[next].key]?.focus();
  }

  const viewAll: Record<TaskTab, [string, string, () => void]> = {
    Inquiries: [
      "View all inquiries",
      "#Collaborations",
      () => onViewCollabs("Needs my review"),
    ],
    Documents: ["View all documents", "#Documents", onViewDocs],
    Messages: ["View all messages", "#Messages", onViewMessages],
  };
  const [linkLabel, linkHref, linkAction] = viewAll[tab];

  return (
    <VStack className="dk-dashboard" gap={4}>
      <HStack
        className="dk-welcome"
        gap={4}
        vAlign="center"
        justify="between"
        wrap="wrap"
      >
        <HStack gap={3} vAlign="center" className="dk-welcome__greeting">
          <Avatar name={data.profile.name} size="lg" shape="rounded" />
          <VStack gap={1}>
            <Heading level={1} className="dk-welcome__title">
              Welcome back, {data.profile.name}
            </Heading>
            <Text color="secondary">
              {data.profile.organization} · {roleLabel}
            </Text>
          </VStack>
        </HStack>
        <Button
          label="Discover opportunities"
          variant="primary"
          endContent={<ArrowRight size={17} aria-hidden="true" />}
          onClick={onDiscover}
        />
      </HStack>

      <VStack className="dk-grid" xstyle={s.dashboardFrames}>
        <Frame
          id="dash-collaborations"
          title="Collaborations"
          action={
            <TextLink
              label="View all"
              href="#Collaborations"
              ariaLabel={`View all ${stageHeading[stage].toLowerCase()}`}
              onClick={() => onViewCollabs(stageView[stage])}
            />
          }
        >
          <HStack
            as="ul"
            className="dk-stages"
            xstyle={s.dashboardThirds}
            role="list"
            aria-label="Filter collaborations by stage"
          >
            {stages.map(({ key, tone }, index) => {
              const count = data.collabs.filter(stageMatch[key]).length;
              return (
                <li key={key} className="dk-stages__item">
                  {index > 0 && (
                    <ArrowRight
                      className="dk-stages__arrow"
                      size={18}
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    className="dk-stage"
                    data-tone={tone}
                    data-attention={
                      tone === "inquiry" && attention.length > 0
                        ? "true"
                        : undefined
                    }
                    aria-pressed={stage === key}
                    title={
                      stage === key
                        ? "Show current collaborations"
                        : `Show ${key.toLowerCase()}`
                    }
                    onClick={() => setStage(stage === key ? "Current" : key)}
                  >
                    <span className="dk-stage__main">
                      <StageIcon tone={tone} />
                      <span className="dk-stage__num">{count}</span>
                    </span>
                    <span className="dk-stage__label">{key}</span>
                  </button>
                </li>
              );
            })}
          </HStack>
          <VStack
            as="ul"
            className="dk-scroll dk-scroll--collabs"
            role="list"
            aria-label={stageHeading[stage]}
            aria-live="polite"
          >
            {shown.length ? (
              shown.map((c) => (
                <li key={c.id}>
                  <CollabCard c={c} onOpen={() => onOpenCollab(c.id)} />
                </li>
              ))
            ) : (
              <li>
                <EmptyList
                  title="Nothing in this stage"
                  body="Collaborations will appear here as they progress."
                />
              </li>
            )}
          </VStack>
        </Frame>

        <Frame
          id="dash-todo"
          title="To-do"
          action={
            <TextLink label={linkLabel} href={linkHref} onClick={linkAction} />
          }
        >
          <HStack
            className="dk-tabs"
            xstyle={s.dashboardThirds}
            role="tablist"
            aria-label="To-do items"
          >
            {tabs.map(({ key, Icon, count }) => (
              <button
                key={key}
                ref={(node) => {
                  tabRefs.current[key] = node;
                }}
                type="button"
                role="tab"
                id={`dash-tab-${key}`}
                className="dk-tab"
                aria-selected={tab === key}
                aria-controls="dash-task-panel"
                tabIndex={tab === key ? 0 : -1}
                onClick={() => setTab(key)}
                onKeyDown={moveTab}
              >
                <Icon size={17} aria-hidden="true" />
                <span className="dk-tab__label">{key}</span>
                {/* A zero count keeps its slot (hidden) so labels stay aligned. */}
                <span
                  className="dk-count"
                  data-pending={count > 0 ? "true" : undefined}
                  aria-hidden={count === 0 ? "true" : undefined}
                  aria-label={
                    count > 0
                      ? `${count} ${count === 1 ? "item" : "items"} to do`
                      : undefined
                  }
                >
                  {count}
                </span>
              </button>
            ))}
          </HStack>
          <VStack
            className="dk-scroll"
            id="dash-task-panel"
            role="tabpanel"
            aria-labelledby={`dash-tab-${tab}`}
          >
            {tab === "Inquiries" ? (
              inquiries.length ? (
                <VStack as="ul" role="list" className="dk-list">
                  {inquiries.map((c) => (
                    <li key={c.id}>
                      <CollabCard c={c} onOpen={() => onOpenCollab(c.id)} />
                    </li>
                  ))}
                </VStack>
              ) : (
                <EmptyList
                  title="No inquiries need your review"
                  body="Inquiries waiting on a partner stay in Collaborations."
                />
              )
            ) : tab === "Documents" ? (
              docs.length ? (
                <VStack as="ul" role="list" className="dk-list">
                  {docs.map((d) => (
                    <li key={d.id}>
                      <DocRow doc={d} onOpen={() => onOpenDoc(d.id)} />
                    </li>
                  ))}
                </VStack>
              ) : (
                <EmptyList
                  title="No documents to review"
                  body="Documents marked “In review” will appear here."
                />
              )
            ) : conversations.length ? (
              <VStack as="ul" role="list" className="dk-list">
                {conversations.map((c) => (
                  <li key={c.partnerId}>
                    <MessageRow {...c} onOpen={() => onOpenChat(c.partnerId)} />
                  </li>
                ))}
              </VStack>
            ) : (
              <EmptyList
                title="You’re all caught up"
                body="New messages from partners will appear here."
              />
            )}
          </VStack>
        </Frame>
      </VStack>
    </VStack>
  );
}

function DocRow({ doc, onOpen }: { doc: Doc; onOpen: () => void }) {
  return (
    <button type="button" className="dk-task" onClick={onOpen}>
      <span className="dk-task__icon" aria-hidden="true">
        <FileText size={19} />
      </span>
      <span className="dk-task__body">
        <strong>{doc.name}</strong>
        <span className="dk-task__sub">
          {byId(doc.partnerId).name} · Recorded{" "}
          {recorded.format(new Date(doc.date))}
        </span>
        {doc.summary && <span className="dk-task__summary">{doc.summary}</span>}
      </span>
      <ChevronRight className="dk-chevron" size={17} aria-hidden="true" />
    </button>
  );
}

type Conversation = {
  partnerId: string;
  latest: Message;
  count: number;
  order: number;
};

/** Unread incoming messages grouped per partner, most recent activity first. */
function unreadConversations(messages: Message[]): Conversation[] {
  const byPartner = new Map<string, Conversation>();
  messages.forEach((m, order) => {
    if (!isUnreadIncoming(m)) return;
    const current = byPartner.get(m.partnerId);
    byPartner.set(m.partnerId, {
      partnerId: m.partnerId,
      latest: m,
      order,
      count: (current?.count ?? 0) + 1,
    });
  });
  return [...byPartner.values()].sort((a, b) => b.order - a.order);
}

function MessageRow({
  partnerId,
  latest,
  count,
  onOpen,
}: Conversation & { onOpen: () => void }) {
  const partner = byId(partnerId);
  return (
    <button type="button" className="dk-task dk-task--message" onClick={onOpen}>
      <span className="dk-task__icon dk-task__avatar" aria-hidden="true">
        {partner.initials}
      </span>
      <span className="dk-task__body">
        <strong>{partner.name}</strong>
        <span className="dk-task__preview">{latest.body}</span>
      </span>
      <span className="dk-task__meta">
        <span className="dk-task__time">{latest.time}</span>
        <span
          className="dk-count"
          data-pending="true"
          aria-label={`${count} unread ${count === 1 ? "message" : "messages"}`}
        >
          {count}
        </span>
      </span>
    </button>
  );
}
