import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Files,
  Handshake,
  Mail,
  MailOpen,
  MessageCircle,
  MoreHorizontal,
  Search,
  SendHorizontal,
  UserRound,
  X,
} from "lucide-react";
import {
  byId,
  type Collab,
  type DemoState,
  type Doc,
  type Message,
  type Partner,
} from "./data";
import { documentStatusUI } from "./DocumentsWorkspace";
import { toneStyle } from "./CollaborationsWorkspace";
import {
  conversationIntro,
  emptyConversationIntro,
  inboxRows,
  inboxStamp,
  messageTimeline,
  threadItems,
  unreadBoundary,
  type ThreadItem,
} from "./messageLogic";
import "./messagesWorkspace.css";

/** The seed's Confidently U thread is signed by its partnerships lead. */
const contactName = (partner: Partner) =>
  partner.id === "confidently" ? "Bianca Rice" : partner.name;

const NEAR_BOTTOM = 96;

export function MessagesWorkspace({
  conversationIds,
  messages,
  collabs,
  marks,
  documents,
  activeId,
  threadOpen,
  draft,
  onSelect,
  onBack,
  onDraft,
  onSend,
  onMarkUnread,
  onMarkRead,
  onProfile,
  onDocument,
}: {
  conversationIds: string[];
  messages: Message[];
  collabs: Collab[];
  marks: DemoState["conversationMarks"];
  documents: Doc[];
  activeId: string;
  threadOpen: boolean;
  draft: string;
  onSelect: (id: string) => void;
  onBack: () => void;
  onDraft: (value: string) => void;
  onSend: () => void;
  onMarkUnread: (id: string) => void;
  onMarkRead: (id: string) => void;
  onProfile: (partner: Partner) => void;
  onDocument: (doc: Doc) => void;
}) {
  const [query, setQuery] = useState("");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);
  // Where unread messages began when this conversation was opened. Taken
  // before the thread is marked read so the line outlives the inbox badge.
  const [opened, setOpened] = useState(() => ({
    id: activeId,
    from: unreadBoundary(messages, marks, activeId),
  }));
  if (opened.id !== activeId) {
    setOpened({ id: activeId, from: unreadBoundary(messages, marks, activeId) });
    setDocsOpen(false);
  }

  const activeRow = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const threadTitle = useRef<HTMLHeadingElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const nearBottom = useRef(true);
  const focusOnViewChange = useRef(false);

  const partner = byId(activeId);
  const now = Date.now();
  const timeline = useMemo(() => messageTimeline(messages), [messages]);
  const thread = messages.filter((message) => message.partnerId === activeId);
  const intro = thread.length
    ? conversationIntro(thread, collabs, timeline)
    : emptyConversationIntro(activeId, collabs);
  const items = threadItems(thread, {
    intro,
    newFrom: opened.from,
    timeline,
  });
  const relatedDocs = documents.filter((item) => item.partnerId === activeId);

  const searchText = query.trim().toLowerCase();
  const rows = inboxRows({
    ids: conversationIds,
    messages,
    collabs,
    marks,
    now,
  }).filter(({ partnerId, preview }) => {
    if (!searchText) return true;
    const entry = byId(partnerId);
    return (
      [entry.name, entry.industry, contactName(entry), preview ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(searchText) ||
      messages.some(
        (message) =>
          message.partnerId === partnerId &&
          message.body.toLowerCase().includes(searchText),
      )
    );
  });

  const open = (id: string) => {
    focusOnViewChange.current = !threadOpen;
    setMenuFor(null);
    setOpened({ id, from: unreadBoundary(messages, marks, id) });
    if (id !== activeId) setDocsOpen(false);
    onSelect(id);
  };

  const scrollToBottom = () => {
    const el = reader.current;
    if (el) el.scrollTop = el.scrollHeight;
    nearBottom.current = true;
  };

  // Opening a conversation lands on the first unread message, else the end.
  useLayoutEffect(() => {
    const el = reader.current;
    if (!el) return;
    const line = el.querySelector<HTMLElement>("[data-new-messages]");
    if (line) {
      el.scrollTop = Math.max(0, line.offsetTop - el.offsetTop - 12);
      nearBottom.current =
        el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
    } else scrollToBottom();
  }, [opened, threadOpen]);

  // New messages: follow your own sends; follow incoming ones only when the
  // reader is already at the end, so older messages stay where they are.
  const last = thread.at(-1);
  const lastSeen = useRef({ id: activeId, last: last?.id });
  useLayoutEffect(() => {
    const previous = lastSeen.current;
    lastSeen.current = { id: activeId, last: last?.id };
    if (previous.id !== activeId || previous.last === last?.id) return;
    if (last?.mine || nearBottom.current) scrollToBottom();
  }, [activeId, last?.id, last?.mine]);

  // Opening or closing documents changes the reader height; keep the end in view.
  useLayoutEffect(() => {
    if (nearBottom.current) scrollToBottom();
  }, [docsOpen]);

  useLayoutEffect(() => {
    if (!focusOnViewChange.current) return;
    focusOnViewChange.current = false;
    if (!threadOpen) {
      (activeRow.current ?? search.current)?.focus({ preventScroll: true });
      return;
    }
    if (backButton.current?.getClientRects().length) {
      threadTitle.current?.focus({ preventScroll: true });
    }
  }, [threadOpen]);

  // The composer grows with its text up to its CSS max-height.
  useLayoutEffect(() => {
    const el = composer.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + (el.offsetHeight - el.clientHeight)}px`;
  }, [draft, activeId]);

  const send = () => {
    if (!draft.trim()) return;
    onSend();
    composer.current?.focus();
  };

  const onComposerKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    )
      return;
    event.preventDefault();
    send();
  };

  return (
    <div className="messages-page">
      <div className="messages-heading">
        <h1>Messages</h1>
        <p className="messages-description">
          Connect and communicate with potential and existing partners.
        </p>
      </div>
      <div className="messages-inbox" data-thread-open={threadOpen}>
        <section className="messages-list" aria-labelledby="inbox-heading">
          <div className="messages-list__toolbar">
            <div className="messages-list__title">
              <h2 id="inbox-heading">Inbox</h2>
              <span aria-live="polite">
                {rows.length}{" "}
                {rows.length === 1 ? "conversation" : "conversations"}
              </span>
            </div>
            <div className="messages-search">
              <Search size={16} aria-hidden="true" />
              <input
                ref={search}
                type="search"
                aria-label="Search conversations"
                placeholder="Search conversations…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          {rows.length ? (
            <ul className="messages-list__rows" role="list">
              {rows.map((row, index) => {
                const entry = byId(row.partnerId);
                const selected = entry.id === activeId;
                const stamp = inboxStamp(row, now);
                const unread = row.unread > 0;
                return (
                  <li
                    key={entry.id}
                    className="messages-row"
                    data-selected={selected || undefined}
                    data-unread={unread || undefined}
                    data-tone={index % 2 ? "teal" : undefined}
                  >
                    <button
                      ref={selected ? activeRow : undefined}
                      type="button"
                      className="messages-row__open"
                      aria-current={selected ? "true" : undefined}
                      onClick={() => open(entry.id)}
                    >
                      <span className="messages-avatar" aria-hidden="true">
                        {entry.initials}
                      </span>
                      <span className="messages-row__body">
                        <span className="messages-row__name">{entry.name}</span>
                        <span className="messages-row__snippet">
                          {row.preview
                            ? `${row.mine ? "You: " : ""}${row.preview}`
                            : "No messages yet"}
                        </span>
                      </span>
                      <span className="messages-row__meta">
                        {stamp && (
                          <span className="messages-row__time">{stamp}</span>
                        )}
                        {unread && (
                          <span
                            className="messages-unread"
                            aria-label={`${row.unread} unread`}
                          >
                            {row.unread > 99 ? "99+" : row.unread}
                          </span>
                        )}
                      </span>
                    </button>
                    <ConversationMenu
                      name={entry.name}
                      unread={unread}
                      isOpen={menuFor === entry.id}
                      onToggle={(next) => setMenuFor(next ? entry.id : null)}
                      onMarkRead={() => onMarkRead(entry.id)}
                      onMarkUnread={() => onMarkUnread(entry.id)}
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="messages-empty">
              <h3>
                {conversationIds.length
                  ? "No matching conversations"
                  : "No conversations yet"}
              </h3>
              <p>
                {conversationIds.length
                  ? "Try another name or message."
                  : "Send a collaboration request to start one."}
              </p>
            </div>
          )}
        </section>

        <section
          className="messages-reader"
          aria-labelledby="message-thread-heading"
        >
          <header className="messages-reader__header">
            <button
              ref={backButton}
              type="button"
              className="messages-back"
              aria-label="Back to inbox"
              onClick={() => {
                focusOnViewChange.current = true;
                onBack();
              }}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <span className="messages-avatar" aria-hidden="true">
              {partner.initials}
            </span>
            <div className="messages-reader__identity">
              <h2 id="message-thread-heading" ref={threadTitle} tabIndex={-1}>
                {partner.name}
              </h2>
              <p>{partner.industry}</p>
            </div>
            <button
              type="button"
              className="messages-profile-link"
              onClick={() => onProfile(partner)}
            >
              <UserRound size={15} aria-hidden="true" />
              <span>View partner profile</span>
            </button>
          </header>

          {relatedDocs.length > 0 && (
            <section
              className="messages-documents"
              aria-labelledby="messages-documents-heading"
              data-open={docsOpen}
            >
              <h3>
                <button
                  id="messages-documents-heading"
                  type="button"
                  className="messages-documents__toggle"
                  aria-expanded={docsOpen}
                  aria-controls="messages-documents-list"
                  onClick={() => setDocsOpen((value) => !value)}
                >
                  <Files size={15} aria-hidden="true" />
                  <span>Related documents</span>
                  <span className="messages-documents__count">
                    {relatedDocs.length}
                  </span>
                  <ChevronDown
                    className="messages-documents__chevron"
                    size={16}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {docsOpen && (
                <ul id="messages-documents-list" role="list">
                  {relatedDocs.map((item) => {
                    const state = documentStatusUI[item.status];
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="messages-document"
                          style={toneStyle(state.tone)}
                          aria-label={`Open ${item.name || "Untitled document"} — ${state.label}`}
                          onClick={() => onDocument(item)}
                        >
                          <span
                            className="messages-document__icon"
                            aria-hidden="true"
                          >
                            <state.Icon size={17} />
                          </span>
                          <span className="messages-document__body">
                            <strong>{item.name || "Untitled document"}</strong>
                            <small>{item.kind || partner.name}</small>
                          </span>
                          <span className="messages-document__status">
                            {state.label}
                          </span>
                          <ChevronRight
                            className="messages-document__chevron"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          <div
            ref={reader}
            className="messages-reader__scroll"
            onScroll={(event) => {
              const el = event.currentTarget;
              nearBottom.current =
                el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
            }}
          >
            {items.length ? (
              <ol
                className="messages-thread"
                role="list"
                aria-label="Message history"
              >
                {items.map((item) => (
                  <ThreadEntry
                    key={item.key}
                    item={item}
                    partner={partner}
                    profileName="You"
                  />
                ))}
              </ol>
            ) : (
              <div className="messages-empty messages-empty--thread">
                <MessageCircle size={22} aria-hidden="true" />
                <h3>Start the conversation</h3>
                <p>Introduce your organization to {partner.name}.</p>
              </div>
            )}
          </div>

          <form
            className="messages-composer"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <div className="messages-composer__row">
              <textarea
                ref={composer}
                id="inbox-reply"
                rows={1}
                aria-label={`Message ${partner.name}`}
                aria-describedby="inbox-reply-hint"
                placeholder="Write a message..."
                value={draft}
                onChange={(event) => onDraft(event.target.value)}
                onKeyDown={onComposerKey}
              />
              <button
                type="submit"
                className="messages-send"
                aria-label="Send message"
                disabled={!draft.trim()}
              >
                <SendHorizontal size={18} aria-hidden="true" />
              </button>
            </div>
            <p id="inbox-reply-hint" className="messages-composer__hint">
              Enter to send · Shift + Enter for a new line
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

function ThreadEntry({
  item,
  partner,
  profileName,
}: {
  item: ThreadItem;
  partner: Partner;
  profileName: string;
}) {
  if (item.kind === "date")
    return (
      <li className="messages-separator" role="separator">
        <span>{item.label}</span>
      </li>
    );
  if (item.kind === "new")
    return (
      <li
        className="messages-separator messages-separator--new"
        data-new-messages
        role="separator"
      >
        <span>New messages</span>
      </li>
    );
  if (item.kind === "request")
    return (
      <IntroCard
        body={item.collab.message}
        sender={item.collab.incoming ? partner.name : profileName}
        detail="Collaboration request"
      />
    );
  const { message } = item;
  if (item.intro)
    return (
      <IntroCard
        body={message.body}
        sender={message.mine ? profileName : partner.name}
        detail={item.stamp}
      />
    );
  return (
    <li
      className="messages-bubble-row"
      data-mine={message.mine || undefined}
      data-start={item.groupStart || undefined}
      data-end={item.groupEnd || undefined}
    >
      {!message.mine &&
        (item.groupStart ? (
          <span
            className="messages-avatar messages-avatar--small"
            aria-hidden="true"
          >
            {partner.initials}
          </span>
        ) : (
          <span className="messages-avatar-gap" aria-hidden="true" />
        ))}
      <div className="messages-bubble-stack">
        <p className="messages-bubble">
          <span className="messages-visually-hidden">
            {message.mine ? "You" : contactName(partner)}:{" "}
          </span>
          {message.body}
        </p>
        {item.groupEnd && (
          <span className="messages-bubble__time">{item.stamp}</span>
        )}
      </div>
    </li>
  );
}

function IntroCard({
  body,
  sender,
  detail,
}: {
  body: string;
  sender: string;
  detail: string;
}) {
  return (
    <li className="messages-intro">
      <p className="messages-intro__title">
        <Handshake size={16} aria-hidden="true" />
        Introduction message
      </p>
      <p className="messages-intro__body">{body}</p>
      <p className="messages-intro__meta">
        {sender}
        {detail && ` · ${detail}`}
      </p>
    </li>
  );
}

function ConversationMenu({
  name,
  unread,
  isOpen,
  onToggle,
  onMarkRead,
  onMarkUnread,
}: {
  name: string;
  unread: boolean;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onMarkRead: () => void;
  onMarkUnread: () => void;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const firstItem = useRef<HTMLButtonElement>(null);
  const toggle = useRef(onToggle);
  toggle.current = onToggle;

  useEffect(() => {
    if (!isOpen) return;
    firstItem.current?.focus();
    const close = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node))
        toggle.current(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  const choose = (action: () => void) => {
    onToggle(false);
    action();
    trigger.current?.focus();
  };

  return (
    <div
      ref={wrapper}
      className="messages-row__menu"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.stopPropagation();
          onToggle(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="messages-row__more"
        aria-label={`Options for ${name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => onToggle(!isOpen)}
      >
        <MoreHorizontal size={16} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="messages-menu" role="menu" aria-label={name}>
          {unread ? (
            <button
              ref={firstItem}
              type="button"
              role="menuitem"
              onClick={() => choose(onMarkRead)}
            >
              <MailOpen size={15} aria-hidden="true" />
              Mark as read
            </button>
          ) : (
            <button
              ref={firstItem}
              type="button"
              role="menuitem"
              onClick={() => choose(onMarkUnread)}
            >
              <Mail size={15} aria-hidden="true" />
              Mark as unread
            </button>
          )}
        </div>
      )}
    </div>
  );
}
