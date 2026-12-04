import type { Collab, ConversationMark, DemoState, Message } from "./data";

/** Same rule as the Dashboard and profile: incoming and not yet viewed. */
export const isUnreadIncoming = (m: Message) => !m.mine && !m.read;

const MINUTE = 60_000;
const DAY = 86_400_000;

/** A time label from the seed ("18m ago", "Yesterday") rather than a real date. */
function relativeTime(label: string, now: number): number | undefined {
  const text = label.trim().toLowerCase();
  const ago = /^(\d+)\s*(m|mins?|minutes?|h|hrs?|hours?)\s+ago$/.exec(text);
  if (ago) return now - Number(ago[1]) * (ago[2][0] === "h" ? 60 : 1) * MINUTE;
  if (text === "just now" || text === "today") return now;
  if (text === "yesterday") return now - DAY;
  return undefined;
}

/** Absolute time of a message, when one can be recovered. */
export function messageTimestamp(m: Message, now = Date.now()) {
  const sent = m.sentAt ? Date.parse(m.sentAt) : NaN;
  if (Number.isFinite(sent)) return sent;
  const relative = relativeTime(m.time, now);
  if (relative !== undefined) return relative;
  const parsed = Date.parse(m.time);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** True when the message only kept a relative label, which is shown as-is. */
export const hasRelativeLabel = (m: Message) =>
  !m.sentAt && relativeTime(m.time, 0) !== undefined;

/**
 * Message times in storage order. Messages are always appended, so a time
 * never goes backwards; unknown or relative times inherit the previous one.
 */
export function messageTimeline(messages: Message[], now = Date.now()) {
  const times = new Map<string, number>();
  let previous = -Infinity;
  for (const m of messages) {
    const own = messageTimestamp(m, now);
    previous = Math.max(previous, own ?? previous);
    times.set(m.id, previous);
  }
  return times;
}

/** Collaboration dates are calendar days ("2026-11-18"), read in local time. */
export function calendarDay(date: string) {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (day) return new Date(+day[1], +day[2] - 1, +day[3]).getTime();
  const parsed = Date.parse(date);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * The collaboration request a conversation started from: the earliest open
 * request with this partner. Completed records hold an outcome, not an intro.
 */
export function originRequest(partnerId: string, collabs: Collab[]) {
  return collabs
    .map((collab, index) => ({ collab, index }))
    .filter(
      ({ collab }) =>
        collab.partnerId === partnerId &&
        collab.status !== "Completed" &&
        collab.message.trim(),
    )
    .sort(
      (a, b) =>
        (calendarDay(a.collab.createdAt) ?? Infinity) -
          (calendarDay(b.collab.createdAt) ?? Infinity) ||
        // Requests are prepended when created, so a later index is older.
        b.index - a.index,
    )[0]?.collab;
}

export type Intro =
  | { kind: "message"; messageId: string }
  | { kind: "request"; collab: Collab; time?: number };

/**
 * Where the conversation began. A request saved from the request form also
 * saved its text as the first message, so that message is the introduction.
 * Older sample requests have no message record; their stored request text is
 * shown instead, without creating a message for it.
 */
export function conversationIntro(
  thread: Message[],
  collabs: Collab[],
  timeline: Map<string, number>,
): Intro | undefined {
  const first = thread[0];
  const request = first
    ? originRequest(first.partnerId, collabs)
    : undefined;
  if (request && first) {
    if (first.body.trim() === request.message.trim())
      return { kind: "message", messageId: first.id };
    const requested = calendarDay(request.createdAt);
    const firstTime = timeline.get(first.id);
    if (
      requested !== undefined &&
      (firstTime === undefined || requested <= firstTime)
    )
      return { kind: "request", collab: request, time: requested };
  }
  return first ? { kind: "message", messageId: first.id } : undefined;
}

/** Intro for a conversation that has no messages yet. */
export function emptyConversationIntro(
  partnerId: string,
  collabs: Collab[],
): Intro | undefined {
  const request = originRequest(partnerId, collabs);
  return request
    ? { kind: "request", collab: request, time: calendarDay(request.createdAt) }
    : undefined;
}

export function unreadCount(
  partnerId: string,
  messages: Message[],
  marks: DemoState["conversationMarks"],
) {
  const real = messages.filter(
    (m) => m.partnerId === partnerId && isUnreadIncoming(m),
  ).length;
  return real + (marks?.[partnerId]?.markedUnread ?? 0);
}

export type InboxRow = {
  partnerId: string;
  preview?: string;
  mine: boolean;
  /** Sort time of the latest message (or of the originating request). */
  time?: number;
  /** Raw label for older messages that only kept a relative time. */
  label?: string;
  unread: number;
  /** Storage position of the latest message; breaks ties in `time`. */
  order: number;
};

/** One row per partner, most recent message first, sent or received. */
export function inboxRows({
  ids,
  messages,
  collabs,
  marks,
  now = Date.now(),
}: {
  ids: string[];
  messages: Message[];
  collabs: Collab[];
  marks?: DemoState["conversationMarks"];
  now?: number;
}): InboxRow[] {
  const timeline = messageTimeline(messages, now);
  const latest = new Map<string, { message: Message; order: number }>();
  messages.forEach((message, order) =>
    latest.set(message.partnerId, { message, order }),
  );
  return ids
    .map((partnerId, position): InboxRow & { position: number } => {
      const last = latest.get(partnerId);
      const unread = unreadCount(partnerId, messages, marks);
      if (last)
        return {
          partnerId,
          position,
          preview: last.message.body,
          mine: last.message.mine,
          time: timeline.get(last.message.id),
          label: hasRelativeLabel(last.message) ? last.message.time : undefined,
          unread,
          order: last.order,
        };
      const intro = emptyConversationIntro(partnerId, collabs);
      return {
        partnerId,
        position,
        preview: intro?.kind === "request" ? intro.collab.message : undefined,
        mine: intro?.kind === "request" ? !intro.collab.incoming : false,
        time: intro?.kind === "request" ? intro.time : undefined,
        unread,
        order: -1,
      };
    })
    .sort(
      (a, b) =>
        (b.time ?? -Infinity) - (a.time ?? -Infinity) ||
        b.order - a.order ||
        a.position - b.position,
    )
    .map(({ position: _position, ...row }) => row);
}

const sameDay = (a: number, b: number) =>
  new Date(a).toDateString() === new Date(b).toDateString();

/** Discord-style day label: "Dec 3, 26 · Thu". */
export function dayLabel(time: number) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "2-digit",
      weekday: "short",
    })
      .formatToParts(time)
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.month} ${parts.day}, ${parts.year} · ${parts.weekday}`;
}

export const clockLabel = (time: number) =>
  new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(time);

/** Inbox stamp: a time today, then "Yesterday", a weekday, or a date. */
export function inboxStamp(row: InboxRow, now = Date.now()) {
  if (row.label) return row.label;
  if (row.time === undefined) return "";
  if (sameDay(row.time, now))
    return row.order === -1 ? "Today" : clockLabel(row.time);
  if (sameDay(row.time, now - DAY)) return "Yesterday";
  if (now - row.time < 6 * DAY)
    return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
      row.time,
    );
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    ...(new Date(row.time).getFullYear() === new Date(now).getFullYear()
      ? {}
      : { year: "numeric" }),
  }).format(row.time);
}

export type ThreadItem =
  | { kind: "date"; key: string; label: string }
  | { kind: "new"; key: string }
  | { kind: "request"; key: string; collab: Collab }
  | {
      kind: "message";
      key: string;
      message: Message;
      intro: boolean;
      /** First and last bubble of a run from the same sender. */
      groupStart: boolean;
      groupEnd: boolean;
      stamp: string;
    };

const GROUP_GAP = 5 * MINUTE;

/**
 * The thread as rendered: day separators, the optional introduction request,
 * the "New messages" line before `newFrom`, and grouped bubbles.
 */
export function threadItems(
  thread: Message[],
  {
    intro,
    newFrom,
    timeline,
  }: {
    intro?: Intro;
    newFrom?: string;
    timeline: Map<string, number>;
  },
): ThreadItem[] {
  const items: ThreadItem[] = [];
  let day: string | undefined;
  const addDay = (time: number | undefined) => {
    if (time === undefined || !Number.isFinite(time)) return;
    const key = new Date(time).toDateString();
    if (key === day) return;
    day = key;
    items.push({ kind: "date", key: `date-${key}`, label: dayLabel(time) });
  };
  if (intro?.kind === "request") {
    addDay(intro.time);
    items.push({
      kind: "request",
      key: `request-${intro.collab.id}`,
      collab: intro.collab,
    });
  }
  thread.forEach((message) => {
    const time = timeline.get(message.id);
    addDay(time);
    if (message.id === newFrom) items.push({ kind: "new", key: "new" });
    items.push({
      kind: "message",
      key: message.id,
      message,
      intro: intro?.kind === "message" && intro.messageId === message.id,
      groupStart: true,
      groupEnd: true,
      stamp:
        hasRelativeLabel(message) || time === undefined || !Number.isFinite(time)
          ? message.time
          : clockLabel(time),
    });
  });
  // Join consecutive bubbles from one sender when nothing sits between them.
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1];
    const b = items[i];
    if (a.kind !== "message" || b.kind !== "message") continue;
    if (a.intro || b.intro || a.message.mine !== b.message.mine) continue;
    const gap =
      (timeline.get(b.message.id) ?? 0) - (timeline.get(a.message.id) ?? 0);
    if (gap > GROUP_GAP) continue;
    a.groupEnd = false;
    b.groupStart = false;
  }
  return items;
}

const withMark = (
  state: DemoState,
  partnerId: string,
  mark: ConversationMark | undefined,
): DemoState => {
  const marks = { ...state.conversationMarks };
  if (mark && Object.keys(mark).length) marks[partnerId] = mark;
  else delete marks[partnerId];
  return { ...state, conversationMarks: marks };
};

/**
 * Read a conversation: incoming messages become read, and the count and
 * first unread message just before reading are kept for "Mark as unread".
 * `explicit` is a user action (opening it, or "Mark as read"), which also
 * clears a manual unread mark. Viewing alone leaves that mark in place, so
 * marking the open conversation unread does not undo itself.
 */
export function readConversation(
  state: DemoState,
  partnerId: string,
  explicit: boolean,
): DemoState {
  const unread = state.messages.filter(
    (m) => m.partnerId === partnerId && isUnreadIncoming(m),
  );
  const mark = state.conversationMarks?.[partnerId] ?? {};
  const manual = mark.markedUnread ?? 0;
  if (!unread.length && !(explicit && manual)) return state;
  const messages = unread.length
    ? state.messages.map((m) =>
        m.partnerId === partnerId && isUnreadIncoming(m)
          ? { ...m, read: true }
          : m,
      )
    : state.messages;
  if (manual && !explicit) return { ...state, messages };
  return withMark({ ...state, messages }, partnerId, {
    lastUnread: unread.length + manual,
    lastUnreadFrom: manual
      ? (mark.lastUnreadFrom ?? unread[0]?.id)
      : unread[0]?.id,
  });
}

/** Restore the count from before the last read, or 1 when there was none. */
export function markConversationUnread(
  state: DemoState,
  partnerId: string,
): DemoState {
  if (unreadCount(partnerId, state.messages, state.conversationMarks))
    return state;
  const mark = state.conversationMarks?.[partnerId] ?? {};
  return withMark(state, partnerId, {
    ...mark,
    markedUnread: Math.max(1, mark.lastUnread ?? 0),
  });
}

/** Where the "New messages" line goes when this conversation is opened. */
export function unreadBoundary(
  messages: Message[],
  marks: DemoState["conversationMarks"],
  partnerId: string,
) {
  const thread = messages.filter((m) => m.partnerId === partnerId);
  const mark = marks?.[partnerId];
  const candidate = mark?.markedUnread
    ? (mark.lastUnreadFrom ?? thread.find(isUnreadIncoming)?.id)
    : thread.find(isUnreadIncoming)?.id;
  return thread.some((m) => m.id === candidate) ? candidate : undefined;
}
