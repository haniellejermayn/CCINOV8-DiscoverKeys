import test from "node:test";
import assert from "node:assert/strict";
import { filterDocuments, linkedCollaboration } from "../src/documentLogic.ts";
import { startingState } from "../src/data.ts";

const doc = (id, status, extra = {}) => ({
  id,
  name: id,
  status,
  partnerId: "apex",
  date: "2026-11-18",
  content: "",
  ...extra,
});

test("priority sort puts documents in review first, then drafts, then signed", () => {
  const docs = [doc("s", "Signed"), doc("d", "Draft"), doc("r", "In review")];
  assert.deepEqual(
    filterDocuments(docs).map((d) => d.id),
    ["r", "d", "s"],
  );
});

test("newest-first and name sorts keep input order on ties", () => {
  const docs = [
    doc("b", "Draft", { date: "2026-11-01" }),
    doc("a", "Draft", { date: "2026-11-20" }),
    doc("c", "Draft", { date: "2026-11-01" }),
  ];
  assert.deepEqual(
    filterDocuments(docs, { sort: "Newest first" }).map((d) => d.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    filterDocuments(docs, { sort: "Name A–Z" }).map((d) => d.id),
    ["a", "b", "c"],
  );
});

test("status filter and search match name, partner, type and collaboration", () => {
  const collabs = [{ id: "c9", partnerId: "apex", program: "Robotics Week" }];
  const docs = [
    doc("x", "Draft", { kind: "Speaker brief" }),
    doc("y", "Signed", { collaborationId: "c9" }),
  ];
  const partnerName = () => "Apex Cloud";
  assert.deepEqual(
    filterDocuments(docs, { filter: "Signed" }).map((d) => d.id),
    ["y"],
  );
  assert.deepEqual(
    filterDocuments(docs, { query: "speaker" }).map((d) => d.id),
    ["x"],
  );
  assert.deepEqual(
    filterDocuments(docs, { query: "robotics", collabs }).map((d) => d.id),
    ["y"],
  );
  assert.equal(
    filterDocuments(docs, { query: "apex", partnerName }).length,
    2,
  );
});

test("seed documents link to their collaborations only when partners match", () => {
  const state = startingState("student");
  const [first] = state.docs;
  assert.equal(linkedCollaboration(first, state.collabs)?.id, "c1");
  assert.equal(
    linkedCollaboration({ ...first, partnerId: "other" }, state.collabs),
    undefined,
  );
});
