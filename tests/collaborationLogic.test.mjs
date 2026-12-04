import test from "node:test";
import assert from "node:assert/strict";
import {
  needsMyReview,
  matchesCollabView,
  prioritiseCollaborations,
  reviewDocumentsFor,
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

test("incoming review and linked document actions precede waiting and settled records", () => {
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
    ["received", "agreement", "sent", "partner", "ongoing", "done"],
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
