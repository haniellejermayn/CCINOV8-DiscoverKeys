import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  MessageSquare,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { byId, type Doc, type Message, type Partner } from "./data";
import "./messagesWorkspace.css";

const views = ["All", "With messages", "No messages"] as const;
type InboxView = (typeof views)[number];

export function MessagesWorkspace({
  conversationIds,
  messages,
  documents,
  activeId,
  threadOpen,
  draft,
  onSelect,
  onBack,
  onDraft,
  onSave,
  onProfile,
  onDocument,
}: {
  conversationIds: string[];
  messages: Message[];
  documents: Doc[];
  activeId: string;
  threadOpen: boolean;
  draft: string;
  onSelect: (id: string) => void;
  onBack: () => void;
  onDraft: (value: string) => void;
  onSave: () => void;
  onProfile: (partner: Partner) => void;
  onDocument: (doc: Doc) => void;
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<InboxView>("All");
  const activeRow = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const threadTitle = useRef<HTMLHeadingElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const focusOnViewChange = useRef(false);
  const partner = byId(activeId);
  const thread = messages.filter((message) => message.partnerId === activeId);
  const relatedDocs = documents.filter((item) => item.partnerId === activeId);
  const latestByPartner = new Map<
    string,
    { message: Message; index: number }
  >();
  messages.forEach((message, index) => {
    latestByPartner.set(message.partnerId, { message, index });
  });
  const searchText = query.trim().toLowerCase();
  const conversations = conversationIds
    .map((id) => ({ partner: byId(id), latest: latestByPartner.get(id) }))
    .filter(({ partner: entry, latest }) => {
      const matchesView =
        view === "All" || (view === "With messages" ? !!latest : !latest);
      return (
        matchesView &&
        (!searchText ||
          `${entry.name} ${entry.industry} ${entry.id === "confidently" ? "Bianca Rice" : ""}`
            .toLowerCase()
            .includes(searchText) ||
          messages.some(
            (message) =>
              message.partnerId === entry.id &&
              message.body.toLowerCase().includes(searchText),
          ))
      );
    })
    .sort((a, b) => (b.latest?.index ?? -1) - (a.latest?.index ?? -1));
  const lastMessageId = thread.at(-1)?.id;

  useEffect(() => {
    if (reader.current) reader.current.scrollTop = reader.current.scrollHeight;
  }, [activeId, lastMessageId, threadOpen]);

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

  return (
    <div className="messages-page">
      <h1>Messages</h1>
      <div className="messages-inbox" data-thread-open={threadOpen}>
        <section className="messages-list" aria-labelledby="inbox-heading">
          <div className="messages-list__toolbar">
            <div className="messages-list__title">
              <h2 id="inbox-heading">Inbox</h2>
              <span aria-live="polite">
                {conversations.length}{" "}
                {conversations.length === 1 ? "conversation" : "conversations"}
              </span>
            </div>
            <div className="messages-search">
              <Search size={17} aria-hidden="true" />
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
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            <div
              className="messages-filters"
              role="group"
              aria-label="Filter conversations"
            >
              {views.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={view === item}
                  onClick={() => setView(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          {conversations.length ? (
            <ul className="messages-list__rows" role="list">
              {conversations.map(({ partner: entry, latest }) => (
                <li key={entry.id}>
                  <button
                    ref={entry.id === activeId ? activeRow : undefined}
                    type="button"
                    className="messages-row"
                    aria-current={entry.id === activeId ? "true" : undefined}
                    onClick={() => {
                      focusOnViewChange.current = !threadOpen;
                      onSelect(entry.id);
                    }}
                  >
                    <span className="messages-avatar" aria-hidden="true">
                      {entry.initials}
                    </span>
                    <span className="messages-row__body">
                      <span className="messages-row__name">{entry.name}</span>
                      <span className="messages-row__snippet">
                        {latest
                          ? `${latest.message.mine ? "You: " : ""}${latest.message.body}`
                          : "No messages yet"}
                      </span>
                    </span>
                    {latest && (
                      <span className="messages-row__time">
                        {latest.message.time}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="messages-empty">
              <h3>No matching conversations</h3>
              <p>Try another search or change the filter.</p>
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
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span className="messages-avatar" aria-hidden="true">
              {partner.initials}
            </span>
            <div className="messages-reader__identity">
              <h2 id="message-thread-heading" ref={threadTitle} tabIndex={-1}>
                {partner.name}
              </h2>
              <p>
                {partner.id === "confidently" ? "Bianca Rice · " : ""}
                {partner.industry}
              </p>
            </div>
            <button
              type="button"
              className="messages-profile-link"
              onClick={() => onProfile(partner)}
            >
              <UserRound size={16} aria-hidden="true" />
              <span>View partner profile</span>
            </button>
          </header>

          <div ref={reader} className="messages-reader__scroll">
            {thread.length ? (
              <ol
                className="messages-thread"
                role="list"
                aria-label="Message history"
              >
                {thread.map((message) => (
                  <li key={message.id}>
                    <div className="messages-thread__sender">
                      <span className="messages-avatar" aria-hidden="true">
                        {message.mine ? "Y" : partner.initials}
                      </span>
                      <strong>
                        {message.mine
                          ? "You"
                          : partner.id === "confidently"
                            ? "Bianca Rice"
                            : partner.name}
                      </strong>
                      <span>{message.time}</span>
                    </div>
                    <p>{message.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="messages-empty">
                <MessageSquare size={24} aria-hidden="true" />
                <h3>Start the conversation</h3>
                <p>Write an introduction to {partner.name}.</p>
              </div>
            )}
            {relatedDocs.length > 0 && (
              <section
                className="messages-documents"
                aria-labelledby="messages-documents-heading"
              >
                <h3 id="messages-documents-heading">Related documents</h3>
                <ul role="list">
                  {relatedDocs.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => onDocument(item)}>
                        <FileText size={18} aria-hidden="true" />
                        <span>
                          {item.name}
                          <small>{item.status}</small>
                        </span>
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <form
            className="messages-composer"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) onSave();
            }}
          >
            <label htmlFor="inbox-reply">
              {thread.length ? "Reply" : "Message"}
            </label>
            <textarea
              id="inbox-reply"
              rows={3}
              placeholder={`Write to ${partner.name}…`}
              value={draft}
              onChange={(event) => onDraft(event.target.value)}
            />
            <div className="messages-composer__footer">
              <span>Saved in your workspace</span>
              <button type="submit" disabled={!draft.trim()}>
                Save message
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
