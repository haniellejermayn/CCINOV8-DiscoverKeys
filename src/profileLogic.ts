import type { Message } from "./data";

/**
 * Same rule as the Dashboard's `isUnreadIncoming`: an incoming message stays
 * unread until the Messages page marks its thread `read`.
 */
const isUnreadIncoming = (m: Message) => !m.mine && !m.read;

export type ConversationSummary = {
  partnerId: string;
  /** The most recent message in the thread, from either side. */
  latest: Message;
  /** Incoming messages in this thread that haven't been read yet. */
  unread: number;
};

/** One entry per partner, most recent activity first. */
export function recentConversations(
  messages: Message[],
  limit = Infinity,
): ConversationSummary[] {
  const byPartner = new Map<string, ConversationSummary>();
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    const entry = byPartner.get(m.partnerId);
    if (entry) {
      if (isUnreadIncoming(m)) entry.unread++;
    } else {
      byPartner.set(m.partnerId, {
        partnerId: m.partnerId,
        latest: m,
        unread: isUnreadIncoming(m) ? 1 : 0,
      });
    }
  }
  return [...byPartner.values()].slice(0, limit);
}

/** Badge text for an unread count; empty when there is nothing unread. */
export function unreadBadgeLabel(count: number) {
  if (!(count > 0)) return "";
  return count > 99 ? "99+" : String(Math.floor(count));
}
