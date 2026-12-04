import assert from "node:assert/strict";
import test from "node:test";
import { recentConversations, unreadBadgeLabel } from "../src/profileLogic.ts";

const msg = (id, partnerId, extra = {}) => ({
  id,
  partnerId,
  body: id,
  mine: false,
  time: "now",
  ...extra,
});

test("recent conversations list each partner once, newest first", () => {
  const list = recentConversations([
    msg("a1", "a"),
    msg("b1", "b"),
    msg("a2", "a", { mine: true }),
  ]);
  assert.deepEqual(
    list.map((c) => [c.partnerId, c.latest.id]),
    [
      ["a", "a2"],
      ["b", "b1"],
    ],
  );
});

test("unread counts come from the stored read state", () => {
  const list = recentConversations([
    msg("a1", "a"),
    msg("a2", "a", { read: true }),
    msg("a3", "a"),
    msg("a4", "a", { mine: true }),
    msg("b1", "b", { read: true }),
  ]);
  const unread = Object.fromEntries(list.map((c) => [c.partnerId, c.unread]));
  assert.deepEqual(unread, { a: 2, b: 0 });
});

test("the list honours its limit", () => {
  const list = recentConversations(
    [msg("a", "a"), msg("b", "b"), msg("c", "c"), msg("d", "d")],
    3,
  );
  assert.deepEqual(
    list.map((c) => c.partnerId),
    ["d", "c", "b"],
  );
});

test("badge hides at zero and caps at 99+", () => {
  assert.equal(unreadBadgeLabel(0), "");
  assert.equal(unreadBadgeLabel(1), "1");
  assert.equal(unreadBadgeLabel(99), "99");
  assert.equal(unreadBadgeLabel(100), "99+");
  assert.equal(unreadBadgeLabel(1500), "99+");
});
