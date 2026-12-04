import test from "node:test";
import assert from "node:assert/strict";
import {
  needsMyReview,
  matchesCollabView,
  prioritiseCollaborations,
  reviewDocumentsFor,
  collaborationUrgency,
  sortCollaborations,
} from "../src/collaborationLogic.ts";
import { loadState, startingState } from "../src/data.ts";

const collaboration = (id, status, extra = {}) => ({
  id,
  status,
  partnerId: "apex",
  program: id,
  scope: "",
  message: "",
  createdAt: "2026-11-18",
  ...extra,
});
const document = (id, collaborationId, extra = {}) => ({
  id,
  collaborationId,
  partnerId: "apex",
  name: id,
  status: "In review",
  date: "2026-11-20",
  content: "",
  ...extra,
});
const ids = (list) => list.map(({ id }) => id);

test("document reviews, then received requests, precede waiting and settled records", () => {
  const list = [
    collaboration("done", "Completed"),
    collaboration("ongoing", "Accepted"),
    collaboration("sent", "Pending Review"),
    collaboration("partner", "Under Partner Review"),
    collaboration("agreement", "Accepted"),
    collaboration("received", "Pending Review", { incoming: true }),
  ];
  const before = structuredClone(list);
  assert.deepEqual(
    ids(prioritiseCollaborations(list, [document("d", "agreement")])),
    ["agreement", "received", "sent", "partner", "ongoing", "done"],
  );
  assert.deepEqual(list, before, "sorting must not mutate workspace records");
  assert.equal(
    needsMyReview(list[2]),
    false,
    "a sent pending inquiry is waiting on the partner",
  );
});

test("document actions take precedence even for completed collaborations", () => {
  const list = [
    collaboration("waiting", "Under Partner Review"),
    collaboration("completed-action", "Completed"),
  ];
  assert.equal(
    prioritiseCollaborations(list, [document("d", "completed-action")])[0].id,
    "completed-action",
  );
});

test("document review never leaks to another collaboration with the same partner", () => {
  const c = collaboration("c1", "Accepted");
  const docs = [
    document("unlinked", undefined),
    document("other", "c2"),
    document("wrong-partner", "c1", { partnerId: "saige" }),
    document("signed", "c1", { status: "Signed" }),
    document("actual", "c1"),
  ];
  assert.deepEqual(ids(reviewDocumentsFor(c, docs)), ["actual"]);
});

test("ties use oldest outstanding action, then stable input order; invalid dates stay stable", () => {
  const list = [
    collaboration("newer-document", "Accepted", { createdAt: "2026-01-01" }),
    collaboration("older-document", "Accepted", { createdAt: "2026-12-01" }),
    collaboration("tie-first", "Under Partner Review"),
    collaboration("tie-second", "Pending Review"),
    collaboration("missing-first", "Pending Review", { createdAt: "" }),
    collaboration("missing-second", "Pending Review", { createdAt: "invalid" }),
  ];
  assert.deepEqual(
    ids(
      prioritiseCollaborations(list, [
        document("newer", "newer-document", { date: "2026-11-25" }),
        document("older", "older-document", { date: "2026-11-01" }),
      ]),
    ),
    [
      "older-document",
      "newer-document",
      "tie-first",
      "tie-second",
      "missing-first",
      "missing-second",
    ],
  );
});

test("Dashboard grouped destinations retain their exact membership", () => {
  const sent = collaboration("sent", "Pending Review");
  const incoming = { ...sent, incoming: true };
  assert.equal(matchesCollabView(sent, "Needs my review"), false);
  assert.equal(matchesCollabView(incoming, "Needs my review"), true);
  assert.equal(matchesCollabView(sent, "Active inquiries"), true);
  assert.equal(
    matchesCollabView(collaboration("c", "Completed"), "Current"),
    false,
  );
  assert.equal(matchesCollabView(collaboration("c", "Completed"), "All"), true);
});

test("legacy workspace migration links only original sample documents and preserves saved edits", () => {
  for (const persona of ["student", "company"]) {
    const state = startingState(persona);
    state.docs.forEach((doc) => delete doc.collaborationId);
    state.docs[0].content = "My saved agreement edits";
    state.docs.push(
      document("user-document", undefined, {
        partnerId: state.docs[0].partnerId,
      }),
    );
    const serialized = JSON.stringify(state);
    const originalStorage = Object.getOwnPropertyDescriptor(
      globalThis,
      "localStorage",
    );
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: { getItem: () => serialized },
    });
    try {
      const loaded = loadState(persona);
      assert.equal(loaded.error, "");
      assert.equal(loaded.state.docs[0].collaborationId, "c1");
      assert.equal(loaded.state.docs[0].content, "My saved agreement edits");
      assert.equal(loaded.state.docs.at(-1).collaborationId, undefined);
      assert.deepEqual(loaded.state.collabs, state.collabs);
    } finally {
      if (originalStorage === undefined) delete globalThis.localStorage;
      else Object.defineProperty(globalThis, "localStorage", originalStorage);
    }
  }
});

test("our own outstanding tasks (drafts, missing reviews) rank after requests, before waiting", () => {
  const list = [
    collaboration("waiting", "Under Partner Review"),
    collaboration("accepted", "Accepted"),
    collaboration("reviewed", "Completed"),
    collaboration("needs-review", "Completed", { completedAt: "2026-11-25" }),
    collaboration("drafting", "Accepted"),
  ];
  const hasReview = (c) => c.id === "reviewed";
  const docs = [document("draft", "drafting", { status: "Draft" })];
  assert.deepEqual(ids(prioritiseCollaborations(list, docs, hasReview)), [
    "drafting",
    "needs-review",
    "waiting",
    "accepted",
    "reviewed",
  ]);
  assert.equal(collaborationUrgency(list[4], docs).action, "Finish draft document");
  assert.equal(collaborationUrgency(list[3], docs, hasReview).action, "Write a review");
  assert.equal(collaborationUrgency(list[0], docs).action, undefined);
});

test("date sorts use creation and latest linked activity; missing dates go last", () => {
  const list = [
    collaboration("old", "Accepted", { createdAt: "2026-01-01" }),
    collaboration("new", "Accepted", { createdAt: "2026-06-01" }),
    collaboration("none", "Accepted", { createdAt: "" }),
  ];
  const docs = [document("late", "old", { status: "Signed", date: "2026-11-30" })];
  assert.deepEqual(ids(sortCollaborations(list, docs, "Newest")), ["new", "old", "none"]);
  assert.deepEqual(ids(sortCollaborations(list, docs, "Oldest")), ["old", "new", "none"]);
  assert.deepEqual(ids(sortCollaborations(list, docs, "Recently updated")), ["old", "new", "none"]);
});
