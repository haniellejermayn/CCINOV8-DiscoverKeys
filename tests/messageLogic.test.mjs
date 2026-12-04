import test from "node:test";
import assert from "node:assert/strict";
import {
  conversationIntro,
  dayLabel,
  emptyConversationIntro,
  inboxRows,
  markConversationUnread,
  messageTimeline,
  readConversation,
  threadItems,
  unreadBoundary,
  unreadCount,
} from "../src/messageLogic.ts";
import { startingState } from "../src/data.ts";

const at = (iso) => new Date(iso).toISOString();
const msg = (id, partnerId, sentAt, extra = {}) => ({
  id,
  partnerId,
  body: id,
  mine: false,
  time: "",
  sentAt: at(sentAt),
  ...extra,
});
const state = (messages, extra = {}) => ({
  ...startingState("student"),
  messages,
  collabs: [],
  ...extra,
});

test("inbox sorts by latest message, sent or received", () => {
  const messages = [
    msg("a1", "apex", "2026-12-01T09:00"),
    msg("b1", "saige", "2026-12-02T09:00"),
    msg("a2", "apex", "2026-12-03T09:00", { mine: true }),
  ];
  const rows = inboxRows({ ids: ["saige", "apex"], messages, collabs: [] });
  assert.deepEqual(
    rows.map((r) => [r.partnerId, r.mine]),
    [
      ["apex", true],
      ["saige", false],
    ],
  );
});

test("seed relative labels never outrank a message sent afterwards", () => {
  const messages = [
    { id: "x", partnerId: "aud", body: "", mine: false, time: "Today" },
    msg("y", "bytebuilders", new Date(Date.now() - 1000), { mine: true }),
  ];
  const rows = inboxRows({
    ids: ["aud", "bytebuilders"],
    messages,
    collabs: [],
  });
  assert.equal(rows[0].partnerId, "bytebuilders");
});

test("marking unread restores the previous count, else 1, without reordering", () => {
  let s = state([
    msg("a1", "apex", "2026-12-01T09:00"),
    msg("a2", "apex", "2026-12-01T09:01"),
    msg("s1", "saige", "2026-12-02T09:00"),
  ]);
  const order = () =>
    inboxRows({
      ids: ["apex", "saige"],
      messages: s.messages,
      collabs: [],
      marks: s.conversationMarks,
    }).map((r) => r.partnerId);
  const before = order();
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 2);
  s = readConversation(s, "apex", true);
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 0);
  assert.ok(s.messages.filter((m) => m.partnerId === "apex").every((m) => m.read));
  s = markConversationUnread(s, "apex");
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 2);
  assert.deepEqual(order(), before);
  // Read receipts are untouched by the personal reminder.
  assert.ok(s.messages.filter((m) => m.partnerId === "apex").every((m) => m.read));
  // A new incoming message adds to the existing count.
  s = { ...s, messages: [...s.messages, msg("a3", "apex", "2026-12-03T09:00")] };
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 3);
  // Never-unread conversation falls back to 1.
  s = readConversation(s, "saige", true);
  s = { ...s, conversationMarks: { ...s.conversationMarks, saige: undefined } };
  s = markConversationUnread(s, "saige");
  assert.equal(unreadCount("saige", s.messages, s.conversationMarks), 1);
});

test("viewing the open conversation keeps a manual unread mark", () => {
  let s = state([msg("a1", "apex", "2026-12-01T09:00", { read: true })]);
  s = markConversationUnread(s, "apex");
  assert.equal(readConversation(s, "apex", false), s);
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 1);
  s = readConversation(s, "apex", true);
  assert.equal(unreadCount("apex", s.messages, s.conversationMarks), 0);
});

test("the New messages boundary survives reading via the mark", () => {
  let s = state([
    msg("a1", "apex", "2026-12-01T09:00", { read: true }),
    msg("a2", "apex", "2026-12-01T10:00"),
    msg("a3", "apex", "2026-12-01T10:01"),
  ]);
  assert.equal(unreadBoundary(s.messages, s.conversationMarks, "apex"), "a2");
  s = readConversation(s, "apex", true);
  assert.equal(unreadBoundary(s.messages, s.conversationMarks, "apex"), undefined);
  s = markConversationUnread(s, "apex");
  assert.equal(unreadBoundary(s.messages, s.conversationMarks, "apex"), "a2");
  assert.equal(unreadBoundary(s.messages, s.conversationMarks, "saige"), undefined);
});

test("day separators use 'Mon D, YY · Day' and split calendar days", () => {
  assert.equal(dayLabel(new Date(2026, 11, 3, 10).getTime()), "Dec 3, 26 · Thu");
  const thread = [
    msg("a", "apex", new Date(2026, 11, 3, 10)),
    msg("b", "apex", new Date(2026, 11, 4, 6, 50)),
    msg("c", "apex", new Date(2026, 11, 4, 6, 52)),
    msg("d", "apex", new Date(2026, 11, 4, 6, 56), { mine: true }),
  ];
  const timeline = messageTimeline(thread);
  const items = threadItems(thread, {
    intro: { kind: "message", messageId: "a" },
    newFrom: "d",
    timeline,
  });
  assert.deepEqual(
    items.map((i) => (i.kind === "message" ? i.key : i.kind)),
    ["date", "a", "date", "b", "c", "new", "d"],
  );
  const [b, c] = items.filter((i) => i.key === "b" || i.key === "c");
  assert.equal(b.groupEnd, false);
  assert.equal(c.groupStart, false);
  assert.equal(items.find((i) => i.key === "a").intro, true);
});

test("intro is the request's own message, else the stored request, else the first message", () => {
  const collab = {
    id: "c",
    partnerId: "apex",
    program: "p",
    scope: "s",
    status: "Pending Review",
    message: "Hello Apex",
    createdAt: "2026-11-18",
  };
  const sent = msg("m", "apex", "2026-11-18T09:00", { body: "Hello Apex", mine: true });
  const reply = msg("r", "apex", "2026-11-19T09:00");
  assert.deepEqual(
    conversationIntro([sent, reply], [collab], messageTimeline([sent, reply])),
    { kind: "message", messageId: "m" },
  );
  const request = conversationIntro([reply], [collab], messageTimeline([reply]));
  assert.equal(request.kind, "request");
  assert.equal(request.collab.id, "c");
  // Completed collaborations hold an outcome, not an introduction.
  assert.equal(
    emptyConversationIntro("apex", [{ ...collab, status: "Completed" }]),
    undefined,
  );
  assert.deepEqual(
    conversationIntro([reply], [], messageTimeline([reply])),
    { kind: "message", messageId: "r" },
  );
});
